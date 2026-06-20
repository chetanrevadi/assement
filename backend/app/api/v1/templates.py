from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user, User
from app.models.form import FormTemplate, Form, FormVersion
from app.schemas.forms import TemplateResponse, FormResponse
from app.services.seed_templates import TEMPLATES
import uuid
from datetime import datetime

router = APIRouter(prefix="/templates", tags=["Templates"])


@router.get("", response_model=list[TemplateResponse])
def list_templates(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    templates = db.query(FormTemplate).all()
    return templates


@router.get("/{template_id}", response_model=TemplateResponse)
def get_template(
    template_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    template = db.query(FormTemplate).filter(FormTemplate.id == template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    return template


@router.post("/{template_id}/use", response_model=FormResponse, status_code=201)
def create_from_template(
    template_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    template = db.query(FormTemplate).filter(FormTemplate.id == template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")

    form = Form(
        name=template.name,
        description=template.description,
        category=template.category,
        owner_id=current_user.id,
        current_version="1.0",
        status="draft",
    )
    db.add(form)
    db.flush()

    schema = dict(template.schema)
    schema["form_id"] = str(form.id)
    schema["form_name"] = form.name
    schema["version"] = "1.0"

    version = FormVersion(
        form_id=form.id,
        version_number="1.0",
        schema=schema,
        change_summary="Created from template",
        created_by=current_user.id,
    )
    db.add(version)
    db.commit()
    db.refresh(form)

    return FormResponse(
        id=form.id, name=form.name, description=form.description,
        status=form.status, current_version=form.current_version,
        owner_id=form.owner_id, category=form.category, tags=form.tags or [],
        created_at=form.created_at, updated_at=form.updated_at,
        schema=schema, submission_count=0,
    )
