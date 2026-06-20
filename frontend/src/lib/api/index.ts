import apiClient from './client';
import type {
  Form, FormCreate, FormUpdate, FormListResponse,
  FormVersion, FormTemplate, FormSchema,
  AIGenerateRequest, AIGenerateResponse, RecommendationResponse,
  DashboardStats, FormAnalytics, AuditLog, FormField
} from '@/lib/types';

// ─── Forms API ────────────────────────────────────────────────────────────────

export const formsApi = {
  list: (params?: { page?: number; page_size?: number; status?: string; search?: string }) =>
    apiClient.get<FormListResponse>('/forms', { params }).then(r => r.data),

  get: (id: string) =>
    apiClient.get<Form>(`/forms/${id}`).then(r => r.data),

  create: (data: FormCreate) =>
    apiClient.post<Form>('/forms', data).then(r => r.data),

  update: (id: string, data: FormUpdate) =>
    apiClient.put<Form>(`/forms/${id}`, data).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/forms/${id}`).then(r => r.data),

  clone: (id: string) =>
    apiClient.post<Form>(`/forms/${id}/clone`).then(r => r.data),

  getVersions: (id: string) =>
    apiClient.get<FormVersion[]>(`/forms/${id}/versions`).then(r => r.data),

  restoreVersion: (formId: string, versionId: string) =>
    apiClient.post<Form>(`/forms/${formId}/restore/${versionId}`).then(r => r.data),
};

// ─── Templates API ────────────────────────────────────────────────────────────

export const templatesApi = {
  list: () =>
    apiClient.get<FormTemplate[]>('/templates').then(r => r.data),

  get: (id: string) =>
    apiClient.get<FormTemplate>(`/templates/${id}`).then(r => r.data),

  useTemplate: (id: string) =>
    apiClient.post<Form>(`/templates/${id}/use`).then(r => r.data),
};

// ─── AI API ───────────────────────────────────────────────────────────────────

export const aiApi = {
  generate: (data: AIGenerateRequest) =>
    apiClient.post<AIGenerateResponse>('/ai/generate', data).then(r => r.data),

  recommend: (formSchema: FormSchema, context?: string) =>
    apiClient.post<RecommendationResponse>('/ai/recommend', {
      form_schema: formSchema,
      context,
    }).then(r => r.data),
};

// ─── Analytics API ────────────────────────────────────────────────────────────

export const analyticsApi = {
  dashboard: () =>
    apiClient.get<DashboardStats>('/analytics/dashboard').then(r => r.data),

  form: (id: string) =>
    apiClient.get<FormAnalytics>(`/analytics/forms/${id}`).then(r => r.data),

  auditLogs: (params?: { page?: number; page_size?: number }) =>
    apiClient.get<AuditLog[]>('/analytics/audit-logs', { params }).then(r => r.data),
};
