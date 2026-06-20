from pydantic import BaseModel
from typing import Optional, List, Any, Dict
from uuid import UUID
from datetime import datetime


# ─── Field Validation Schema ──────────────────────────────────────────────────

class FieldValidation(BaseModel):
    min_length: Optional[int] = None
    max_length: Optional[int] = None
    pattern: Optional[str] = None
    min_value: Optional[float] = None
    max_value: Optional[float] = None
    min_date: Optional[str] = None
    max_date: Optional[str] = None
    options: Optional[List[Any]] = None  # For dropdown/checkbox


# ─── Field Schema ─────────────────────────────────────────────────────────────

class FieldSchema(BaseModel):
    id: str
    label: str
    type: str  # text, textarea, number, email, phone, date, dropdown, checkbox, currency, url, file
    internal_name: Optional[str] = None
    required: bool = False
    placeholder: Optional[str] = None
    description: Optional[str] = None
    validation: Optional[FieldValidation] = None
    default_value: Optional[Any] = None
    order: Optional[int] = None


# ─── Section Schema ───────────────────────────────────────────────────────────

class SectionSchema(BaseModel):
    id: Optional[str] = None
    title: str
    description: Optional[str] = None
    fields: List[FieldSchema] = []


# ─── Form Schema ──────────────────────────────────────────────────────────────

class FormSchemaData(BaseModel):
    form_id: Optional[str] = None
    form_name: str
    description: Optional[str] = None
    version: str = "1.0"
    sections: List[SectionSchema] = []


# ─── Form CRUD Schemas ────────────────────────────────────────────────────────

class FormCreate(BaseModel):
    name: str
    description: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = []
    schema: FormSchemaData


class FormUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    schema: Optional[FormSchemaData] = None
    change_summary: Optional[str] = None


class FormVersionResponse(BaseModel):
    id: UUID
    form_id: UUID
    version_number: str
    schema: Dict[str, Any]
    change_summary: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class FormResponse(BaseModel):
    id: UUID
    name: str
    description: Optional[str] = None
    status: str
    current_version: str
    owner_id: UUID
    category: Optional[str] = None
    tags: Optional[List[str]] = []
    created_at: datetime
    updated_at: datetime
    schema: Optional[Dict[str, Any]] = None
    submission_count: Optional[int] = 0

    class Config:
        from_attributes = True


class FormListResponse(BaseModel):
    items: List[FormResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class VersionRestoreRequest(BaseModel):
    version_id: UUID


# ─── Template Schemas ─────────────────────────────────────────────────────────

class TemplateResponse(BaseModel):
    id: UUID
    name: str
    description: Optional[str] = None
    category: Optional[str] = None
    schema: Dict[str, Any]
    created_at: datetime

    class Config:
        from_attributes = True


# ─── AI Generation Schemas ────────────────────────────────────────────────────

class AIGenerateRequest(BaseModel):
    prompt: str
    context: Optional[str] = None


class AgentResult(BaseModel):
    agent_name: str
    status: str  # running, completed, error
    output: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    execution_time_ms: Optional[int] = None


class RecommendedField(BaseModel):
    field: FieldSchema
    reason: str
    priority: str  # high, medium, low


class AIGenerateResponse(BaseModel):
    schema: FormSchemaData
    agent_results: List[AgentResult]
    recommendations: List[RecommendedField] = []
    total_time_ms: int


class RecommendationRequest(BaseModel):
    form_schema: FormSchemaData
    context: Optional[str] = None


class RecommendationResponse(BaseModel):
    recommendations: List[RecommendedField]


# ─── Analytics Schemas ────────────────────────────────────────────────────────

class DashboardStats(BaseModel):
    total_forms: int
    active_forms: int
    total_submissions: int
    documents_processed: int
    avg_ai_accuracy: float


class FormAnalytics(BaseModel):
    form_id: UUID
    form_name: str
    total_submissions: int
    completion_rate: float
    avg_processing_time_ms: float
    avg_ai_accuracy: float
    most_missed_fields: List[str]
    most_edited_fields: List[str]
    submission_trend: List[Dict[str, Any]]
    accuracy_trend: List[Dict[str, Any]]


# ─── Audit Log Schemas ────────────────────────────────────────────────────────

class AuditLogResponse(BaseModel):
    id: UUID
    user_id: Optional[UUID] = None
    action: str
    resource_type: Optional[str] = None
    resource_id: Optional[str] = None
    action_metadata: Optional[Dict[str, Any]] = {}
    ip_address: Optional[str] = None
    timestamp: datetime

    class Config:
        from_attributes = True
