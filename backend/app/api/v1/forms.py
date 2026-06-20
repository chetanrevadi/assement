import math
import uuid
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.core.security import get_current_user, User
from app.models.form import Form, FormVersion, FormSubmission, AuditLog
from app.schemas.forms import (
    FormCreate, FormUpdate, FormResponse, FormListResponse,
    FormVersionResponse, VersionRestoreRequest
)

router = APIRouter(prefix="/forms", tags=["Forms"])


def create_version(db: Session, form_id, schema: dict, version_number: str, user_id=None, summary: str = None):
    version = FormVersion(
        form_id=form_id,
        version_number=version_number,
        schema=schema,
        change_summary=summary,
        created_by=user_id,
    )
    db.add(version)
    return version


def bump_version(current: str) -> str:
    parts = current.split(".")
    major = int(parts[0]) if parts else 1
    minor = int(parts[1]) if len(parts) > 1 else 0
    return f"{major}.{minor + 1}"


def log_audit(db: Session, user_id, action: str, resource_id: str = None, metadata: dict = None):
    log = AuditLog(
        user_id=user_id,
        action=action,
        resource_type="form",
        resource_id=resource_id,
        action_metadata=metadata or {},
    )
    db.add(log)


# ─── List Forms ───────────────────────────────────────────────────────────────

@router.get("", response_model=FormListResponse)
def list_forms(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Form)
    if status:
        query = query.filter(Form.status == status)
    if search:
        query = query.filter(Form.name.ilike(f"%{search}%"))

    total = query.count()
    forms = query.order_by(Form.updated_at.desc()).offset((page - 1) * page_size).limit(page_size).all()

    items = []
    for form in forms:
        latest_version = db.query(FormVersion).filter(
            FormVersion.form_id == form.id
        ).order_by(FormVersion.created_at.desc()).first()

        submission_count = db.query(func.count(FormSubmission.id)).filter(
            FormSubmission.form_id == form.id
        ).scalar()

        form_dict = {
            "id": form.id,
            "name": form.name,
            "description": form.description,
            "status": form.status,
            "current_version": form.current_version,
            "owner_id": form.owner_id,
            "category": form.category,
            "tags": form.tags or [],
            "created_at": form.created_at,
            "updated_at": form.updated_at,
            "schema": latest_version.schema if latest_version else None,
            "submission_count": submission_count,
        }
        items.append(FormResponse(**form_dict))

    return FormListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=math.ceil(total / page_size) if total > 0 else 1,
    )


# ─── Create Form ──────────────────────────────────────────────────────────────

