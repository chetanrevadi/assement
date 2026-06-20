# 🤖 AI-Powered Form Builder Admin Portal

A production-ready Admin Portal for an AI-Powered Form Builder and Document Autofill Platform.

---

## 🏗️ Architecture

```
Assessment/
├── frontend/         # Next.js 15 + TypeScript + Tailwind + ShadCN
├── backend/          # FastAPI + SQLAlchemy + PostgreSQL
├── docker-compose.yml
└── .env
```

---

## ⚡ Quick Start

### 1. Prerequisites

- **Node.js 18+** and **npm**
- **Python 3.12+**

### 2. Backend Setup

```bash
cd backend

# Copy env file and fill in your NIA API key
copy .env.example .env
# Edit .env and set: NIA_API_KEY=nia_sk_your_actual_key_here

# Create virtual environment
python -m venv venv
venv\Scripts\activate      # Windows
source venv/bin/activate   # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Start the API server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API available at: http://localhost:8000  
Swagger docs: http://localhost:8000/docs

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend available at: http://localhost:3000

---

## 🔑 Default Credentials

| Field    | Value                      |
|----------|----------------------------|
| Email    | admin@formbuilder.com      |
| Password | Admin@123                  |

---

## 🤖 AI Configuration (NIA API)

The AI agents use the **NIA API** from NASLabs, which is OpenAI-compatible.

1. Go to https://nia.naslabs.ai/settings/api
2. Create an API Key (format: `nia_sk_...`)
3. Add it to `backend/.env`:
   ```
   NIA_API_KEY=nia_sk_your_key_here
   NIA_BASE_URL=https://nia.naslabs.ai/api/v1
   NIA_MODEL=nia-a-1.0
   ```

The 4-agent pipeline will automatically use this key for:
- Form Design Agent
- Validation Agent
- UX Optimization Agent
- Recommendation Agent

---

## 📋 Features

### Admin Dashboard
- Stats: Total Forms, Active Forms, Submissions, Docs Processed, AI Accuracy
- Recent Forms Table with actions (Edit, Clone, Delete, Preview, Analytics)
- Quick Actions: Create Form, AI Builder, Templates

### Manual Form Builder
- Drag-and-drop field reordering (@dnd-kit)
- 11 field types: Text, Textarea, Number, Email, Phone, Date, Dropdown, Checkbox, Currency, URL, File
- Field configuration panel: label, placeholder, description, required, validation rules
- Live preview panel (updates in real time)
- Section management

### AI Form Builder
- Natural language prompt → complete form schema
- 4-agent pipeline with live progress visualization:
  1. **Form Design Agent** — generates initial schema
  2. **Validation Agent** — adds validation rules
  3. **UX Optimization Agent** — improves field ordering and labels
  4. **Recommendation Agent** — suggests missing fields
- One-click addition of recommended fields
- Edit generated form before saving

### Form Preview
- Desktop and Mobile view toggle
- Browser chrome simulation
- Real form validation testing

### Version History
- Every save creates a new version (1.0 → 1.1 → 1.2...)
- Timeline view of all versions
- One-click restore to any previous version

### Template Library
- 6 pre-built templates: Job Application, Medical Intake, Invoice, Vendor Registration, Customer Onboarding, Employee Onboarding
- One-click use and edit

### Analytics
- Per-form: submissions, completion rate, processing time, AI accuracy
- 30-day submission and accuracy trend charts
- Most missed / edited / empty fields

### Settings
- Admin profile
- Role-Based Access Control table
- Full audit log

---

## 🛠️ API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/v1/auth/login` | Login |
| POST | `/api/v1/auth/refresh` | Refresh token |
| GET  | `/api/v1/auth/me` | Current user |
| GET  | `/api/v1/forms` | List forms |
| POST | `/api/v1/forms` | Create form |
| GET  | `/api/v1/forms/{id}` | Get form |
| PUT  | `/api/v1/forms/{id}` | Update form |
| DELETE | `/api/v1/forms/{id}` | Delete form |
| POST | `/api/v1/forms/{id}/clone` | Clone form |
| GET  | `/api/v1/forms/{id}/versions` | Version history |
| POST | `/api/v1/forms/{id}/restore/{vid}` | Restore version |
| GET  | `/api/v1/templates` | List templates |
| POST | `/api/v1/templates/{id}/use` | Use template |
| POST | `/api/v1/ai/generate` | AI form generation |
| POST | `/api/v1/ai/recommend` | Field recommendations |
| GET  | `/api/v1/analytics/dashboard` | Dashboard stats |
| GET  | `/api/v1/analytics/forms/{id}` | Form analytics |
| GET  | `/api/v1/analytics/audit-logs` | Audit logs |

---

## 🎨 Design System

- **Dark mode by default** (toggle in header)
- **Primary color**: Indigo (#6366f1) / Violet gradient
- **Font**: Inter (Google Fonts)
- **Components**: ShadCN UI + custom Tailwind
- Glassmorphism effects, micro-animations, card hover effects

---

## 📁 Project Structure

```
backend/app/
├── agents/          # 4 AI agents + pipeline orchestrator
├── api/v1/          # FastAPI route handlers
├── core/            # Config, DB, security
├── models/          # SQLAlchemy models
├── schemas/         # Pydantic schemas
└── services/        # Seed templates

frontend/src/
├── app/             # Next.js App Router pages
├── components/
│   ├── dashboard/   # Stats, forms table, quick actions
│   ├── forms/       # Builder, canvas, field config, preview, AI builder
│   ├── layout/      # Sidebar, header, admin shell
│   └── providers/   # Theme provider
└── lib/
    ├── api/         # Typed API client
    ├── store/       # Zustand stores
    └── types/       # TypeScript interfaces
```
