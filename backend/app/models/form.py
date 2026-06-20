import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, Text, Boolean, DateTime, Enum,
    ForeignKey, Float, Integer, UUID, JSON as JSONB
)
from sqlalchemy.orm import relationship
from app.core.database import Base


class Form(Base):
    __tablename__ = "forms"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(
        Enum("draft", "active", "archived", name="form_status"),
        default="draft",
        nullable=False,
    )
    current_version = Column(String(20), default="1.0")
    owner_id = Column(UUID(as_uuid=True), nullable=True)
    category = Column(String(100), nullable=True)
    tags = Column(JSONB, default=list)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    versions = relationship("FormVersion", back_populates="form", cascade="all, delete-orphan",
                            order_by="FormVersion.created_at.desc()")
    submissions = relationship("FormSubmission", back_populates="form", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Form {self.name} v{self.current_version}>"


class FormVersion(Base):
    __tablename__ = "form_versions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    form_id = Column(UUID(as_uuid=True), ForeignKey("forms.id"), nullable=False)
    version_number = Column(String(20), nullable=False)
    schema = Column(JSONB, nullable=False)
    change_summary = Column(Text, nullable=True)
    created_by = Column(UUID(as_uuid=True), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    form = relationship("Form", back_populates="versions")
    submissions = relationship("FormSubmission", back_populates="version")

    def __repr__(self):
        return f"<FormVersion {self.form_id} v{self.version_number}>"


class FormSubmission(Base):
    __tablename__ = "form_submissions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    form_id = Column(UUID(as_uuid=True), ForeignKey("forms.id"), nullable=False)
    version_id = Column(UUID(as_uuid=True), ForeignKey("form_versions.id"), nullable=True)
    data = Column(JSONB, nullable=False, default=dict)
    submitted_by = Column(String(255), nullable=True)
    submitted_at = Column(DateTime, default=datetime.utcnow)
    processing_time_ms = Column(Integer, nullable=True)
    ai_accuracy = Column(Float, nullable=True)
    status = Column(
        Enum("pending", "processed", "failed", name="submission_status"),
        default="pending",
    )

    # Relationships
    form = relationship("Form", back_populates="submissions")
    version = relationship("FormVersion", back_populates="submissions")


class FormTemplate(Base):
    __tablename__ = "form_templates"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String(100), nullable=True)
    schema = Column(JSONB, nullable=False)
    is_system = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<FormTemplate {self.name}>"


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), nullable=True)
    action = Column(String(100), nullable=False)
    resource_type = Column(String(100), nullable=True)
    resource_id = Column(String(255), nullable=True)
    action_metadata = Column(JSONB, default=dict)
    ip_address = Column(String(50), nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<AuditLog {self.action} by {self.user_id}>"