@router.post("", response_model=FormResponse, status_code=201)
def create_form(
    body: FormCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    form = Form(
        name=body.name,
        description=body.description,
        category=body.category,
        tags=body.tags or [],
        owner_id=current_user.id,
        current_version="1.0",
        status="draft",
    )
    db.add(form)
    db.flush()  # get form.id

    schema_dict = body.schema.model_dump()
    schema_dict["form_id"] = str(form.id)
    schema_dict["form_name"] = body.name
    schema_dict["version"] = "1.0"

    create_version(db, form.id, schema_dict, "1.0", current_user.id, "Initial version")
    log_audit(db, current_user.id, "form.create", str(form.id), {"name": body.name})
    db.commit()
    db.refresh(form)

    latest = db.query(FormVersion).filter(FormVersion.form_id == form.id).order_by(FormVersion.created_at.desc()).first()
    return FormResponse(
        id=form.id, name=form.name, description=form.description,
        status=form.status, current_version=form.current_version,
        owner_id=form.owner_id, category=form.category, tags=form.tags or [],
        created_at=form.created_at, updated_at=form.updated_at,
        schema=latest.schema if latest else None, submission_count=0,
    )


# ─── Get Form ─────────────────────────────────────────────────────────────────

@router.get("/{form_id}", response_model=FormResponse)
def get_form(
    form_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    form = db.query(Form).filter(Form.id == form_id).first()
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")

    latest = db.query(FormVersion).filter(FormVersion.form_id == form.id).order_by(FormVersion.created_at.desc()).first()
    submission_count = db.query(func.count(FormSubmission.id)).filter(FormSubmission.form_id == form.id).scalar()

    return FormResponse(
        id=form.id, name=form.name, description=form.description,
        status=form.status, current_version=form.current_version,
        owner_id=form.owner_id, category=form.category, tags=form.tags or [],
        created_at=form.created_at, updated_at=form.updated_at,
        schema=latest.schema if latest else None, submission_count=submission_count,
    )


# ─── Update Form ──────────────────────────────────────────────────────────────

@router.put("/{form_id}", response_model=FormResponse)
def update_form(
    form_id: uuid.UUID,
    body: FormUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    form = db.query(Form).filter(Form.id == form_id).first()
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")

    if body.name:
        form.name = body.name
    if body.description is not None:
        form.description = body.description
    if body.status:
        form.status = body.status
    if body.category is not None:
        form.category = body.category
    if body.tags is not None:
        form.tags = body.tags

    if body.schema:
        new_version = bump_version(form.current_version)
        form.current_version = new_version
        schema_dict = body.schema.model_dump()
        schema_dict["form_id"] = str(form.id)
        schema_dict["form_name"] = form.name
        schema_dict["version"] = new_version
        create_version(db, form.id, schema_dict, new_version, current_user.id, body.change_summary or "Updated")

    log_audit(db, current_user.id, "form.update", str(form.id))
    db.commit()
    db.refresh(form)

    latest = db.query(FormVersion).filter(FormVersion.form_id == form.id).order_by(FormVersion.created_at.desc()).first()
    submission_count = db.query(func.count(FormSubmission.id)).filter(FormSubmission.form_id == form.id).scalar()

    return FormResponse(
        id=form.id, name=form.name, description=form.description,
        status=form.status, current_version=form.current_version,
        owner_id=form.owner_id, category=form.category, tags=form.tags or [],
        created_at=form.created_at, updated_at=form.updated_at,
        schema=latest.schema if latest else None, submission_count=submission_count,
    )


# ─── Delete Form ──────────────────────────────────────────────────────────────

@router.delete("/{form_id}", status_code=204)
def delete_form(
    form_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    form = db.query(Form).filter(Form.id == form_id).first()
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")
    log_audit(db, current_user.id, "form.delete", str(form.id), {"name": form.name})
    db.delete(form)
    db.commit()


# ─── Clone Form ───────────────────────────────────────────────────────────────

@router.post("/{form_id}/clone", response_model=FormResponse, status_code=201)
def clone_form(
    form_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    original = db.query(Form).filter(Form.id == form_id).first()
    if not original:
        raise HTTPException(status_code=404, detail="Form not found")

    latest = db.query(FormVersion).filter(FormVersion.form_id == form_id).order_by(FormVersion.created_at.desc()).first()

    cloned = Form(
        name=f"{original.name} (Copy)",
        description=original.description,
        category=original.category,
        tags=original.tags,
        owner_id=current_user.id,
        current_version="1.0",
        status="draft",
    )
    db.add(cloned)
    db.flush()

    schema = latest.schema.copy() if latest else {}
    schema["form_id"] = str(cloned.id)
    schema["form_name"] = cloned.name
    schema["version"] = "1.0"
    create_version(db, cloned.id, schema, "1.0", current_user.id, f"Cloned from {original.name}")
    log_audit(db, current_user.id, "form.clone", str(cloned.id), {"source_id": str(form_id)})
    db.commit()
    db.refresh(cloned)

    return FormResponse(
        id=cloned.id, name=cloned.name, description=cloned.description,
        status=cloned.status, current_version=cloned.current_version,
        owner_id=cloned.owner_id, category=cloned.category, tags=cloned.tags or [],
        created_at=cloned.created_at, updated_at=cloned.updated_at,
        schema=schema, submission_count=0,
    )


# ─── Version History ──────────────────────────────────────────────────────────

@router.get("/{form_id}/versions", response_model=list[FormVersionResponse])
def get_versions(
    form_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    form = db.query(Form).filter(Form.id == form_id).first()
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")
    versions = db.query(FormVersion).filter(FormVersion.form_id == form_id).order_by(FormVersion.created_at.desc()).all()
    return versions


# ─── Restore Version ──────────────────────────────────────────────────────────

@router.post("/{form_id}/restore/{version_id}", response_model=FormResponse)
def restore_version(
    form_id: uuid.UUID,
    version_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    form = db.query(Form).filter(Form.id == form_id).first()
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")

    target_version = db.query(FormVersion).filter(
        FormVersion.id == version_id, FormVersion.form_id == form_id
    ).first()
    if not target_version:
        raise HTTPException(status_code=404, detail="Version not found")

    new_version = bump_version(form.current_version)
    form.current_version = new_version
    schema = target_version.schema.copy()
    schema["version"] = new_version
    create_version(db, form.id, schema, new_version, current_user.id,
                   f"Restored from v{target_version.version_number}")
    log_audit(db, current_user.id, "form.restore", str(form.id),
              {"restored_version": target_version.version_number})
    db.commit()
    db.refresh(form)

    submission_count = db.query(func.count(FormSubmission.id)).filter(FormSubmission.form_id == form.id).scalar()
    return FormResponse(
        id=form.id, name=form.name, description=form.description,
        status=form.status, current_version=form.current_version,
        owner_id=form.owner_id, category=form.category, tags=form.tags or [],
        created_at=form.created_at, updated_at=form.updated_at,
        schema=schema, submission_count=submission_count,
    )
