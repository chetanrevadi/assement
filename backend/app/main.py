import uuid
import random
from datetime import datetime, timedelta
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import engine, SessionLocal, Base
from app.models import Form, FormVersion, FormSubmission, FormTemplate, AuditLog
from app.api.v1 import forms, templates, ai, analytics
from app.services.seed_templates import TEMPLATES


def seed_database():
    """Seed initial templates, forms and submissions if not exists."""
    db: Session = SessionLocal()
    try:
        # Seed templates
        template_count = db.query(FormTemplate).count()
        if template_count == 0:
            for t in TEMPLATES:
                template = FormTemplate(
                    name=t["name"],
                    description=t["description"],
                    category=t["category"],
                    schema=t["schema"],
                    is_system=True,
                )
                db.add(template)
            db.commit()
            print(f"[OK] Seeded {len(TEMPLATES)} form templates")

        # Seed forms and submissions
        form_count = db.query(Form).count()
        if form_count == 0:
            print("[INFO] Seeding initial forms, versions and submissions...")
            owner_uuid = uuid.UUID("12345678-abcd-ef01-2345-6789abcdef01")
            
            # Form 1: Job Application Form
            f1 = Form(
                name="Job Application Form",
                description="Comprehensive job application with personal info, experience, skills, and references.",
                status="active",
                current_version="1.0",
                owner_id=owner_uuid,
                category="HR",
                tags=["hiring", "recruitment"],
                created_at=datetime.utcnow() - timedelta(days=15),
                updated_at=datetime.utcnow() - timedelta(days=2),
            )
            db.add(f1)
            db.flush()

            t1_schema = [t for t in TEMPLATES if t["name"] == "Job Application Form"][0]["schema"]
            fv1 = FormVersion(
                form_id=f1.id,
                version_number="1.0",
                schema=t1_schema,
                change_summary="Initial system template version",
                created_by=owner_uuid,
                created_at=datetime.utcnow() - timedelta(days=15),
            )
            db.add(fv1)
            db.flush()

            # Create submissions for Form 1
            for i in range(15):
                sub = FormSubmission(
                    form_id=f1.id,
                    version_id=fv1.id,
                    data={
                        "first_name": f"Candidate_{i}",
                        "last_name": "Test",
                        "email": f"candidate{i}@example.com",
                        "phone": f"+1 555-010{i}",
                        "position": "Software Engineer",
                        "experience_years": random.randint(1, 10),
                        "expected_salary": 90000 + i * 2000,
                    },
                    submitted_by=f"candidate{i}@example.com",
                    submitted_at=datetime.utcnow() - timedelta(days=random.randint(1, 14), hours=random.randint(0, 23)),
                    processing_time_ms=random.randint(450, 1200),
                    ai_accuracy=round(random.uniform(88.0, 99.5), 2),
                    status="processed",
                )
                db.add(sub)

            # Form 2: Medical Intake Form
            f2 = Form(
                name="Medical Intake Form",
                description="Patient intake form for medical facilities with health history and insurance details.",
                status="active",
                current_version="1.0",
                owner_id=owner_uuid,
                category="Healthcare",
                tags=["patients", "intake"],
                created_at=datetime.utcnow() - timedelta(days=10),
                updated_at=datetime.utcnow() - timedelta(hours=5),
            )
            db.add(f2)
            db.flush()

            t2_schema = [t for t in TEMPLATES if t["name"] == "Medical Intake Form"][0]["schema"]
            fv2 = FormVersion(
                form_id=f2.id,
                version_number="1.0",
                schema=t2_schema,
                change_summary="Initial system template version",
                created_by=owner_uuid,
                created_at=datetime.utcnow() - timedelta(days=10),
            )
            db.add(fv2)
            db.flush()

            # Create submissions for Form 2
            for i in range(8):
                sub = FormSubmission(
                    form_id=f2.id,
                    version_id=fv2.id,
                    data={
                        "full_name": f"Patient_{i}",
                        "date_of_birth": "1990-05-12",
                        "gender": "Female" if i % 2 == 0 else "Male",
                        "email": f"patient{i}@example.com",
                        "phone": f"+1 555-020{i}",
                        "emergency_contact": "Emergency Contact",
                        "emergency_phone": "+1 555-999-9999",
                        "chief_complaint": "Routine checkup and physical exam.",
                    },
                    submitted_by=f"patient{i}@example.com",
                    submitted_at=datetime.utcnow() - timedelta(days=random.randint(1, 9), hours=random.randint(0, 23)),
                    processing_time_ms=random.randint(600, 1600),
                    ai_accuracy=round(random.uniform(91.0, 99.8), 2),
                    status="processed",
                )
                db.add(sub)

            # Form 3: Vendor Registration Form
            f3 = Form(
                name="Vendor Registration Form",
                description="Register as an approved vendor with business details and compliance information.",
                status="draft",
                current_version="1.0",
                owner_id=owner_uuid,
                category="Procurement",
                tags=["vendor", "onboarding"],
                created_at=datetime.utcnow() - timedelta(days=3),
                updated_at=datetime.utcnow() - timedelta(days=3),
            )
            db.add(f3)
            db.flush()

            t3_schema = [t for t in TEMPLATES if t["name"] == "Vendor Registration Form"][0]["schema"]
            fv3 = FormVersion(
                form_id=f3.id,
                version_number="1.0",
                schema=t3_schema,
                change_summary="Created from template",
                created_by=owner_uuid,
                created_at=datetime.utcnow() - timedelta(days=3),
            )
            db.add(fv3)

            # Audit logs
            log1 = AuditLog(
                user_id=owner_uuid,
                action="create",
                resource_type="form",
                resource_id=str(f1.id),
                action_metadata={"name": f1.name},
                timestamp=datetime.utcnow() - timedelta(days=15),
            )
            log2 = AuditLog(
                user_id=owner_uuid,
                action="create",
                resource_type="form",
                resource_id=str(f2.id),
                action_metadata={"name": f2.name},
                timestamp=datetime.utcnow() - timedelta(days=10),
            )
            log3 = AuditLog(
                user_id=owner_uuid,
                action="create",
                resource_type="form",
                resource_id=str(f3.id),
                action_metadata={"name": f3.name},
                timestamp=datetime.utcnow() - timedelta(days=3),
            )
            db.add(log1)
            db.add(log2)
            db.add(log3)

            db.commit()
            print("[OK] Finished seeding forms and submissions")
    except Exception as e:
        print(f"[ERROR] Seed error: {e}")
        db.rollback()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("[INFO] Starting FormBuilder API...")
    Base.metadata.create_all(bind=engine)
    seed_database()
    yield
    # Shutdown
    print("[INFO] FormBuilder API shutting down")


app = FastAPI(
    title=settings.APP_NAME,
    description="AI-Powered Form Builder and Document Autofill Platform — Admin API",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routes ───────────────────────────────────────────────────────────────────
app.include_router(forms.router, prefix="/api/v1")
app.include_router(templates.router, prefix="/api/v1")
app.include_router(ai.router, prefix="/api/v1")
app.include_router(analytics.router, prefix="/api/v1")


@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "service": settings.APP_NAME, "version": "1.0.0"}


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}
