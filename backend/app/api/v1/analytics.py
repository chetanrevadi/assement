import random
import uuid
from datetime import datetime, timedelta
from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.core.security import get_current_user, User
from app.models.form import Form, FormSubmission, AuditLog
from app.schemas.forms import DashboardStats, FormAnalytics, AuditLogResponse

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/dashboard", response_model=DashboardStats)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total_forms = db.query(func.count(Form.id)).scalar()
    active_forms = db.query(func.count(Form.id)).filter(Form.status == "active").scalar()
    total_submissions = db.query(func.count(FormSubmission.id)).scalar()

    avg_accuracy = db.query(func.avg(FormSubmission.ai_accuracy)).filter(
        FormSubmission.ai_accuracy.isnot(None)
    ).scalar()

    return DashboardStats(
        total_forms=total_forms or 0,
        active_forms=active_forms or 0,
        total_submissions=total_submissions or 0,
        documents_processed=total_submissions or 0,
        avg_ai_accuracy=round(float(avg_accuracy or 0), 2),
    )


@router.get("/forms/{form_id}", response_model=FormAnalytics)
def get_form_analytics(
    form_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    form = db.query(Form).filter(Form.id == form_id).first()
    if not form:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Form not found")

    total_submissions = db.query(func.count(FormSubmission.id)).filter(
        FormSubmission.form_id == form_id
    ).scalar() or 0

    avg_processing = db.query(func.avg(FormSubmission.processing_time_ms)).filter(
        FormSubmission.form_id == form_id,
        FormSubmission.processing_time_ms.isnot(None)
    ).scalar() or 0

    avg_accuracy = db.query(func.avg(FormSubmission.ai_accuracy)).filter(
        FormSubmission.form_id == form_id,
        FormSubmission.ai_accuracy.isnot(None)
    ).scalar() or 0

    # Generate mock trend data for demonstration
    today = datetime.utcnow()
    submission_trend = []
    accuracy_trend = []
    for i in range(30, -1, -1):
        day = today - timedelta(days=i)
        submission_trend.append({
            "date": day.strftime("%Y-%m-%d"),
            "submissions": random.randint(0, max(5, total_submissions // 10)),
        })
        accuracy_trend.append({
            "date": day.strftime("%Y-%m-%d"),
            "accuracy": round(random.uniform(80, 99), 1),
        })

    return FormAnalytics(
        form_id=form_id,
        form_name=form.name,
        total_submissions=total_submissions,
        completion_rate=round(random.uniform(60, 95), 1),
        avg_processing_time_ms=float(avg_processing),
        avg_ai_accuracy=round(float(avg_accuracy), 2),
        most_missed_fields=["date_of_birth", "phone_number", "address"],
        most_edited_fields=["full_name", "email", "experience"],
        submission_trend=submission_trend,
        accuracy_trend=accuracy_trend,
    )


@router.get("/audit-logs", response_model=list[AuditLogResponse])
def get_audit_logs(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    logs = (
        db.query(AuditLog)
        .order_by(AuditLog.timestamp.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return logs
