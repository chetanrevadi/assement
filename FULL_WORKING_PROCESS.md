# Full Working Process

## Overview

This project is an AI-assisted form builder platform that combines a FastAPI backend with a Next.js frontend. It enables users to create, edit, preview, and analyze dynamic forms using both manual and AI-driven workflows.

## Architecture

The application is structured as a two-tier system:

- Backend: built with FastAPI, Pydantic, SQLAlchemy, and Alembic for database migrations.
- Frontend: built with Next.js, TypeScript, and a component-driven UI architecture.

## Backend

The backend provides the core API, persistence layer, AI orchestration, and form schema management.

Key backend responsibilities:

- form CRUD operations
- versioned form schema storage
- template catalog and seed data
- AI generation and optimization pipeline
- analytics and usage reporting

Important backend components:

- `backend/app/main.py`: API application entrypoint and router registration.
- `backend/app/api/v1/forms.py`: REST API endpoints for forms, versions, preview, and analytics.
- `backend/app/api/v1/ai.py`: AI generation endpoints and orchestration for form design.
- `backend/app/schemas/forms.py`: Pydantic models for request/response validation.
- `backend/app/models/form.py`: database model for forms and form versions.
- `backend/app/agents/`: AI pipeline modules for form design, recommendation, validation, and UX optimization.
- `backend/app/services/seed_templates.py`: template seeding logic for starter form structures.

## Frontend

The frontend delivers an administrative interface for building forms, managing templates, and viewing performance analytics.

Key frontend features:

- dashboards with quick actions and recent form summaries
- AI-assisted form creation
- manual form builder with drag-and-drop field configuration
- form preview and analytics pages
- template library and settings page

Important frontend components:

- `frontend/src/app/dashboard/page.tsx`: dashboard overview page.
- `frontend/src/app/forms/create/page.tsx`: form creation experience with AI/manual mode tabs.
- `frontend/src/components/forms/AIFormBuilder.tsx`: AI generation workflow and form schema integration.
- `frontend/src/components/forms/ManualFormBuilder.tsx`: manual field builder interface.
- `frontend/src/components/forms/FormPreviewPanel.tsx`: live preview of form layouts.
- `frontend/src/lib/api/index.ts`: client-side API abstraction.

## AI and Form Generation

The system includes an AI agent pipeline that generates recommended form fields and validates schema output.

AI pipeline highlights:

- receives user prompts and form context
- generates recommended fields and layout suggestions
- validates the generated schema against expected structure
- applies UX and validation improvements automatically

## Data and Templates

The project supports reusable form templates and persistent form versions.

- Templates can be seeded and extended to speed up form creation.
- Each form can have multiple saved versions, enabling rollback and iteration.
- The backend stores form schema and metadata for later analysis.

## Development Workflow

Typical development tasks include:

- running the backend locally with Uvicorn and the FastAPI app
- running the frontend locally with Next.js development server
- applying database migrations with Alembic
- making API and UI changes iteratively

## Tech Stack

- Python, FastAPI, Pydantic, SQLAlchemy, Alembic
- PostgreSQL-compatible database (via SQLAlchemy)
- Next.js, React, TypeScript, Tailwind-style UI components
- OpenAI-compatible AI agent architecture for form generation

## Project Goals

- provide a flexible form builder for both manual and AI-assisted workflows
- make it easy to create accessible, validated forms
- surface analytics and version history for form performance
- support rapid prototyping with templates and AI recommendations

## Notes

- The project is designed to separate backend API logic from frontend UI concerns.
- AI agents are implemented as modular components to support future extension.
- The frontend UI is organized around reusable components and application routes.
