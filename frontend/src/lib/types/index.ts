// ─── User Types ───────────────────────────────────────────────────────────────

export type UserRole = "super_admin" | "admin" | "editor" | "viewer";

export interface User {
  id: string;
  email: string;
  full_name?: string;
  role: UserRole;
  is_active: boolean;
  avatar_url?: string;
  created_at: string;
  last_login?: string;
}

// ─── Auth Types ───────────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

// ─── Form Field Validation ────────────────────────────────────────────────────

export interface FieldValidation {
  min_length?: number | null;
  max_length?: number | null;
  pattern?: string | null;
  min_value?: number | null;
  max_value?: number | null;
  min_date?: string | null;
  max_date?: string | null;
  options?: string[] | null;
}

// ─── Field Types ──────────────────────────────────────────────────────────────

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "email"
  | "phone"
  | "date"
  | "dropdown"
  | "checkbox"
  | "currency"
  | "url"
  | "file";

export interface FormField {
  id: string;
  label: string;
  type: FieldType;
  internal_name?: string;
  required: boolean;
  placeholder?: string;
  description?: string;
  validation?: FieldValidation;
  default_value?: unknown;
  order?: number;
}

// ─── Section Types ────────────────────────────────────────────────────────────

export interface FormSection {
  id?: string;
  title: string;
  description?: string;
  fields: FormField[];
}

// ─── Form Schema ──────────────────────────────────────────────────────────────

export interface FormSchema {
  form_id?: string;
  form_name: string;
  description?: string;
  version: string;
  sections: FormSection[];
}

// ─── Form Types ───────────────────────────────────────────────────────────────

export type FormStatus = "draft" | "active" | "archived";

export interface Form {
  id: string;
  name: string;
  description?: string;
  status: FormStatus;
  current_version: string;
  owner_id: string;
  category?: string;
  tags?: string[];
  created_at: string;
  updated_at: string;
  schema?: FormSchema;
  submission_count?: number;
}

export interface FormCreate {
  name: string;
  description?: string;
  category?: string;
  tags?: string[];
  schema: FormSchema;
}

export interface FormUpdate {
  name?: string;
  description?: string;
  status?: FormStatus;
  category?: string;
  tags?: string[];
  schema?: FormSchema;
  change_summary?: string;
}

export interface FormListResponse {
  items: Form[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

// ─── Version Types ────────────────────────────────────────────────────────────

export interface FormVersion {
  id: string;
  form_id: string;
  version_number: string;
  schema: FormSchema;
  change_summary?: string;
  created_at: string;
}

// ─── Template Types ───────────────────────────────────────────────────────────

export interface FormTemplate {
  id: string;
  name: string;
  description?: string;
  category?: string;
  schema: FormSchema;
  created_at: string;
}

// ─── AI Types ─────────────────────────────────────────────────────────────────

export interface AIGenerateRequest {
  prompt: string;
  context?: string;
}

export type AgentStatus = "idle" | "running" | "completed" | "error";

export interface AgentResult {
  agent_name: string;
  status: AgentStatus;
  output?: Record<string, unknown>;
  error?: string;
  execution_time_ms?: number;
}

export interface AIGenerateResponse {
  schema: FormSchema;
  agent_results: AgentResult[];
  recommendations: RecommendedField[];
  total_time_ms: number;
}

export interface RecommendedField {
  field: FormField;
  reason: string;
  priority: "high" | "medium" | "low";
}

export interface RecommendationResponse {
  recommendations: RecommendedField[];
}

// ─── Analytics Types ──────────────────────────────────────────────────────────

export interface DashboardStats {
  total_forms: number;
  active_forms: number;
  total_submissions: number;
  documents_processed: number;
  avg_ai_accuracy: number;
}

export interface TrendDataPoint {
  date: string;
  submissions?: number;
  accuracy?: number;
}

export interface FormAnalytics {
  form_id: string;
  form_name: string;
  total_submissions: number;
  completion_rate: number;
  avg_processing_time_ms: number;
  avg_ai_accuracy: number;
  most_missed_fields: string[];
  most_edited_fields: string[];
  submission_trend: TrendDataPoint[];
  accuracy_trend: TrendDataPoint[];
}

// ─── Audit Log Types ──────────────────────────────────────────────────────────

export interface AuditLog {
  id: string;
  user_id?: string;
  action: string;
  resource_type?: string;
  resource_id?: string;
  metadata?: Record<string, unknown>;
  ip_address?: string;
  timestamp: string;
}
