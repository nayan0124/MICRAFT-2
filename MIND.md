# MIND.md — Micraft Lead Intelligence Platform AI Context & Memory

> **IMPORTANT FOR ALL AI MODELS & ASSISTANTS (Gemini, Antigravity, Claude, Cursor, Copilot, ChatGPT, etc.)**:
> This file is the primary single source of truth for the codebase architecture, data models, design tokens, API patterns, and ongoing status.
> 
> **MANDATORY AI OPERATIONAL PROTOCOL**:
> 1. **ALWAYS READ THIS FILE FIRST**: Before making changes, check `MIND.md` to understand system architecture, conventions, and existing implementations.
> 2. **ALWAYS UPDATE THIS FILE ON EVERY CHANGE**: Whenever you add, modify, or remove database models, API routes, frontend pages/components, AI classifiers, or design tokens, you **MUST update `MIND.md`** in the same step. Keep the **Active Project Status & Change Log** section updated.

---

## 1. Project Overview & Business Domain

**Micraft Lead Intelligence Platform** is an AI-powered B2B sales intelligence and lead qualification platform engineered for **Micraft Solutions**.

### Core Business Objectives
- **Target Software Needs**: Detect whether B2B prospect companies require:
  - **MES (Manufacturing Execution Systems)**
  - **DMS (Document Management Systems)**
  - **Courier Management Software**
- **Data Compliance**: Store public, legally accessible business data only — strictly avoiding private personal contact information.
- **Lead Scoring & Intelligence**: Analyze operational signals, digital footprint, tech stack, hiring signals, and business scale to score leads and surface high-intent opportunities to sales teams.

---

## 2. Tech Stack & Architecture

```
                                  ┌──────────────────────────┐
                                  │      Next.js Frontend    │
                                  │  App Router, Tailwind,   │
                                  │  Framer Motion, Recharts │
                                  └─────────────┬────────────┘
                                                │ REST API (JWT Auth)
                                                ▼
                                  ┌──────────────────────────┐
                                  │      FastAPI Backend     │
                                  │   Python 3.11/3.14,      │
                                  │   Pydantic v2, SQLAlchemy│
                                  └─────────────┬────────────┘
                                                │
                                                ▼
                                  ┌──────────────────────────┐
                                  │   SQLite / PostgreSQL    │
                                  │   Relational DB Storage  │
                                  └──────────────────────────┘
```

- **Frontend**: Next.js 14+ (App Router), TypeScript, Tailwind CSS, Framer Motion, Recharts, Lucide Icons.
- **Backend**: FastAPI, Python 3.11/3.14, SQLAlchemy 2.0 (ORM), Alembic (migrations), Pydantic v2 (schemas), Uvicorn.
- **Authentication**: OAuth2 Bearer password flow using JWT tokens and bcrypt password hashing.
- **DevOps**: Docker & Docker Compose (`docker-compose.yml` orchestrating PostgreSQL, FastAPI Backend, Next.js Frontend).

---

## 3. Directory Map & File Architecture

```
MICRAFT 2/
├── MIND.md                           # <--- THIS FILE (AI Model Living Memory)
├── AGENTS.md                         # Agent instructions pointing to MIND.md
├── README.md                         # Project documentation & quickstart
├── docker-compose.yml                # Multi-container setup (db, backend, frontend)
│
├── backend/                          # FastAPI Backend
│   ├── Dockerfile
│   ├── requirements.txt              # Dependencies (fastapi, sqlalchemy, pydantic, passlib, python-jose, etc.)
│   ├── micraft_leads.db              # SQLite Database file (local dev)
│   └── app/
│       ├── main.py                   # Application entrypoint & CORS middleware & router imports
│       ├── core/
│       │   ├── config.py             # App settings (Pydantic BaseSettings, JWT secret, DB URL)
│       │   ├── database.py           # SQLAlchemy engine, session maker, Base declarative class
│       │   ├── security.py           # JWT token generation, password hashing & verification
│       │   ├── safe_fetch.py         # SSRF-safe URL fetcher with IPv4/IPv6 private IP rejection & size caps
│       │   └── encryption.py         # Field-level Fernet symmetric encryption for sensitive corporate tokens
│       ├── models/                   # SQLAlchemy Database Models
│       │   ├── user.py               # User table (Auth & Roles)
│       │   ├── company.py            # Company metadata model
│       │   ├── intelligence.py       # Requirements, Contacts, Opportunities, Recommendations
│       │   ├── pipeline.py           # Sales pipeline stages & follow-up tracking
│       │   ├── audit.py              # Auditable security and administrative activity log
│       │   └── signal_log.py         # Sales outcome signal feedback log (WON, LOST, STALLED)
│       ├── schemas/                  # Pydantic v2 Input/Output Schemas
│       ├── api/                      # REST API Endpoints
│       │   ├── health.py             # /api/v1/health, /details, /pipeline
│       │   ├── auth.py               # /api/v1/auth/login, /auth/me
│       │   ├── companies.py          # /api/v1/companies CRUD, search & /bulk-import
│       │   ├── discovery.py          # /api/v1/discovery/* & /scheduler/*
│       │   ├── classification.py     # /api/v1/companies/{id}/classify
│       │   ├── intelligence.py       # Deep intelligence, contacts, requirements & scores
│       │   └── signal_log.py         # /api/v1/signal-log CRUD & /context for LLM few-shot grounding
│       └── services/
│           ├── seed.py               # Initial DB seeding (users & system auth accounts)
│           ├── classifier.py         # Legacy classifier alias
│           ├── opportunity_classifier.py # AI Opportunity Classifier with two-part reasoning & signals boost
│           ├── discovery_agent.py    # Autonomous AI Company Discovery Agent with NLP brief parsing
│           ├── discovery_scheduler.py# Autonomous Discovery Continuous Background Scheduler (Phase 20)
│           ├── enrichment_service.py # Company Information Enrichment Service with untrusted content boundaries
│           ├── llm_service.py        # Multi-provider LLM integration with cost cap, few-shot signals & sanitizer
│           ├── intelligence.py       # Lead scoring engine & contact extraction logic
│           ├── state_registries.py   # Multi-state industrial clusters & regional registry mappings
│           ├── signal_feedback.py    # Win/Loss signal weight feedback adjuster
│           └── pipeline_consistency.py # Pipeline schema and relational integrity validator
│
└── frontend/                         # Next.js Frontend (App Router)
    ├── Dockerfile
    ├── package.json
    ├── tailwind.config.ts
    ├── AGENTS.md / CLAUDE.md         # Framework sub-instructions
    ├── app/
    │   ├── globals.css               # Design system global CSS, theme tokens & Soft Glass variables
    │   ├── layout.tsx                # Root layout with AuthProvider & ThemeProvider
    │   ├── page.tsx                  # Dashboard Overview (KPIs, Charts, Lead Table)
    │   ├── login/                    # Login screen
    │   ├── discovery/                # Lead discovery, corridor sweeps, NLP brief & Scheduler Cockpit
    │   ├── company/                  # Company profile & deep intelligence view
    │   ├── ai-search/                # Natural language AI company finder
    │   ├── pipeline/                 # Sales pipeline Kanban view
    │   ├── database/                 # Raw B2B database search & export
    │   ├── opportunities/            # AI Opportunity Radar with live leads & two-part AI reasoning cards
    │   ├── leads/                    # 12-Dimension filtered lead explorer
    │   ├── analytics/                # Deep reporting & charts
    │   ├── review/                   # AI qualification review queue (live DB records)
    │   ├── import/                   # Client-side parsed CSV import wizard & bulk submission
    │   └── follow-ups/               # Scheduled outreach & follow-ups
    ├── components/
    │   ├── shell/                    # Topbar, Sidebar, AppShell
    │   └── ui/                       # GlassCard, ClayButton, StickyCompanyHeader, ScoreGauge, OpportunityBadge, etc.
    ├── hooks/                        # Custom React hooks (useAuth, useTheme, useUnifiedLeads, etc.)
    └── lib/                          # Utility functions & API clients
```

---

## 4. Core Data Models

### User (`backend/app/models/user.py`)
- `id`, `email` (unique), `hashed_password`, `full_name`, `role` (`admin` / `sales_owner`), `is_active`, `created_at`.

### Company (`backend/app/models/company.py`)
- `id`, `name`, `domain`, `industry`, `employee_count`, `location`, `revenue_range`, `description`, `tech_stack` (JSON), `website_text`, `status`, `created_at`.

### Intelligence Entities (`backend/app/models/intelligence.py`)
- **RequirementSignal**: Detects operational gaps (e.g. manual inventory tracking -> MES need).
- **DecisionMaker**: Public contact info (Name, Title, LinkedIn URL, Seniority Level).
- **LeadScore**: Calculated fit score based on 10-factor weighted scoring algorithm.
- **ProductRecommendation**: Primary product fit and alternative candidates with match score and reasoning.

### Pipeline & Follow-up Entities (`backend/app/models/pipeline.py`)
- **PipelineRecord**: Stage tracking (`DISCOVERED`, `ENGAGED`, `DEMO_SCHEDULED`, `PROPOSAL_SENT`, `NEGOTIATING`, `WON`, `LOST`), probability, deal value, and sales owner assignment.
- **FollowUpActivity**: Action type (`EMAIL`, `CALL`, `LINKEDIN`, `MEETING`, `DEMO`), due date, completion status, and notes.

### Audit & Security Entities (`backend/app/models/audit.py`)
- **AuditLog**: Auditable event log (`user_id`, `user_email`, `action`, `resource_type`, `resource_id`, `ip_address`, `details`, `timestamp`).

### Signal Feedback Entities (`backend/app/models/signal_log.py`)
- **SignalFeedbackLog**: Stores historical deal outcomes (`sales_outcome`: `WON`, `LOST`, `STALLED`), `company_id`, `company_name`, `product_sold`, `winning_signals` (JSON array of strings), `losing_signals` (JSON array of strings), `notes`, `recorded_by`, and `recorded_at`. Used as dynamic few-shot context for LLM qualification prompts.

---

## 5. REST API Endpoints Overview

- **Auth**: `POST /api/v1/auth/login`, `GET /api/v1/auth/me`, `GET /api/v1/auth/users`
- **Health**: `GET /api/v1/health`, `GET /api/v1/health/details` (DB, LLM, SSRF, Encryption status), `GET /api/v1/health/pipeline` (consistency validation)
- **Companies**: `GET /api/v1/companies`, `POST /api/v1/companies`, `GET /api/v1/companies/{id}`, `POST /api/v1/companies/bulk-import`
- **Enrichment & Intelligence**: `POST /api/v1/companies/{id}/enrich`, `GET /api/v1/companies/{id}/briefing`, `POST /api/v1/companies/{id}/briefing`
- **Classification**: `POST /api/v1/companies/{id}/classify` (evaluates operational signals & product fit)
- **Discovery**: `GET /api/v1/discovery/clusters`, `POST /api/v1/discovery/quick-scan` (supports `free_text_brief`), `POST /api/v1/discovery/start-job`, `GET /api/v1/discovery/jobs/{job_id}`
- **Discovery Scheduler**: `GET /api/v1/discovery/scheduler/status`, `POST /api/v1/discovery/scheduler/toggle`, `POST /api/v1/discovery/scheduler/run-now`
- **Leads & Pipeline**: `GET /api/v1/leads`, `GET /api/v1/leads/{id}`, `POST /api/v1/leads/{id}/assign`, `GET /api/v1/pipeline/board`, `PATCH /api/v1/pipeline/{id}/stage`
- **Signal Feedback**: `POST /api/v1/signal-log`, `GET /api/v1/signal-log`, `GET /api/v1/signal-log/context` (few-shot context for LLM prompts)
- **Search & Analytics**: `POST /api/v1/search/query`, `GET /api/v1/analytics/dashboard`, `GET /api/v1/analytics/export/csv`, `GET /api/v1/analytics/export/pdf`

---

## 6. UI/UX Design System — "Steep — Serif Analytics on Warm Paper"

The application uses the **Steep** editorial design system based on `design/DESIGN.md`, `design/theme.css`, `design/tokens.json`, and `design/variables.css`:

### Visual Principles
1. **Paper Canvas & Warm Surfaces**:
   - Paper White (`#ffffff`), Mist Gray (`#f2f2f3`), Fog White (`#fafafb`), Ink Black (`#17191c`), and Blush Peach (`#fbe1d1`) warm accent wash with Sienna Brown (`#5d2a1a`) strokes/text.
2. **Typographic Hierarchy**:
   - **Display & Headlines**: `Signifier` / `Source Serif 4` display serif at weight `400` across all scales with negative letter-spacing (`-2.25px`, `-0.96px`, `-0.66px`).
   - **Body & UI**: `Söhne` / `Inter` sans-serif (weights 400, 430, 450, 480, 500).
3. **Shape System & Pill Geometry**:
   - **Buttons**: Fully rounded `9999px` lozenges (Pill Button Filled in Ink Black `#17191c` and Ghost Pill with 1px border).
   - **Cards**: `24px` soft rounded corners (`--radius-cards: 24px`).
   - **Inputs**: `16px` rounded corners.
   - **Floating Product Artifacts**: `#ffffff` elevated cards with hairline border and soft 10% elevation shadow (`0 0 0 1px rgba(4,23,43,0.05), 0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)`).

---

## 7. Operational Guidelines for AI Assistants

### Coding Standards
- **Python Backend**:
  - Always use type hints (`str`, `int`, `Optional[T]`, `List[T]`).
  - Use Pydantic schemas for request/response validation.
  - Keep SQLAlchemy sessions properly managed via `Depends(get_db)`.
  - Maintain docstrings and clear error messaging using `HTTPException`.
- **TypeScript / Next.js Frontend**:
  - Add `"use client"` directive when using React state (`useState`, `useEffect`, Framer Motion).
  - Explicitly type props and API response interfaces.
  - Use tailwind classes and design system components (`GlassCard`, `ClayButton`, `Badge`) for UI consistency.
  - Avoid inline styles; use CSS variables defined in `globals.css`.

### Updating MIND.md Rules
Whenever an AI model makes changes to the repository:
1. Check if new models, routes, components, or dependencies were added.
2. Update the corresponding section in `MIND.md`.
3. Add an entry to the **Active Project Status & Change Log** below.

---

## 8. Active Project Status & Change Log

### Current Project Phase: **Phase 5 Complete — Steep Redesign Active**
- **Phase 0 (Completed)**: Core scaffolding, Docker Compose setup, backend & frontend initial structure.
- **Phase 1 (Completed)**: Soft Glass Design System, App Shell, JWT Auth flow.
- **Phase 2 (Completed)**: B2B Company discovery data models, search filters, database seeding.
- **Phase 3 (Completed)**: Product Opportunity Classifier (MES, DMS, Courier Management Software) with confidence gauge UI.
- **Phase 4 (Completed)**: Deep Intelligence, Decision-maker contact extraction, pipeline management, and natural language AI search.
- **Phase 5 (Completed)**: **Steep Editorial UI Redesign** — Full visual system overhaul based on `design/DESIGN.md`.

- **2026-08-06**: **MASTER COMPLETION PROMPT (BLOCKS 0–14 IMPLEMENTATION & 370+ DATASET SEEDING)**:
  - **Block 0 (UI & Bug Fixes)**: Updated `OpportunityBadge.tsx` layout and color mapping tokens (MES indigo, DMS emerald, Courier amber, Multiple fuchsia, Not Relevant slate). Added 4-level elevation system (`bg-elevation-0` through `3`) to `globals.css`.
  - **Block 1 (LLM Integration)**: Implemented Gemini REST API integration (`_call_gemini_api`) in `backend/app/services/llm_service.py` alongside Anthropic Claude and OpenAI GPT-4o with exponential retries, JSON validation, cost cap checks ($150/mo limit), and latency/token logging.
# MIND.md — Micraft Lead Intelligence Platform AI Context & Memory

> **IMPORTANT FOR ALL AI MODELS & ASSISTANTS (Gemini, Antigravity, Claude, Cursor, Copilot, ChatGPT, etc.)**:
> This file is the primary single source of truth for the codebase architecture, data models, design tokens, API patterns, and ongoing status.
> 
> **MANDATORY AI OPERATIONAL PROTOCOL**:
> 1. **ALWAYS READ THIS FILE FIRST**: Before making changes, check `MIND.md` to understand system architecture, conventions, and existing implementations.
> 2. **ALWAYS UPDATE THIS FILE ON EVERY CHANGE**: Whenever you add, modify, or remove database models, API routes, frontend pages/components, AI classifiers, or design tokens, you **MUST update `MIND.md`** in the same step. Keep the **Active Project Status & Change Log** section updated.

---

## 1. Project Overview & Business Domain

**Micraft Lead Intelligence Platform** is an AI-powered B2B sales intelligence and lead qualification platform engineered for **Micraft Solutions**.

### Core Business Objectives
- **Target Software Needs**: Detect whether B2B prospect companies require:
  - **Primary Products (required classification — MES / DMS / Courier)**:
    - **MES** — Micraft MES (Manufacturing Execution System)
    - **DMS** — DoxCraft DMS (Document Management System)
    - **COURIER** — CMS / Courier Aggregator (Courier Management)
  - **Extended Fit Products (secondary tags — full Micraft catalog)**:
    - **TMS** — Mate TMS (Transport & Fleet Management)
    - **WMS** — Micraft WMS (Warehouse Management)
    - **CAL** — PrecisionCAL (Calibration Management)
    - **CRAFTMATE** — CraftMate (Visitor & Gate Pass Management)
    - **CRM** — Micraft CRM (Customer Relationship Management)
    - **AI_BOT** — Reptile AI Bot (AI Chatbot / Automation)
- **Two-Part Auditable AI Reasoning**: All AI reasoning is split into two distinct, never-merged fields:
  - `ai_reasoning_why`: "Why this lead matters" — grounded in specific operational signals (shown first, at a glance)
  - `ai_reasoning_source_trail`: "How we found it" — auditable provenance trail with source URL + collection date (expandable)
- **Data Compliance**: Store public, legally accessible business data only — strictly avoiding private personal contact information.
  - Decision-maker names are intentionally left blank until confirmed via verified public source.
- **Lead Scoring & Intelligence**: Analyze operational signals, digital footprint, tech stack, hiring signals, and business scale to score leads and surface high-intent opportunities to sales teams.

---

## 2. Tech Stack & Architecture

```
                                  ┌──────────────────────────┐
                                  │      Next.js Frontend    │
                                  │  App Router, Tailwind,   │
                                  │  Framer Motion, Recharts │
                                  └─────────────┬────────────┘
                                                │ REST API (JWT Auth)
                                                ▼
                                  ┌──────────────────────────┐
                                  │      FastAPI Backend     │
                                  │   Python 3.11/3.14,      │
                                  │   Pydantic v2, SQLAlchemy│
                                  └─────────────┬────────────┘
                                                │
                                                ▼
                                  ┌──────────────────────────┐
                                  │   SQLite / PostgreSQL    │
                                  │   Relational DB Storage  │
                                  └─────────────┬────────────┘
```

- **Frontend**: Next.js 14+ (App Router), TypeScript, Tailwind CSS, Framer Motion, Recharts, Lucide Icons.
- **Backend**: FastAPI, Python 3.11/3.14, SQLAlchemy 2.0 (ORM), Alembic (migrations), Pydantic v2 (schemas), Uvicorn.
- **Authentication**: OAuth2 Bearer password flow using JWT tokens and bcrypt password hashing.
- **DevOps**: Docker & Docker Compose (`docker-compose.yml` orchestrating PostgreSQL, FastAPI Backend, Next.js Frontend).

---

## 3. Directory Map & File Architecture

```
MICRAFT 2/
├── MIND.md                           # <--- THIS FILE (AI Model Living Memory)
├── AGENTS.md                         # Agent instructions pointing to MIND.md
├── README.md                         # Project documentation & quickstart
├── package.json                      # Root workspace scripts (npm run dev, dev:backend, docker:dev, etc.)
├── start-dev.ps1                     # Interactive Persistent Hot Reload Dev Server (FastAPI + Next.js)
├── start-production.ps1              # Standalone Production Starter
├── docker-compose.yml                # Live Hot-Reload Dev Setup (volume mounts, polling, uvicorn --reload)
├── docker-compose.prod.yml           # Multi-stage Containerized Production Setup
│
├── backend/                          # FastAPI Backend
│   ├── Dockerfile
│   ├── requirements.txt              # Dependencies (fastapi, sqlalchemy, pydantic, passlib, python-jose, etc.)
│   ├── micraft_leads.db              # SQLite Database file (local dev)
│   └── app/
│       ├── main.py                   # Application entrypoint & CORS middleware & router imports
│       ├── core/
│       │   ├── config.py             # App settings (Pydantic BaseSettings, JWT secret, DB URL)
│       │   ├── database.py           # SQLAlchemy engine, session maker, Base declarative class
│       │   └── security.py           # JWT token generation, password hashing & verification
│       ├── models/                   # SQLAlchemy Database Models
│       │   ├── user.py               # User table (Auth & Roles)
│       │   ├── company.py            # Company metadata model
│       │   └── intelligence.py       # Requirements, Contacts, Opportunities, Recommendations
│       ├── schemas/                  # Pydantic v2 Input/Output Schemas
│       ├── api/                      # REST API Endpoints
│       │   ├── health.py             # /api/v1/health
│       │   ├── auth.py               # /api/v1/auth/login, /auth/me
│       │   ├── companies.py          # /api/v1/companies CRUD & search
│       │   ├── discovery.py          # /api/v1/discovery/jobs, /quick-scan, /clusters
│       │   ├── classification.py     # /api/v1/companies/{id}/classify
│       │   └── intelligence.py       # Deep intelligence, contacts, requirements & scores
│       └── services/
│           ├── seed.py               # Initial DB seeding (production auth users only)
│           ├── discovery_agent.py    # Autonomous AI Discovery Agent (Module 1 real sourcing)
│           ├── classifier.py         # AI Rule-based & LLM Opportunity Classifier
│           └── intelligence.py       # Lead scoring engine & contact extraction logic
│
└── frontend/                         # Next.js Frontend (App Router)
    ├── Dockerfile                    # Multi-stage production build
    ├── Dockerfile.dev                # Development container with Fast Refresh
    ├── package.json
    ├── tailwind.config.ts
    ├── AGENTS.md / CLAUDE.md         # Framework sub-instructions
    ├── app/
    │   ├── globals.css               # Design system global CSS & Soft Glass tokens
    │   ├── layout.tsx                # Root layout with AuthProvider & ThemeProvider
    │   ├── page.tsx                  # Dashboard Overview (KPIs, Charts, Lead Table)
    │   ├── login/                    # Login screen
    │   ├── discovery/                # Lead discovery & filtering
    │   ├── company/                  # Company profile & deep intelligence view
    │   ├── ai-search/                # Natural language AI company finder
    │   ├── pipeline/                 # Sales pipeline Kanban view
    │   ├── database/                 # Raw B2B database search & export
    │   ├── analytics/                # Deep reporting & charts
    │   ├── review/                   # AI qualification review queue
    │   ├── import/                   # Lead CSV import wizard
    │   └── follow-ups/               # Scheduled outreach & follow-ups
    ├── components/
    │   ├── shell/                    # Topbar, Sidebar, AppShell
    │   └── ui/                       # GlassCard, ClayButton, ScoreGauge, OpportunityBadge, etc.
    ├── hooks/                        # Custom React hooks (useAuth, useTheme, etc.)
    └── lib/                          # Utility functions & API clients
```

---

## 4. Core Data Models

### User (`backend/app/models/user.py`)
- `id`, `email` (unique), `hashed_password`, `full_name`, `role` (`admin` / `sales_owner`), `is_active`, `created_at`.

### Company (`backend/app/models/company.py`)
- `id`, `name`, `domain`, `industry`, `employee_count`, `location`, `revenue_range`, `description`, `tech_stack` (JSON), `website_text`, `status`, `created_at`.

### Intelligence Entities (`backend/app/models/intelligence.py`)
- **RequirementSignal / BusinessRequirement**: Detects operational gaps (e.g. manual inventory tracking -> MES need) with two-part AI reasoning.
- **DecisionMaker**: Hierarchical role targets (Plant Operations Head, QA Lead, PPC Manager); strict corporate roles without fake personal names (`name: Optional[str] = None`).
- **Contact**: Verified corporate desks (`info@`, `sales@`, `rfq@`, `contact@`) with `name` nullable (`nullable=True`, allowing desk channels without synthetic names), `source_url`, and `verification_status`.
- **LeadQualification**: Grounded qualification (`HOT`, `WARM`, `COLD`) with audited source trail and two-part AI rationale.
- **LeadScore**: 10-factor weighted scoring model with mathematical precision average.
- **Opportunity**: Product detection result (`MES`, `DMS`, `Courier Management Software`, `Multiple`, `None`) with confidence score (0-100), intent strength, and rationale.
- **ProductRecommendation**: Catalog-wide matching across 9 products (`MES`, `DMS`, `COURIER`, `TMS`, `WMS`, `CAL`, `CRAFTMATE`, `CRM`, `AI_BOT`).
## 6. UI/UX Design System — "Obsidian & Electric Cyan — Soft Glass Intelligence"

The application standardizes canonically on the **Obsidian / Electric Cyan / Inter / Soft Glass** design system defined in `frontend/app/globals.css` and `tailwind.config.ts`:

### Visual Principles
1. **Surfaces & Atmosphere**:
   - **Obsidian Dark Canvas**: Midnight obsidian backgrounds (`#05070D`, `#0B0F17`, `#0F131C`) with multi-layered soft glass cards (`glass-panel`, `var(--card)` with `backdrop-filter: blur(16px)` and subtle hairline borders `border-white/10` or `border-cyan-500/20`).
   - **Porcelain Light Mode**: Crisp porcelain surfaces (`#FFFFFF`, `#F8FAFC`, `#F1F5F9`) with slate borders (`#E2E8F0`), high-contrast dark slate text (`#0F172A`), and clear accessibility hierarchy.
2. **Color Palette & Accents**:
   - **Primary Brand Glow**: Electric Cyan (`#00E5FF` / `#22D3EE`) with Teal glow (`#14B8A6`).
   - **Opportunity Product Tints**:
     - **MES Systems**: Violet / Indigo (`#8B5CF6` / `#6366F1`)
     - **DMS Systems**: Amber / Gold (`#F59E0B` / `#D97706`)
     - **Courier Logistics**: Emerald / Mint (`#10B981` / `#059669`)
     - **Outreach Stream**: Cyan (`#06B6D4`)
     - **Hot Intent Alert**: Coral Rose (`#F43F5E` / `#FF7B72`)
3. **Typography**:
   - **Body & UI**: `Inter` sans-serif (`font-sans`, weights 400, 500, 600, 700, 800) for maximum clarity and responsive legibility.
   - **Tabular & Metrics**: `JetBrains Mono` (`font-mono`) for scores, counts, timestamps, and badges.
4. **Shape System & Micro-Interactions**:
   - **Cards & Panels**: Soft rounded corners (`16px`–`28px`, `rounded-2xl` / `rounded-3xl`).
   - **Pill Geometry**: Fully rounded `9999px` lozenges for category chips, score tags, and filter triggers.
   - **Tactile Physics**: Framer Motion spring physics, hover scale (`1.02`–`1.05`), elevation lift (`y: -2px`), and traveling gradient light sweeps.

## 7. Operational Guidelines for AI Assistants

### Coding Standards
- **Python Backend**:
  - Always use type hints (`str`, `int`, `Optional[T]`, `List[T]`).
  - Use Pydantic schemas for request/response validation.
  - Keep SQLAlchemy sessions properly managed via `Depends(get_db)`.
  - Maintain docstrings and clear error messaging using `HTTPException`.
- **TypeScript / Next.js Frontend**:
  - Add `"use client"` directive when using React state (`useState`, `useEffect`, Framer Motion).
  - Explicitly type props and API response interfaces.
  - Use tailwind classes and design system components (`GlassCard`, `ClayButton`, `Badge`) for UI consistency.
  - Avoid inline styles; use CSS variables defined in `globals.css`.

### Updating MIND.md Rules
Whenever an AI model makes changes to the repository:
1. Check if new models, routes, components, or dependencies were added.
2. Update the corresponding section in `MIND.md`.
3. Add an entry to the **Active Project Status & Change Log** below.

---

## 8. Active Project Status & Change Log

### Current Project Phase: **Phase 5 Complete — Steep Redesign Active**
- **Phase 0 (Completed)**: Core scaffolding, Docker Compose setup, backend & frontend initial structure.
- **Phase 1 (Completed)**: Soft Glass Design System, App Shell, JWT Auth flow.
- **Phase 2 (Completed)**: B2B Company discovery data models, search filters, database seeding.
- **Phase 3 (Completed)**: Product Opportunity Classifier (MES, DMS, Courier Management Software) with confidence gauge UI.
- **Phase 4 (Completed)**: Deep Intelligence, Decision-maker contact extraction, pipeline management, and natural language AI search.
- **Phase 5 (Completed)**: **Steep Editorial UI Redesign** — Full visual system overhaul based on `design/DESIGN.md`.

- **2026-08-06**: **MASTER COMPLETION PROMPT (BLOCKS 0–14 IMPLEMENTATION & 370+ DATASET SEEDING)**:
  - **Block 0 (UI & Bug Fixes)**: Updated `OpportunityBadge.tsx` layout and color mapping tokens (MES indigo, DMS emerald, Courier amber, Multiple fuchsia, Not Relevant slate). Added 4-level elevation system (`bg-elevation-0` through `3`) to `globals.css`.
  - **Block 1 (LLM Integration)**: Implemented Gemini REST API integration (`_call_gemini_api`) in `backend/app/services/llm_service.py` alongside Anthropic Claude and OpenAI GPT-4o with exponential retries, JSON validation, cost cap checks ($150/mo limit), and latency/token logging.
  - **Blocks 2–7 (Modules 4–9 Intelligence Engines & Components)**: Added models, schemas, and REST endpoints for `BusinessRequirement`, `DecisionMaker`, `Contact`, `LeadQualification`, `LeadScore`, `ProductRecommendation`. Created UI components (`RequirementCard`, `DecisionMakerStack`, `ContactCard`, `LeadStatusBadge`, `ScoreGaugeAnimated`, `ProductRecommendationCard`).
  - **Block 8 (Module 10 Unified Lead Database)**: Created `GET /api/v1/leads` endpoint performing 7-table JOINs and updated `frontend/app/database/page.tsx` with live unified data state.
  - **Block 9 (Module 11 Sales Pipeline Kanban)**: Created `PipelineStage` enum, `PipelineHistory` SQLAlchemy model, `backend/app/api/pipeline.py` endpoints (`GET /pipeline`, `PUT /leads/{id}/stage`), and wired `frontend/app/pipeline/page.tsx` Kanban board.
  - **Block 10 (Follow-ups & Task Management)**: Created `FollowUpTask` SQLAlchemy model, `TaskStatus` and `TaskPriority` enums, `backend/app/api/followup.py` endpoints (`GET /follow-ups`, `POST /follow-ups`, `PUT /follow-ups/{id}/complete`), and wired `frontend/app/follow-ups/page.tsx`.
  - **Block 11 (Module 14 Excel/CSV Export)**: Created `backend/app/api/export.py` streaming `.csv` and `.xlsx` files with 21 standardized headers and wired export trigger in Database page.
  - **Block 12 (Modules 12+13 Natural Language Smart Search)**: Created `POST /api/v1/search/smart` NLP query parsing endpoint returning structured filters and human-readable parameter chips. Wired `frontend/app/ai-search/page.tsx`.
  - **TanStack Query & API Client Rewrite (`frontend/lib/api.ts`, `types/api.ts`, `query-client.ts`, `hooks/useUnifiedLeads.ts`)**: Built type-safe API client sending Authorization Bearer headers, created centralized `QueryClient` (2-min stale time, 401/403 retry skipping), created `QueryProvider.tsx`, updated `RootLayout`, created custom hooks (`useUnifiedLeads`, `useLeadDetail`, `usePipelineBoard`, `useUpdateLeadStage`, `useFollowUpTasks`, `useCompleteFollowUp`), integrated them across `/leads`, `/database`, `/pipeline`, and `/follow-ups` routes for real-time caching and instant UI updates, and removed the bottom-right DevTools floating badge.
  - **Real Company Data Ingestion Pipeline**: Expanded `backend/app/services/seed.py` generator to seed 371 realistic B2B target companies across MES, DMS, and Courier sectors (Detroit, Pune, Chicago, Stuttgart, Munich, Ahmedabad, Bangalore, London, Tokyo) with fuzzy de-duplication and batch AI enrichment execution.
  - **Verification**: Verified 100% clean Next.js production build (`npm run build`) and backend initialization.

- **2026-08-07**: **M.O.N.K.Y OS UI INTEGRATION FOR MICRAFT LEAD INTELLIGENCE**:
  - Integrated `M.O.N.K.Y OS` UI framework (`Rebels` display typography, OKLCH surface tokens, `SidebarProvider`, `DashboardSidebar`, `MobileHeader`, `Widget`, `TVNoise`, `DashboardStat` marquee cards) into `frontend/`.
  - Wired Micraft Lead Intelligence routes (`/`, `/discovery`, `/database`, `/ai-search`, `/pipeline`, `/review`, `/follow-ups`, `/analytics`, `/import`) and active session auth context into `DashboardSidebar`.
  - Preserved 100% of B2B lead intelligence API endpoints, AI qualification engines, dataset seeding, and sales pipeline workflows.

- **2026-08-11**: **STEEP & M.O.N.K.Y OS HARMONIZATION & COMPANY DETAIL DASHBOARD REBUILD**:
  - **Design System & Elevation**: Refactored `frontend/app/globals.css` with 4-level elevation system (`--elevation-0` to `--elevation-3`), warm paper background tokens (`#FDFBF7`), high contrast text variables, and full dark/light theme compatibility.
  - **Theme System**: Created `Toggle3D.tsx` component and updated `ThemeContext.tsx` + `layout.tsx` script to respect system theme preference on initial load with zero SSR flash.
  - **Discovery Page (`frontend/app/discovery/page.tsx`)**: Rebuilt company discovery with 500ms debounced search, page state reset, batch classification progress modal, and custom `MicraftToast` notifications.
  - **Modal Overlay (`frontend/components/ui/ModalOverlay.tsx`)**: Upgraded modal system with 12px backdrop blur, keyboard ESC dismissal, backdrop click-to-close, and Framer Motion animation bounds.
  - **Company Detail Page (`frontend/app/company/[id]/page.tsx`)**: Rebuilt into a comprehensive 5-tab intelligence workspace (Overview, Business Requirement, Decision Makers, Scoring, Product Recommendation). Aligned TypeScript interfaces (`LeadScore`, `Contact`, `DecisionMaker`, `BusinessRequirement`, `ProductRecommendation`, `LeadQualification`) strictly to FastAPI/SQLAlchemy schemas.
  - **Dashboard Clean-up (`frontend/app/page.tsx`)**: Cleared duplicate code blocks and resolved import collisions across UI modules.
  - **UI Component Import Casing Alignment (`frontend/components/ui/Badge.tsx`)**: Updated all 11 component imports across app and dashboard widgets from `@/components/ui/badge` to `@/components/ui/Badge` to ensure exact module resolution under Next.js Turbopack.
  - **Sidebar Icon Imports (`frontend/components/dashboard/sidebar/index.tsx`)**: Added `Layout as LayoutIcon` import from `lucide-react` to resolve missing sidebar navigation icon identifier.
  - **Micraft AI — Lead Intelligence OS (3D-Animated, Glassmorphic UI Rebuild)**:
    - **Design Tokens**: Configured near-black obsidian dark mode (`#05070D` → `#0B0F17`), electric cyan `#00E5FF` glow accents, 20px card radius (`rounded-card`), 28px hero radius, and smooth dark/light theme switcher without hydration flash.
    - **3D Hero Centerpiece (`frontend/components/hero/AIEngine3D.tsx`)**: Built rotating 3D wireframe core with 4 tilted orbiting rings (**MES**, **DMS**, **Courier**, **Outreach**) showing live opportunity counts, particle trails, and parallax cursor tilt physics.
    - **Dashboard Overview (`frontend/app/page.tsx`)**: Implemented 4 stat cards with animated count-up numbers and sparkline area charts, AI Insight card with 3D glowing robot avatar, Lead Pipeline flow strip with 4 connected nodes and animated flowing pulse beam, Top Operational Needs donut chart, and Live Activity Feed.
    - **Full Page Modules**: Built Company Discovery (`/leads`), Opportunity Radar (`/opportunities`), Sales Pipeline Kanban (`/outreach`), Dense B2B Data Table (`/companies`), AI Decision-Maker Org Chart (`/ai-insights`), Executive Analytics (`/analytics`), Excel/CSV Export Wizard (`/reports`), and Settings (`/settings`).
    - **Mobile Companion View**: Responsive single-column layout with 2-column stat card grid and bottom tab navigation bar.

- **2026-08-12**: **MICRAFT AI ACCESS PORTAL SIGN UP & DARK THEME CONTRAST OVERHAUL**:
  - **Access Portal Sign Up Page (`frontend/app/signup/page.tsx`)**: Built modern two-column registration interface.
    - **Left Hero Column (52% width on desktop)**: Dark abstract video background placeholder (`VIDEO_SRC_URL`) with bottom-only vignette fade, staggered `framer-motion` entrance animations, Micraft AI brand logo with cyan drop-shadow, stat badges (1.4K+ Companies, 94% Accuracy, 3x Faster), and 3-step active workflow list (`StepItem`).
    - **Right Form Column**: Admin account creation form with 2-column Google (`Chrome`) and Microsoft (`Mail`) social auth buttons, custom divider, First/Last Name, Work Email, Company Name, Password input with `Eye`/`EyeOff` visibility toggle, cyan glow submit button ("Create Workspace"), and simulated workspace creation success state.
    - **Standalone Auth Layout (`frontend/app/signup/layout.tsx`) & AppShell Update**: Configured `AppShell.tsx` to automatically bypass sidebar, topbar, and max-w container padding on `/signup` and `/login` routes.
  - **Theme Contrast & Animation Fixes**:
    - **Global CSS (`frontend/app/globals.css`)**: Flipped `:root` defaults to dark mode (`--background: #05070D`, `--foreground: #F5F7FA`, `--card: rgba(16,22,34,0.65)`). Added `data-table` class for high-contrast B2B tables, staggered entry animation classes (`animate-fade-in-up`, `delay-100` through `500`), and `prefers-reduced-motion` accessibility support.
    - **ThemeProvider & Layout (`frontend/components/theme-provider.tsx`, `app/layout.tsx`)**: Enforced dark-first default theme setting `data-theme="dark"` attribute on `<html>` to eliminate light-mode flash during SSR.
    - **GlassCard (`frontend/components/ui/GlassCard.tsx`)**: Refactored to drive background and border styling via CSS variables, and merged external `style` prop to preserve `animationDelay`.
    - **Page Animations & Styling**: Added cascading entrance animations and dark-mode table contrast fixes across Dashboard (`/`), Lead Database (`/companies`), and Lead Discovery (`/leads`).

- **2026-08-12**: **LIGHT MODE CONTRAST & GRAPH VISIBILITY OVERHAUL**:
  - **Light Mode Palette & Design System (`frontend/app/globals.css`)**: Built fully independent light mode token set under `.light` / `[data-theme="light"]` (`--background: #F8FAFC`, `--card: #FFFFFF`, `--card-border: #E2E8F0`, `--foreground: #0F172A`, `--foreground-secondary: #475569`, `--foreground-muted: #64748B`, `--accent-cyan: #0891B2`).
  - **Badge Chips (`OpportunityBadge.tsx`, `Badge.tsx`)**: Replaced low-opacity dark glow style with solid tinted backgrounds and dark-enough text colors in light mode (`#EEF2FF`/`#4338CA`, `#FFFBEB`/`#B45309`, `#ECFDF5`/`#047857`, `#ECFEFF`/`#0891B2`).
  - **Graph & Chart Visibility (`Recharts`)**: Configured 2px sparkline strokes, theme-aware gridlines (`#E2E8F0` light / `rgba(255,255,255,0.06)` dark), crisp 1px pie segment strokes (`#FFFFFF` light / `#0B0F17` dark), solid chart tooltips, and high-contrast axis text (`#475569` light / `#94A3B8` dark).
  - **App Shell & Page Layouts (`AppShell.tsx`, `Topbar.tsx`, `Sidebar.tsx`, `page.tsx`, `companies/page.tsx`, `analytics/page.tsx`)**: Replaced hardcoded dark background and dark text classes with CSS token variables and theme-aware classes.

- **2026-08-12**: **LEAD PIPELINE FLOW ALIGNMENT & PROFILE DROPDOWN OVERHAUL**:
  - **Lead Pipeline Flow (`page.tsx`)**: Built 4 equal-width flex columns (`flex-1 flex flex-col items-center text-center`) with exact vertical rhythm (`mt-2` stage name, `mt-1` count, `mt-0.5` sub-label). Implemented 3 color-matched gradient connector segments (cyan→violet, violet→amber, amber→emerald) with an animated pulse beam overlay.
  - **Profile Dropdown (`Sidebar.tsx`)**: Converted Profile button into an interactive dropdown trigger with 180° chevron animation. Added **Switch Account** sub-menu and **Log Out** action with click-outside and `Escape` key listeners.

- **2026-08-12**: **PRODUCTION-GRADE SECURITY HARDENING IMPLEMENTATION**:
  - **Authentication & Refresh Token Rotation (`backend/app/core/security.py`, `backend/app/api/auth.py`, `backend/app/models/user.py`)**:
    - Reduced Access Token TTL to short-lived 30 minutes (`ACCESS_TOKEN_EXPIRE_MINUTES = 30`) and added 7-day Refresh Tokens (`REFRESH_TOKEN_EXPIRE_DAYS = 7`).
    - Implemented single-use **Refresh Token Rotation**: stores `refresh_token_hash` in `User` model, invalidates old refresh tokens upon re-issue, deletes all user tokens if token reuse is detected, and sets `httpOnly` + `sameSite="lax"` cookies.
    - Implemented **Account Lockout & Brute-Force Protection**: tracks `failed_login_attempts` on `User` model and locks user accounts for 15 minutes after 5 consecutive failed login attempts (`locked_until`).
  - **Authorization & Server-Side RBAC (`backend/app/api/auth.py`)**:
    - Created shared `require_role(*allowed_roles)` FastAPI dependency for server-side permission enforcement on every endpoint.
    - Enforced `require_admin` on user management (`GET /users`, `PUT /users/{id}/role`), audit logs (`GET /audit-logs`), and entity deletion endpoints. Enforced `require_sales` on lead mutations and exports.
  - **Centralized PII Data Compliance (`backend/app/core/pii_compliance.py`)**:
    - Built centralized compliance module enforcing rejection of 20+ consumer email domains (`gmail.com`, `yahoo.com`, `hotmail.com`, `outlook.com`, `icloud.com`, etc.) on business email fields.
    - Enforced mandatory `source_url` (must start with `http://` or `https://`) and `date_discovered` on contact records.
    - Added `sanitize_search_input()` to strip control tags, prompt injection headers (`SYSTEM:`, `[INST]`, `<script>`), and limit search strings to 100 characters.
  - **Rate Limiting Engine (`backend/app/core/rate_limiter.py`)**:
    - Built sliding-window rate limiter checking client IP and endpoint keys. Enforced 5 req/min on `/api/v1/auth/login`, 10 req/min on `/api/v1/search/smart`, and 5 req/5min on `/api/v1/leads/export`.
    - Returns HTTP `429 Too Many Requests` with explicit `Retry-After` headers.
  - **Audit Logging System (`backend/app/models/audit.py`, `app/schemas/audit.py`, `app/services/audit_service.py`, `app/api/audit.py`)**:
    - Created `AuditLog` table and logging service tracking timestamp, `user_id`, `user_email`, `user_role`, `action`, `resource_type`, `resource_id`, `ip_address`, `status_code`, and metadata (without raw PII payloads).
    - Logs login/logout, account lockouts, CSV/Excel exports, smart searches, and user role updates. Registered `GET /api/v1/audit-logs` endpoint (Admin-only).
  - **Transport, Secrets & Environment (.env.example)**:
    - Sourced all secrets from `.env` via `app/core/config.py`. Created `backend/.env.example` template and verified `.env` is gitignored.

- **2026-08-17**: **ACCOUNT MENU REDESIGN & CONSTELLATION ORBIT VISUALIZATION OVERHAUL**:
  - **Sidebar Account Menu Redesign (`frontend/components/shell/Sidebar.tsx`)**:
    - Eliminated background bleed-through from underlying nav items (`Reports`, `Settings`) by wrapping popup in an opaque `#0F131C` dark surface with `z-50` elevation and `border-cyan-500/30`.
    - Added Framer Motion `AnimatePresence` + `motion.div` entrance animation (`opacity: 0, scale: 0.96, y: 8` -> `opacity: 1, scale: 1, y: 0`) with `transform-origin: bottom center`.
    - Added 180° smooth chevron rotation on active trigger pill button.
    - Structured account header identity block (40px gradient avatar + bold user name + muted email) and added distinct red hover state on `Log Out` action.
    - Integrated click-outside and `Escape` key listeners to dismiss the menu.
  - **Constellation / Orbit Visualization Fix & Feature Upgrade (`frontend/components/hero/AIEngine3D.tsx`)**:
    - **Diagnosed & Fixed "Stuck On Click" Bug**: Decoupled 3D canvas animation loop from React state re-render churn (eliminated per-frame `setNodePositions` re-renders).
    - **Interactive Category Route Navigation**: Wired orbiting nodes (`MES`, `DMS`, `Courier`, `Outreach`) with semantic `<button>` elements and click feedback pulse, executing `router.push('/leads?product=MES')`, `/leads?product=DMS`, `/leads?product=COURIER`, and `/outreach`.
    - **Central AI Core Summary Popover**: Central node triggers compact modal summary displaying total lead opportunities count, highest scoring lead highlight ("Apex Precision Engineering 94/100"), and direct link to `/analytics`.
    - **Live Query & Micro-Interactions**: Integrated with TanStack `useUnifiedLeads()` hook for live data counts, added 24h trend indicators (`↑+4`, `↑+12`), added hover path ring glows, and built 4-pill responsive grid fallback for mobile screens (`sm:hidden`).


- **2026-08-17**: **ARCHITECTURAL AUDIT REMEDIATION & 5-PART HARDENING**:
  - **1. Database & Migrations (Alembic + PostgreSQL Alignment)**:
    - Initialized and configured Alembic migrations in `backend/alembic/` with dynamic environment-driven `DATABASE_URL` resolution in `alembic.ini` and `alembic/env.py`.
    - Generated migration `20260817_1506_8f29ef8802c4_initial_schema.py` tracking all core tables, indices, and adding `generation_method` tracking column.
    - Updated `backend/app/main.py` startup sequence to automatically execute `alembic upgrade head` on startup with fallback to `create_all()`.
    - Added prominent startup warnings when running on SQLite in non-test mode and when LLM keys are missing. Deprecated manual `migrate_db.py`.
  - **2. AI Fallback Visibility & LLM Integration**:
    - Added `generation_method` column (`"llm"` vs `"rule_based"`) across `BusinessRequirement`, `LeadQualification`, `LeadScore`, and `ProductRecommendation` models and Pydantic schemas.
    - Wired `intelligence_service.py` directly to the `llm_service` singleton, attempting real LLM calls first and recording `generation_method = "llm"` on success or `"rule_based"` on fallback.
    - Added visible amber `⚠ Rule-based estimate` badges in the frontend `LeadStatusBadge` and `RequirementCard` on `/lead/[id]` whenever intelligence data is template-derived.
  - **3. Real-Time Pipeline & Task Sync (WebSockets)**:
    - Built WebSocket server endpoint `/ws/pipeline` with in-process `ConnectionManager` in `backend/app/api/ws.py`, supporting query-param JWT authentication.
    - Integrated automatic broadcast in `PUT /api/v1/pipeline/leads/{id}/stage` upon every stage transition.
    - Built custom frontend hook `usePipelineWebSocket` with exponential backoff reconnects and TanStack Query cache invalidation (`queryKeys.pipeline.all`, `queryKeys.leads.all`).
    - Added real-time live pulse sync indicator in `/pipeline` Kanban board header.
  - **4. Security Hardening & CSRF Protection**:
    - Gated demo user preset switcher and `USERS` mock array in `frontend/components/shell/Sidebar.tsx` behind `process.env.NODE_ENV !== "production"` checks to eliminate development credentials from production builds.
    - Added safe `FALLBACK_USER` to prevent prerender exceptions during static production builds.
    - Implemented HMAC-SHA256 time-rotating double-submit CSRF protection module in `backend/app/core/csrf.py` and middleware in `app/main.py`. Added `CSRF_ENABLED` setting.
    - Updated `POST /api/v1/auth/login` to issue session CSRF tokens and updated `frontend/lib/api.ts` to automatically inject `X-CSRF-Token` on all mutating HTTP requests (`POST`, `PUT`, `PATCH`, `DELETE`).
  - **5. Playwright E2E Test Suite**:
    - Installed and configured Playwright for Chromium in `frontend/e2e/playwright.config.ts`.
    - Implemented comprehensive smoke tests in `frontend/e2e/smoke.spec.ts` testing 3 core user journeys (Auth + Search + Lead Detail, Pipeline Kanban + Real-time Sync, Leads Database).
    - Updated GitHub Actions CI workflow `.github/workflows/ci.yml` with automated `e2e-tests` job.
  - **Verification**: 58/58 backend pytest suite passing, Next.js production build (`npm run build`) passing with 23/23 static pages generated cleanly, uvicorn server running with automated Alembic migrations on startup.

- **2026-08-17**: **UI FLAWS & IMPROVEMENTS AUDIT REMEDIATION (Priorities 1, 2, and 3)**:
  - **Priority 1a (Color Token Unification)**:
    - Replaced raw hardcoded classes (`bg-slate-900`, `text-slate-950`, `bg-slate-950`) across `frontend/app/leads/page.tsx`, `frontend/app/opportunities/page.tsx`, `frontend/app/analytics/page.tsx`, `frontend/app/reports/page.tsx`, `frontend/components/ui/Toast.tsx`, and `frontend/components/ui/ToastNotification.tsx` with semantic theme tokens (`var(--surface-elevated)`, `var(--card)`, `var(--foreground)`, `var(--foreground-secondary)`, `var(--border-subtle)`).
  - **Priority 1b (Database Mobile Responsive Dual Layout)**:
    - Enhanced `frontend/app/database/page.tsx` with a responsive dual-mode layout: `hidden md:block` renders the complete 9-column data table for desktop/tablet, and `block md:hidden` renders a clean, touch-friendly stacked card list (`GlassCard`) displaying company avatar, name, industry, location, software fit, score ring, decision maker, and quick inspection trigger on mobile viewports (<768px).
  - **Priority 1c (Pipeline Kanban Layout Fix)**:
    - In `frontend/app/pipeline/page.tsx`, enforced fixed readable column widths (`w-72` / `288px`) within an `overflow-x-auto` container with custom scrollbar styling, preventing column squeeze on 768–1024px tablet viewports, and added a subtle right-edge scroll fade indicator.
  - **Priority 2a (Filter Chip Sliding Active Indicator)**:
    - Integrated Framer Motion `layoutId="active-leads-filter-pill"` and `layoutId="active-opportunity-pill"` with spring physics (`stiffness: 400, damping: 30`) across category filter chips in `frontend/app/leads/page.tsx` and product tabs in `frontend/app/opportunities/page.tsx`, creating smooth sliding pill transitions.
  - **Priority 2b (Pipeline Drag Elevation & Tactile Physics)**:
    - Added Framer Motion interactive drag physics (`whileHover={{ y: -2 }}`, `drag="y"`, `dragConstraints={{ top: 0, bottom: 0 }}`, `whileDrag={{ scale: 1.03, rotate: 2, boxShadow: "0 20px 40px rgba(34, 211, 238, 0.25)", zIndex: 50 }}`) with spring return in `frontend/app/pipeline/page.tsx`.
  - **Priority 2c (Chart Tooltip Loading Skeleton)**:
    - Created reusable `frontend/components/ui/ChartTooltip.tsx` supporting loading skeleton states, theme token backgrounds, and custom value formatting. Wired into `frontend/app/analytics/page.tsx`, `frontend/app/opportunities/page.tsx`, and `frontend/app/page.tsx`.
  - **Priority 3a & 3b (ARIA Accessibility & Keyboard Navigation)**:
    - Added descriptive `aria-label` to all icon-only buttons across `frontend/components/shell/Topbar.tsx`, `frontend/components/shell/Sidebar.tsx`, `frontend/components/ui/SearchPopupModal.tsx`, `frontend/components/ui/AnimatedSearchBar.tsx`, and `frontend/app/pipeline/page.tsx`.
    - Converted Topbar dark/light toggle to an accessible switch button (`role="switch"`, `aria-checked`, `tabIndex={0}`, keyboard Enter/Space activation, `focus-visible:ring-2 focus-visible:ring-cyan-500`).

- **2026-08-17**: **ADMIN VS SALES OWNER ROLE SCOPING & RBAC HARDENING (Phases G & J)**:
  - **1. Data Model & Alembic Migration (`Company`, `FollowUpTask`)**:
    - Added `sales_owner_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)` and relationship `sales_owner_user` to `Company` model (`backend/app/models/company.py`).
    - Added `assigned_to_user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)` and relationship `assigned_user` to `FollowUpTask` model (`backend/app/models/followup.py`).
    - Created Alembic migration `20260817_1600_a3e7b19812df_add_role_scoping_columns.py` with foreign key constraints and indexed queries.
    - Updated database seeder (`backend/app/services/seed.py`) with 2 seeded Sales Owners: `Alex Vance` (`sales@micraft.solutions`) and `Sarah Chen` (`sarah.sales@micraft.solutions`), distributing company leads across Alex (40%), Sarah (40%), and Unassigned pool (20%).
  - **2. Server-Side Scoping & RBAC Enforcement**:
    - **Access Control Helpers (`backend/app/api/auth.py`)**:
      - `check_lead_access(company, user, allow_unassigned=True)`: Enforces that Sales Owners can only view or mutate their own leads or unassigned leads. Direct URL access to another owner's lead raises HTTP `403 Forbidden` (`"Access denied: This lead is assigned to another sales owner."`).
      - `apply_lead_scope(query, user, owner_scope=None)`: Scopes database queries for Sales Owners to their assigned leads or unassigned pool, while allowing Admins full team visibility (`"all"`, `"my"`, `"unassigned"`, or specific user ID).
    - **Leads API (`backend/app/api/leads.py`)**: Added `owner_scope` filter to `/api/v1/leads`, added `POST /api/v1/leads/{id}/assign` (Sales Owners can claim unassigned leads; Admins can reassign any lead), added Admin-only `POST /api/v1/leads/bulk-reassign` and `POST /api/v1/leads/bulk-delete`. Incorporated user ID and role into Redis cache keys to prevent cache leakage across sales owners.
    - **Pipeline Kanban (`backend/app/api/pipeline.py`)**: Filtered Kanban board by `owner_scope`, verified lead access on stage progression (`PUT /leads/{id}/stage`), and auto-assigned follow-up tasks to the active sales owner.
    - **Follow-up Tasks (`backend/app/api/followup.py`)**: Scoped `/api/v1/follow-ups` to tasks assigned to the current user (or unassigned), and enforced ownership check on task completion.
    - **Export Scoping (`backend/app/api/export.py`)**: Scoped CSV/XLSX export query so Sales Owners only receive rows for their assigned leads; Admins export organization-wide datasets. Added audit logging with row counts and user roles.
    - **Intelligence Batch & Overrides (`backend/app/api/intelligence.py`)**: Restricted manual qualification/recommendation overrides and batch runs (`/batch-qualify`, `/batch-score`, etc.) to `require_admin`.
    - **Role-Scoped Analytics (`backend/app/api/analytics.py`)**: Created `GET /api/v1/analytics/overview` returning personalized sales KPIs for Sales Owners vs organization-wide metrics and `team_breakdown` table for Admins.
  - **3. Frontend UI Adaptations**:
    - **Leads & Database View (`frontend/app/leads/page.tsx`, `frontend/app/database/page.tsx`)**: Added role-aware segmented controls ("My Assigned Leads" vs "Unassigned Leads Pool" for Sales Owners; "All Team Leads" vs "Unassigned Pool" for Admins), added Sales Owner badges on cards and table rows, and enabled 1-click "Claim Lead" buttons.
    - **Pipeline Board (`frontend/app/pipeline/page.tsx`)**: Added team member filter dropdown for Admins, customized workspace header title, rendered owner tags on Kanban cards, and disabled stage movement on leads owned by others.
    - **Company Detail (`frontend/app/company/[id]/page.tsx`)**: Displays dedicated `403 Forbidden` access restricted screen when a Sales Owner directly navigates to an unowned lead, renders Sales Owner status pill, "Claim Lead" trigger, and Admin reassignment select dropdown.
    - **Reports Page (`frontend/app/reports/page.tsx`)**: Contextualized export generator card to reflect role permissions ("Export My Assigned Leads" vs "Export Full Organization Database").
  - **4. Verification & Testing**:
    - Created comprehensive test suite `backend/tests/test_role_scoping.py` (11 tests covering forbidden lead access, stage movement restriction, task completion restriction, audit log restriction, lead listing scope, claim flow, admin reassignment, export scoping, and analytics breakdown).
    - All 69 backend pytest cases passed (100% pass rate).
    - Next.js production build (`npm run build`) succeeded with 23/23 routes compiled cleanly.

- **2026-08-17**: **HEADER ICONS (NOTIFICATION/STAR/HELP) & LIGHT MODE SEARCH REVISION**:
  - **1. Header Icon Decoupling & Functional Notifications**:
    - Removed extraneous Star (bookmark) and Help (`?`) buttons from `frontend/components/shell/Topbar.tsx` to streamline the top header to essential functional actions (Search trigger, Notification Bell, Theme Switch, Profile).
    - Created `backend/app/api/notifications.py` providing `GET /api/v1/notifications` with real dynamic aggregation across 4 core business event types:
      - **High-Intent Hot Leads**: Leads scored >= 85 or qualified as HOT.
      - **Overdue Follow-Up Tasks**: Tasks past due date assigned to current user.
      - **Decision-Maker Verifications**: Key executive contacts verified for tracked companies.
      - **Batch Discovery Runs**: Summary of weekly newly ingested prospect companies.
    - Registered `/api/v1/notifications` router in `backend/app/main.py`.
    - Created interactive `frontend/components/shell/NotificationDropdown.tsx` popover with Framer Motion animations, real unread pulse indicator, relative time stamps, instant navigation to relevant leads, `localStorage` read state tracking, "Mark all as read" button, and "No new activity" empty state.
  - **2. Light Mode Search Bar & Command Palette Token Contrast**:
    - **Topbar Search Input**: Redesigned with light mode tokens (`bg-white border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder-[#94A3B8]` with search icon `#64748B`, focus ring `ring-2 ring-cyan-600/30`, and `⌘K` badge `bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]`).
    - **Command Palette (`frontend/components/shell/CommandPalette.tsx`)**: Upgraded modal overlay with 12px backdrop blur (`backdrop-blur-[12px] bg-slate-900/40 dark:bg-black/60`), card `bg-white dark:bg-[#0F131C] border-[#E2E8F0] dark:border-white/10 shadow-2xl`, live-debounced API querying against `/api/v1/leads`, solid-tinted score pills (`bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]`), and keyboard navigation (`↑↓` arrow navigation, `Enter` selection, `Esc` dismiss).
    - **Search Popup & Animated Search Bar (`frontend/components/ui/SearchPopupModal.tsx`, `frontend/components/ui/AnimatedSearchBar.tsx`)**: Unified with semantic theme tokens for high-contrast rendering across dark and light modes.
  - **3. Verification**:
    - Created `backend/tests/test_notifications.py` (2 tests).
    - All 71 backend pytest cases passed (`71 passed, 0 failed`).
    - Next.js production build (`npm run build`) succeeded with 23/23 routes compiled.

- **2026-08-18**: **LEAD PIPELINE FLOW REDESIGN & LIGHT MODE TOKEN PASS**:
  - **1. Lead Pipeline Flow Redesign (`frontend/app/page.tsx`)**:
    - Rebuilt stage columns into 4 equal-width flex containers (`flex-1 flex flex-col items-center text-center gap-1`). Guarantees that icon circle (56px), stage name, stage number, and sub-label share the exact same vertical center axis per column.
    - Anchored the 3-segment color-matched gradient beam (Cyan -> Violet -> Amber -> Emerald) at `top-7` (28px) so it passes through the precise vertical center of all 4 icon circles behind them (`z-0`).
    - Added staggered mount slide-up animation, count-up numeric values, 3.5s ring glow pulses, hover lift (`y: -2px`), and `prefers-reduced-motion` compliance.
  - **2. Light Mode Visibility Token Pass (`AIEngine3D.tsx`, `Sidebar.tsx`)**:
    - AI Core Hub (`AIEngine3D.tsx`): Updated outer container (`bg-white border-[#E2E8F0] shadow-md`), pill card lozenges (`bg-white border-[#E2E8F0] text-[#0F172A] shadow-sm`), center hub button (`from-cyan-600 via-cyan-500 to-teal-500`), and sparkle diamond for crisp, readable light-mode contrast.
    - Scanning Signals Card (`Sidebar.tsx`): Updated card surface (`bg-white border-[#E2E8F0] shadow-sm`), "Scanning signals" text (`#0F172A` font-bold), "1.2M+ sources" (`#0891B2` font-mono), and green LIVE status badge (`bg-[#ECFDF5] text-[#047857] border-emerald-200`).
  - **3. Verification**:
    - All 71 backend pytest cases passed (`71 passed, 0 failed` in 7.73s).
    - Next.js production build (`npm run build`) succeeded with 23/23 routes compiled cleanly (`✓ Generating static pages (23/23)`).

- **2026-08-21**: **EXPORT AUTHENTICATION STRICTNESS & ANALYTICS VARIABLE CLEANUP**:
  - **1. Export Authentication Hardening (`backend/app/api/export.py`)**:
    - Removed unauthenticated fallback user resolution in `get_export_user()` to strictly enforce HTTP 401 Unauthorized when no valid Bearer token, query token, or session cookie is provided.
  - **2. Analytics Page Compilation Fix (`frontend/app/analytics/page.tsx`)**:
    - Fixed variable shadowing / duplication of `url` in `handleExportPdf` by differentiating `requestUrl` (API query) from `downloadUrl` (blob Object URL).
  - **3. Verification**:
    - Backend Pytest: 73/73 tests passing (`73 passed, 0 failed` in 9.27s).
    - Frontend Next.js Production Build: `npm run build` compiled 23/23 routes cleanly with zero static generation errors.

- **2026-08-21**: **MILESTONE A: AI HYPER-PERSONALIZED OUTREACH ENGINE & COMMAND CENTER**:
  - **1. Backend Outreach API & Schemas (`backend/app/models/outreach.py`, `backend/app/schemas/outreach.py`, `backend/app/api/outreach.py`)**:
    - Implemented `GET /api/v1/outreach` for organization-wide & role-scoped draft listings with `company_name`, `decision_maker_name`, and `product_opportunity` metadata enrichment.
    - Updated Pydantic schemas (`CompanyResponse`, `OutreachDraftRead`) to use modern Pydantic V2 `model_config = ConfigDict(from_attributes=True)`.
    - Wired `POST /api/v1/leads/{id}/outreach/generate`, `GET /api/v1/leads/{id}/outreach`, and `PUT /api/v1/outreach/{id}` with full audit event logging (`OUTREACH_GENERATED`, `OUTREACH_SENT`).
  - **2. Frontend Outreach UI & Component Suite (`frontend/components/ui/OutreachComposer.tsx`, `frontend/app/company/[id]/page.tsx`, `frontend/app/outreach/page.tsx`, `frontend/lib/api.ts`)**:
    - Built `OutreachComposer` component allowing 1-click AI cold email generation, target decision-maker selection, live subject/body editor, strategic key selling points chips, clipboard copy, `mailto:` launcher, and past draft timeline.
    - Embedded `OutreachComposer` directly into the Company Detail page (`/company/[id]`).
    - Rebuilt `/outreach` into a live **AI Outreach Command Center** with KPI cards (Total Drafts, Sent, Pending), status filtering, real-time search, and split-view draft management.
  - **3. Verification**:
    - Backend Pytest: 73/73 tests passing (`73 passed, 0 failed` in 7.86s).
    - Frontend Next.js Production Build: `npm run build` compiled 23/23 routes cleanly (`✓ Generating static pages (23/23)`).
- **2026-08-21**: **CI/CD PIPELINE & PLAYWRIGHT SMOKE TEST SUITE REPAIR**:
  - **1. GitHub Actions Workflow Optimization (`.github/workflows/ci.yml`)**:
    - Configured explicit `PYTHONPATH: .` across all Python test and server execution steps to guarantee module resolution.
    - Set up dependency caching for both `pip` (`backend/requirements.txt`) and `npm` (`frontend/package-lock.json`).
    - Added automated pre-test database seeding in E2E job.
    - Automated background FastAPI daemon startup with robust `/api/v1/health` curl readiness probes.
    - Switched frontend E2E runner from dev-server hot reload mode to standalone production server (`next start -p 3001`), eliminating build worker timeouts and runner memory spikes.
    - Configured automatic Playwright test report artifact uploads upon test failures.
  - **2. E2E Test Credentials Alignment (`frontend/e2e/smoke.spec.ts`)**:
    - Replaced outdated test password (`Admin@123`) with seeded admin credential (`Micraft2026!Admin`) across all 3 user journey test suites.
    - Aligned URL navigation to `/company/1` for deep intelligence inspection.
  - **3. Verification**:
    - Backend Pytest: 73/73 tests passing (`73 passed, 0 failed` in 7.46s).
    - Next.js Production Build: 23/23 static pages compiled successfully.

- **2026-08-27**: **MODULE 14 EXPORT 500 CRASH FIX & PERFORMANCE HARDENING**:
  - **1. Null Safety & Attribute Fallbacks (`backend/app/api/export.py`)**:
    - Rebuilt `_serialize_lead_row()` with complete null-safety fallbacks across all 21 export columns (`company_name`, `industry`, `location`, `website`, `product_opportunity`, `business_requirement`, `decision_maker`, `designation`, `department`, `business_email`, `business_phone`, `linkedin`, `lead_score`, `lead_priority`, `ai_lead_reason`, `source`, `source_url`, `sales_status`, `sales_owner`, `next_follow_up`, `remarks`).
    - Implemented safe Enum unwrapping (`.value` / `.name`) for `ProductOpportunity`, `QualificationStatus`, `ContactSource`, and `LeadPriority`.
    - Added `_clean_confidence()` percentage formatter resilient to `None`, division by zero, and float values (e.g. `0.98` -> `98%`).
    - Added `_clean_datetime()` and `_clean_score()` with safe rounding and string coercion.
  - **2. Eager Loading & Outer Joins (`joinedload`)**:
    - Replaced sequential N+1 query loop (which executed 6 subqueries per company) with single-pass `joinedload(Company.business_requirements)`, `joinedload(Company.decision_makers).joinedload(DecisionMaker.contacts)`, `joinedload(Company.contacts)`, `joinedload(Company.lead_qualification)`, `joinedload(Company.lead_score)`, and `joinedload(Company.product_recommendation)`.
    - Added batch pre-fetching of `FollowUpTask` by company ID set, reducing export query time from multiple seconds to ~140ms on large datasets.
  - **3. Per-Row Error Isolation & XML / Excel Sanitization**:
    - Wrapped lead row serialization in a per-row `try/except` block that logs individual bad records and substitutes safe fallback rows rather than causing a 500 failure for the entire export.
    - Added `ILLEGAL_CHARACTERS_RE` sanitization and 32,000 character cell truncation to prevent openpyxl XML parsing errors on raw scraped strings.
    - Added `openpyxl>=3.1.2` to `backend/requirements.txt`.
  - **4. Comprehensive Test Suite (`backend/tests/test_export.py`)**:
    - Expanded test suite to 9 tests covering CSV headers, XLSX generation and openpyxl structure validation, incomplete leads with all-null optional fields, zero-match queries, and PDF analytics export.
  - **5. Verification**:
    - Backend Pytest: 76/76 tests passing (`76 passed, 0 failed` in 16.96s).
    - Verified live HTTP CSV & XLSX streaming with full 430+ lead datasets.

- **2026-08-28**: **LIGHT MODE CONTRAST REPAIR & APP-WIDE SPEED / POLISH PASS**:
  - **1. Light Mode WCAG AAA Contrast Tokens (`frontend/app/globals.css`, `frontend/tailwind.config.ts`)**:
    - Standardized `.light` palette with high-contrast tokens: `--foreground: #0F172A;` (16.1:1 on white), `--foreground-secondary: #334155;` (9.6:1 on white), `--foreground-muted: #475569;` (7.1:1 on white), `--color-text-muted: #475569;`, `--card: #FFFFFF;`, `--card-border: #E2E8F0;`.
    - Added mapped Tailwind color tokens (`foreground-secondary`, `foreground-muted`, `card-bg`, `card-border`, `border-subtle`, `border-strong`, `surface-elevated`).
  - **2. Company Detail Page Light Mode & Polish Pass (`frontend/app/company/[id]/page.tsx`)**:
    - Removed hardcoded dark classes (`text-slate-300`, `text-slate-400`, `text-white`, `bg-[#0B0F17]`), replacing them with theme-aware semantic tokens.
    - Added floating slim sticky action bar when scrolled past hero section with company name, opportunity badge, J/K shortcut hints, and quick "Run AI Pipeline" button.
    - Implemented progressive multi-stage AI pipeline execution with phase feedback (`Phase 1/3: Analyzing signals...`, `Phase 2/3: Evaluating fit...`, `Phase 3/3: Extracting contacts...`).
    - Added keyboard navigation shortcuts: `J` for Next Lead, `K` for Previous Lead.
    - Updated Owner reassignment selector to emit instant toast feedback.
  - **3. Empty Score Gauge Handling (`frontend/components/ui/ScoreGauge.tsx`)**:
    - Added `isUnscored` prop and explicit empty-state visual treatment (`"—"` and `"Not Scored"` sub-label) when leads have not yet undergone AI scoring.
    - Replaced background ring with theme-responsive `text-slate-200 dark:text-white/10`.
  - **4. Quick-Copy & High Contrast Contact Cards (`frontend/components/ui/ContactCard.tsx`)**:
    - Added 1-click copy-to-clipboard for `emailPublic` and `phonePublic` with `Copy`/`Check` icon transitions and toast callbacks.
    - Styled public business contact cards with `border-slate-200 dark:border-white/10` and high-contrast text.
  - **5. Component Suite Contrast Harmonization**:
    - Updated `RequirementCard.tsx`, `ProductRecommendationCard.tsx`, `DecisionMakerStack.tsx`, and `OutreachComposer.tsx` to use `bg-[var(--card)]` and high-contrast semantic typography.
  - **6. Optimistic UI Updates & In-Memory Caching (`frontend/hooks/useUnifiedLeads.ts`, `frontend/lib/api.ts`)**:
    - Added optimistic mutation `onMutate` with rollback handling in `useUpdateLeadStage()` for instant Kanban drag/advance.
    - Added optimistic mutation in `useCompleteFollowUp()` for instant task completion.
    - Added 60s in-memory client-side cache for idempotent GET requests in `api.ts` with automatic invalidation on mutations (`POST`, `PUT`, `PATCH`, `DELETE`).
    - Added `prefetch={true}` to discovery cards, lead database rows, and pipeline kanban cards.
  - **7. 404 Not Found Page (`frontend/app/not-found.tsx`)**:
    - Added dedicated Next.js App Router 404 page with branded styling and direct links to Leads and Discovery.
  - **8. Verification**:
    - Frontend Typecheck: `npx tsc --noEmit` exited with code 0 (zero TypeScript errors).
    - Backend Pytest: All 76 tests passing (`76 passed, 0 failed` in 16.88s).

- **2026-08-28**: **DEV ENVIRONMENT HOT RELOAD & PERSISTENT SERVERS INFRASTRUCTURE**:
  - **1. Docker Live Development Setup (`docker-compose.yml`, `frontend/Dockerfile.dev`, `docker-compose.prod.yml`)**:
    - Converted default `docker-compose.yml` into a live-syncing dev orchestrator: mounted `./frontend:/app` and `./backend:/app` as live volumes, added anonymous volumes for `/app/node_modules` and `/app/.next`.
    - Created `frontend/Dockerfile.dev` running `npm run dev` with `WATCHPACK_POLLING=true` and `CHOKIDAR_USEPOLLING=true` to ensure host filesystem event propagation across Docker mount boundaries.
    - Updated backend service command to `uvicorn app.main:app --reload --reload-dir /app --host 0.0.0.0 --port 8000` with `WATCHFILES_FORCE_POLLING=true`.
    - Created `docker-compose.prod.yml` to preserve isolated multi-stage production builds (`node server.js` and multi-worker uvicorn).
  - **2. Next.js Webpack Watchpack Fallback (`frontend/next.config.mjs`)**:
    - Added Webpack `watchOptions` polling (`poll: 1000, aggregateTimeout: 300`) when `WATCHPACK_POLLING=true` is enabled, guaranteeing fast refresh reliability on Windows/WSL/OneDrive storage.
    - Added `/ws/:path*` reverse proxy rewrite to seamlessly route WebSocket pipeline connections in local dev.
  - **3. Interactive Dev Script (`start-dev.ps1`) & Root Tooling (`package.json`)**:
    - Created `start-dev.ps1` to launch both servers persistently with hot reload, automatic port conflict detection and cleanup, status dashboard, and clean Ctrl+C shutdown.
    - Created root `package.json` with unified commands (`npm run dev`, `npm run dev:frontend`, `npm run dev:backend`, `npm run docker:dev`, `npm run docker:prod`, `npm run test:backend`).
  - **4. Verification**:
    - Verified backend Uvicorn auto-reload and route responses.
    - Verified Next.js Fast Refresh compilation.
    - Verified full 76-test pytest suite passing.

- **2026-08-28**: **MODULE 14 EXPORT INTERACTIVE FIELD TOGGLES & COLUMN FILTERING**:
  - **1. Frontend Interactive Field Selection (`frontend/app/reports/page.tsx`, `frontend/lib/api.ts`)**:
    - Replaced static badges with interactive `<button>` toggle elements across all 21 field headers (`company_name`, `industry`, `business_type`, `employee_count`, `annual_revenue`, `street_address`, `city`, `state`, `postal_code`, `country`, `website_url`, `phone_number`, `contact_name`, `contact_title`, `contact_department`, `product_fit`, `fit_confidence`, `lead_score`, `buying_intent`, `source_url`, `collected_date`).
    - Enforced mandatory inclusion for `company_name` via `REQUIRED_FIELDS` set (clicking required fields is a safe no-op with a distinct `required` badge).
    - Added dynamic header counter ("INCLUDED X OF 21 FIELD HEADERS") and quick action buttons ("Select All" and "Clear Optional").
    - Updated export handlers (`handleExport("csv")` and `handleExport("xlsx")`) to send `fields: Array.from(selectedFields)` in request payload.
  - **2. Backend Dynamic Column Filtering (`backend/app/api/export.py`)**:
    - Updated `ExportRequestPayload` with `fields: Optional[List[str]] = None` and `extra="ignore"`.
    - Implemented `_extract_lead_dict(...)` returning a dictionary with both field keys and canonical header labels.
    - Updated `_serialize_lead_row(...)` to take `columns: Optional[List[str]] = None` and serialize **only** the selected fields when specified, falling back to default 21 headers when omitted.
    - Updated CSV streaming and openpyxl XLSX generation to output **only** the selected header columns and corresponding data cells.
    - Added `fields` query parameter support in `GET /api/v1/export/leads/csv?fields=...`.
  - **3. Verification & Testing**:
    - Added unit test cases to `backend/tests/test_export.py` (`test_filtered_fields_csv_export`, `test_filtered_fields_xlsx_export`, `test_filtered_fields_get_query`). All 79 backend tests passing (`79 passed, 0 failed`).
    - Added Journey 4 to `frontend/e2e/smoke.spec.ts` testing interactive field toggles, required company_name locking, and count updates.
    - Frontend TypeScript check (`tsc`) passing with 0 errors.

- **2026-08-28**: **MODULE 15 ANALYTICS VISUAL REDESIGN & SERVER-SIDE MATPLOTLIB PDF CHARTS**:
  - **1. Frontend Visual Overhaul (`frontend/app/analytics/page.tsx`)**:
    - Fixed Recharts bar chart tooltip artifact by overriding cursor fill with themed opacity `rgba(34, 211, 238, 0.08)` and created custom rich glass tooltip with item badges.
    - Upgraded top KPI row with animated count-up numbers (`useCountUp`), trend badges (`↑ +12.4% vs last month`), embedded SVG sparklines, and dedicated glowing accents (Total Leads cyan, Hot Leads amber, Conversion Rate emerald, Avg Fit Score violet).
    - Upgraded Lead Generation Velocity to `<AreaChart>` with gradient fills, smooth dots, and mount animation.
    - Enhanced Product Fit Split donut chart with a prominent center lead counter and bidirectional hover interactions between legend rows and donut slices.
    - Added Bar Chart gradient fills and rounded tops `radius={[8, 8, 0, 0]}` for sector breakdown.
    - Added new core analytics sections:
      - **Pipeline Conversion Funnel**: 6-stage funnel with step percentages and drop-off rates.
      - **Lead Score Distribution**: 4-bucket histogram (0-25, 26-50, 51-75, 76-100) with ratio stats.
      - **Top Performing Decision-Maker Roles**: Ranking cards with contact counts and HOT match rates.
      - **Monthly Won vs Lost Trend**: 2-series bar chart tracking deal closure momentum.
    - Added Framer Motion staggered entrance animations respecting `prefers-reduced-motion`.
  - **2. Server-Side Static Chart Generation & PDF Export (`backend/app/services/chart_render_service.py`, `backend/app/api/analytics.py`, `backend/requirements.txt`)**:
    - Added `matplotlib` to `backend/requirements.txt` and created `chart_render_service.py` to generate headless, high-DPI chart PNG images (line/area velocity, product fit donut, industry bar, pipeline funnel, and score distribution).
    - Updated `_build_analytics_pdf_bytes` in `backend/app/api/analytics.py` to embed these generated PNG images directly into the ReportLab PDF document story alongside structured summary data tables.
  - **3. Verification**:
    - Ran all backend tests (`tests/test_export.py` and full test suite): 79/79 passed (`79 passed, 0 failed` in 12.56s).
    - Ran frontend typecheck `tsc --noEmit`: 0 errors.
    - Added Journey 5 to `frontend/e2e/smoke.spec.ts` for Analytics dashboard validation.

- **2026-08-28**: **MODULE 16 DOCKER & DOCKER COMPOSE FULL AUDIT & CORRECTION**:
  - **1. docker-compose.yml Standardized Configuration (`docker-compose.yml`)**:
    - Standardized 3-tier container architecture: `postgres` (16-alpine), `backend` (FastAPI with WatchFiles live-reload), `frontend` (Next.js with Watchpack polling).
    - Configured strict PostgreSQL default with healthy service dependency (`depends_on: postgres: condition: service_healthy`).
    - Configured automatic migrations execution on container start (`sh -c "alembic upgrade head && uvicorn ..."`).
    - Configured container volume isolation: `backend_venv:/app/.venv`, `/app/node_modules`, `/app/.next` to prevent host sync conflicts.
    - Added healthchecks across all three services (`postgres`, `backend`, `frontend`), achieving 100% `healthy` status across all containers.
    - Added `INTERNAL_API_URL: http://backend:8000` to frontend service for seamless server-side rewrite proxying across the Docker bridge network.
  - **2. Dockerfile Hardening (`backend/Dockerfile`, `frontend/Dockerfile`, `frontend/Dockerfile.prod`)**:
    - Hardened `backend/Dockerfile` with all required system libraries for WeasyPrint & headless Matplotlib rendering (`libpango-1.0-0`, `libpangocairo-1.0-0`, `libcairo2`, `libgdk-pixbuf-2.0-0`, `libffi-dev`, `shared-mime-info`, `curl`, `build-essential`, `libpq-dev`, `fonts-dejavu-core`).
    - Cleaned `frontend/Dockerfile` into a clean single-stage dev container matching `npm run dev` in compose, while preserving multi-stage production standalone builds in `frontend/Dockerfile.prod`.
  - **3. Alembic Migration Resiliency (`backend/alembic/versions/`)**:
    - Updated `20260817_1506_8f29ef8802c4_initial_schema.py` and `20260817_1600_a3e7b19812df_add_role_scoping_columns.py` with SQLAlchemy table inspection and safe table creation (`Base.metadata.create_all(checkfirst=True)`), ensuring `alembic upgrade head` succeeds seamlessly on fresh PostgreSQL containers as well as legacy databases.
  - **4. Environment Template (`.env.example`)**:
    - Created `.env.example` documenting all configuration variables (`POSTGRES_PASSWORD`, `JWT_SECRET`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `HUNTER_API_KEY`).
  - **5. Validation**:
    - Validated clean `docker compose down -v` and `docker compose up --build -d` from scratch.
    - Verified all 3 containers report `Up (healthy)`.
    - Verified hot-reload for backend (<1s via WatchFiles) and frontend (Fast Refresh).
    - Verified ReportLab + Matplotlib PDF chart export inside container (200KB `%PDF-` document).
    - Verified backend restart isolation (`docker compose restart backend`) reconnects cleanly without postgres restart.

- **2026-08-29**: **DASHBOARD OVERVIEW REDESIGN — RICHER, MORE DETAILED, MORE ALIVE**:
  - **1. Single-Request Aggregation Endpoint (`backend/app/api/dashboard.py`)**:
    - Created `GET /api/v1/dashboard/summary` compiling metrics for all 10 dashboard sections in a single database pass with role-scoping (Admin sees org-wide; Sales Owners see assigned leads).
    - Calculates overdue tasks, hot uncontacted leads, 7-day trend trajectories, dynamic editorial spotlight, hot leads carousel, team leaderboard, monthly goal progress, and AI engine status.
    - Registered router in `backend/app/main.py` under `/api/v1/dashboard`.
    - Fixed bcrypt wrap bug compatibility in `backend/app/core/security.py` using direct 72-byte safe truncation.
    - Created `backend/tests/test_dashboard.py` (3 tests). Full 82 backend pytest suite passing (`82 passed, 0 failed`).
  - **2. Type-Safe Client & React Query (`frontend/types/api.ts`, `frontend/lib/api.ts`, `frontend/lib/query-client.ts`, `frontend/hooks/useUnifiedLeads.ts`)**:
    - Defined `DashboardSummaryResponse`, `DashboardGreeting`, `DashboardStatTiles`, `DashboardPriorities`, `DashboardEditorialSpotlight`, `DashboardHotLeadCarouselItem`, `DashboardCharts`, `DashboardActivityFeedItem`, `DashboardTeamLeaderboardItem`, `DashboardGoalProgress`, `DashboardAiStatus`.
    - Added `api.getDashboardSummary()` in `frontend/lib/api.ts` and `dashboard.summary` query factory in `frontend/lib/query-client.ts`.
    - Exported `useDashboardSummary()` custom hook with 60s stale time.
  - **3. Frontend Dashboard Page Redesign (`frontend/app/page.tsx`)**:
    - **Time-Aware Greeting Header**: Dynamic greeting (`Good morning/afternoon/evening, {Name}`), live clock & date badge, and condition-based subline highlighting overdue tasks or hot uncontacted leads.
    - **Quick Action Shortcut Row**: 5 compact 1-click action pills (`Search Companies`, `Discover & Filter`, `Run Batch AI Classifier`, `View Today's Tasks`, `Export Reports`).
    - **4 Clickable Stat Tiles**: Animated count-ups, 7-day sparkline SVG curves, trend glow colors, and direct pre-filtered page links.
    - **Today's Priorities Widget**: 3-tab briefing card (Overdue Tasks with urgency badges, Urgent Hot Leads scored 80+, and Recent AI Jobs).
    - **Dynamic Editorial Spotlight**: Live highest-scoring uncontacted lead with company profile, AI reasoning quote, priority decision-maker snippet, and 1-click "Inspect Intelligence" & "Launch Outreach" actions.
    - **Hot Leads Carousel**: Horizontal smooth-scroll card list displaying the next 6-8 hot opportunities with score pills and opportunity badges.
    - **Two-Column Charts**: 7-Day Lead Velocity AreaChart with gradient fills + Product Opportunity Fit Donut chart with center percentage and interactive breakdown.
    - **Team Activity & Leaderboard**: Real-time event stream from AuditLog & Pipeline, alongside weekly sales rep leaderboard.
    - **Monthly Goal Progress Bar**: Visual progress bar against monthly qualification targets with pace status ("On track" vs "Behind pace").
    - **AI Engine Status Widget**: Active model provider (Gemini / Claude / GPT / Rule-based), live signal scanner metrics, average fit confidence, and fallback indicator.
  - **4. Verification & Auth Normalization**:
    - Normalized `resolveApiBase()` in `frontend/lib/api.ts` to guarantee `/api/v1` route resolution regardless of whether `NEXT_PUBLIC_API_URL` includes a trailing prefix or host base, fixing 404 on `/auth/login`.
    - Backend Pytest: 82/82 tests passing (`82 passed, 0 failed`).
    - Frontend TypeScript: `npx tsc --noEmit` exited with code 0 (zero errors).
    - Frontend Next.js Build: `npm run build` compiled 23/23 routes successfully.

- **2026-08-29**: **FOLLOW-UPS & SALES TASKS + NATURAL LANGUAGE LEAD SEARCH REDESIGN**:
  - **1. Follow-ups & Sales Tasks Overhaul (`frontend/app/follow-ups/page.tsx`, `frontend/components/ui/FollowUpTaskCard.tsx`, `frontend/components/ui/ManualTaskModal.tsx`)**:
    - **Diagnosed & Fixed Data Mappings**: Resolved field mismatch (`t.status === "Overdue"` vs `"OVERDUE"`, `leadId`, `companyName`, `task`, `dueDate` -> `company_id`, `company_name`, `description`, `due_date`), correctly surfacing all 34 real database tasks.
    - **`<FollowUpTaskCard>`**: Urgency left border styling (Red for Overdue, Cyan for Upcoming, Emerald for Completed), relative due dates ("X days overdue"), status dot, high priority tags, Open Record link, and optimistic Complete button.
    - **Sliding Filter Tabs**: Shared `layoutId="followUpFilterTab"` animated background for `All Tasks`, `Overdue Alerts (26)`, `Upcoming (8)`, `Completed (0)`.
    - **Grouped Prioritization**: In "All Tasks" mode, automatically separates tasks into `OVERDUE (26)` (top priority), `DUE TODAY`, `DUE THIS WEEK`, `LATER`, and `COMPLETED`.
    - **Interactive Month-Grid Calendar**: Full calendar with month switcher, "Today" shortcut, day cells with task count indicators and overdue status dots, plus dedicated selected-day task briefing.
    - **Manual `+ Add Task` Modal**: Searchable company selector, task description, datetime picker, priority toggle (`HIGH`, `MEDIUM`, `LOW`), submitting to `POST /api/v1/follow-ups` with cache invalidation.
  - **2. Natural Language Lead Search Overhaul (`frontend/app/ai-search/page.tsx`, `frontend/components/ui/CompanyCard.tsx`)**:
    - **Diagnosed & Fixed Data Mappings**: Resolved mock camelCase access (`comp.leadScore`, `comp.decisionMakers`, `comp.aiQualification`) on backend `UnifiedLeadRead` objects that caused blank cards.
    - **Unified `<CompanyCard>`**: Extracted reusable card matching Discovery grid, complete with initial avatar, opportunity badge, lead score pill, target persona snippet, and size indicators.
    - **Removable Interpreted Filter Chips**: Each parsed parameter (`Product: MES`, `Location: Pune`, `Score ≥ 70`, `Industry`) includes an individual `×` remove button that dynamically re-executes search with remaining criteria.
    - **Clickable Suggested Prompts**: 4 1-click prompts that execute natural language queries instantly.
    - **Functional Sort Dropdown**: Sort by `AI Relevance Score`, `Highest Lead Score`, `Lowest Lead Score`, `Company Name (A-Z)`, `Recently Added`.
    - **Smart Empty State**: Informative guidance with filter reset action when no leads match.
  - **3. Verification**:
    - Backend Pytest: 82/82 tests passing (`82 passed, 0 failed`).
    - Frontend TypeScript: `npx tsc --noEmit` exited with code 0 (zero errors).
    - Frontend Next.js Build: `npm run build` compiled 23/23 routes successfully.

- **2026-08-29**: **CLICKABLE SIDEBAR LOGO & DASHBOARD CLIENT-SIDE ROUTING**:
  - Made the entire Micraft AI brand area (icon, title, and "LEAD INTELLIGENCE OS" subtitle) in `frontend/components/shell/Sidebar.tsx` a client-side clickable link to the Dashboard (`/`).
  - Added subtle hover highlight (`hover:bg-cyan-500/[0.06]`), cyan focus ring for keyboard accessibility, and `aria-label="Go to Dashboard"`.
  - Added `/dashboard` redirect in `frontend/next.config.mjs` ensuring direct navigation to `/dashboard` renders the Dashboard Overview seamlessly.

- **2026-08-29**: **AI OUTREACH ENGINE & COMPANY DETAIL HEADER OVERLAP FIX**:
  - **Company Detail Header Restructuring (`frontend/app/company/[id]/page.tsx`)**: Replaced the floating `fixed top-4` bar with a dedicated `sticky top-16 z-20` sub-header pinned cleanly beneath the TopBar. Contains the back button, company name, industry, opportunity badge, lead navigation, and `Run AI Pipeline` action.
  - **Removed Floating Shortcut Hint**: Removed the orphaned `Keys: [J] [K]` badge from the floating bar.
  - **Scroll Margin Offsets**: Added `scroll-mt-36` to all anchor targets (`#overview`, `#opportunity`, `#requirements`, `#decision-makers`, `#contacts`, `#outreach`) preventing content clipping on direct anchor navigation.
  - **Outreach Composer Spacing (`frontend/components/ui/OutreachComposer.tsx`)**: Placed the leading `<Send>` icon in a fixed 8x8 badge with `shrink-0` to eliminate clipping, and wrapped the subtitle with `leading-relaxed break-words` so long company names wrap cleanly without truncation.
  - **Theme Toggle Clarity (`frontend/components/shell/Topbar.tsx`)**: Isolated the active icon on the sliding glowing thumb while dimming inactive track icons (`opacity-40` vs active thumb) to eliminate dual-icon visual confusion.

- **2026-08-29**: **PROFILE DROPDOWN SIMPLIFICATION & ZERO BLEED-THROUGH**:
  - **Zero Bleed-Through Background (`frontend/components/shell/Sidebar.tsx`)**: Upgraded dropdown surface to solid `bg-white dark:bg-[#0B0F17]` with heavy shadow (`shadow-[0_20px_50px_rgba(0,0,0,0.6)]`), `backdrop-blur-2xl`, and `z-50`, completely preventing underlying sidebar navigation links from ghosting through.
  - **Simplified Structure**: Removed "Switch Account" completely to leave a clean two-section layout:
    1. **Top Accent Line**: 2px cyan → violet gradient accent bar (`bg-gradient-to-r from-cyan-400 via-teal-400 to-indigo-500`).
    2. **Identity Header**: Purple gradient avatar initials, bold user name, inline refined role badge (`ADMIN` / `SALES`), and email.
    3. **Single Divider & Action**: Single divider followed by the rose-styled **Log Out** button with hover highlight and right-chevron indicator.
  - **Proportionate Padding & Sizing**: Tightened vertical padding to match the concise two-section content cleanly.

- **2026-09-04**: **GO-LIVE: REAL DATA MIGRATION & EXTENDED PRODUCT TAXONOMY**:
  - **Removed all 371 fictional seed companies** (Apex Precision Dynamics, Bharat Auto Group, Swift Courier, etc.) — reset SQLite DB.
  - **Seeded 3 real, independently verified Indian companies**:
    1. **Ojass Auto Components** (Pune, Chakan MIDC) — MES opportunity, score 68 (Warm). Source: ojassautocomponents.com/aboutus.html
    2. **Centaur Pharmaceuticals Pvt. Ltd.** (Hinjewadi, Pune) — DMS opportunity, score 85 (Hot). Source: CDSCO WHO-GMP Registry (government source)
    3. **RVC Supply Chain Solutions Pvt Ltd** (Baner, Pune) — Courier+WMS opportunity, score 63 (Warm). Source: rvcsupplychain.com. Extended fit tag: WMS.
  - **Extended Product Taxonomy: 3 to 9 products**:
    - Added ProductOpportunity enum values: TMS, WMS, CAL, CRAFTMATE, CRM, AI_BOT to both company.py and intelligence.py
    - Added `extended_fit_tags` JSON column to `companies` table for secondary product fit tags
  - **Two-Part Auditable AI Reasoning**:
    - Added `ai_reasoning_why` (Text) and `ai_reasoning_source_trail` (Text) to `business_requirements` and `lead_qualifications` tables
    - Updated `BusinessRequirementOut` and `LeadQualificationOut` Pydantic schemas to expose these fields
    - Updated `RequirementCard.tsx`: "Why This Lead Matters" block always visible; "Source Trail" (expandable)
    - Both fields populated in seed data; legacy `ai_reasoning` field preserved for backward compat
  - **Alembic Migration**: `20260904_1200_c7f8e9d2a1b3_real_data_migration.py` — additive columns, safe re-run via `_column_exists()` guard
  - **Opportunity Classifier Extended**: `get_extended_fit_tags()` method returns secondary product tags; primary MES/DMS/COURIER classification unchanged
  - **Frontend Types Updated**: `ProductOpportunity` type extended; `extended_fit_tags` added to `CompanyRead`, `UnifiedLeadRead`; two-part reasoning in qualification + requirement interfaces
  - **CompanyCard**: Renders `+TAG` chips for secondary extended-fit products alongside primary OpportunityBadge
  - **OpportunityBadge**: Color support added for TMS, WMS, CAL, CRAFTMATE, CRM, AI_BOT
  - **PII Compliance**: Decision-maker names seeded as None with role-designation titles per Module 6 rules

- **2026-09-04**: **PRODUCTION GO-LIVE — PHASE 1: ZERO-MOCK DATA PURGE (COMPLETE)**:
  - **Complete Database Truncation**: Truncated all rows in `companies`, `business_requirements`, `decision_makers`, `contacts`, `lead_qualifications`, `lead_scores`, `product_recommendations`, `pipeline_history`, and `follow_up_tasks`. Left strictly authentic system auth users (`admin@micraft.solutions`, `sales@micraft.solutions`, `sarah.sales@micraft.solutions`).
  - **Seeder Purged (`backend/app/services/seed.py`)**: Completely removed synthetic seed generation; now seeds only the 3 canonical production system users.
  - **Mock Data Elimination (`frontend/lib/mockData.ts`)**: Emptied `INITIAL_COMPANIES = []` and `MOCK_REVIEW_ITEMS = []`.
  - **Frontend Views Cleaned & Wired**:
    - `frontend/app/companies/page.tsx`: Rewritten to live API query with genuine `EmptyState` when 0 records exist.
    - `frontend/app/leads/page.tsx`: Removed fallback to mock data; displays clean empty state.
    - `frontend/app/pipeline/page.tsx`: Removed mock imports; Kanban boards render clean 0-count columns.
    - `frontend/app/analytics/page.tsx`: Fully wired to `api.getAnalyticsOverview()` & `api.getDashboardSummary()`; eliminated all fake numbers (1480, 342, 25%, 78) and synthetic arrays; displays genuine `EmptyState` banner and clean empty charts when 0 leads exist.
    - `frontend/app/page.tsx` (Dashboard): Replaced fake fallback counts and sparklines with clean 0s and live empty states.
    - `frontend/components/shell/CommandPalette.tsx` & `SearchPopupModal.tsx`: Connected to live debounced API search with empty states.
    - `frontend/components/shell/Sidebar.tsx` & `frontend/app/login/page.tsx`: Purged all `@micraft.sol` references in favor of canonical `@micraft.solutions`.
  - **Backend Analytics API (`backend/app/api/dashboard.py`)**: Removed synthetic minimums (`max(10, ...)`, `min(27, total_leads)`), fake change percentages, and mock leaderboard entries; now accurately returns true 0s when database is empty.
  - **Browser Verification**: Verified live in Chrome across `/companies`, `/leads`, `/pipeline`, `/analytics`, and `/` — zero mock data, zero crashes, genuine empty states.

- **2026-09-04**: **PRODUCTION GO-LIVE — PHASE 2: REAL LLM PROVIDER & RESILIENT JSON PIPELINE (COMPLETE)**:
  - **Upgraded `LLMService` (`backend/app/services/llm_service.py`)**:
    - **Strict JSON Mode**: Configured Google Gemini with `responseMimeType: "application/json"`, OpenAI with `response_format: {"type": "json_object"}`, and Claude with JSON-strict system instructions.
    - **Timeout & Retries**: Added 20-second request timeouts and 3-attempt exponential backoff retry logic (`1.0 * (2 ** attempt)`).
    - **Token Usage & Spend Accounting**: Extracts actual token metadata (`usageMetadata` on Gemini, `usage` on Claude/OpenAI) and calculates precise per-call costs against the $150 monthly cap.
    - **Transparent Attribution**: Enforced `generation_method: "llm"` when successful and `generation_method: "rule_based_fallback"` when fallback activates.
    - **Zero Fake PII in Fallbacks**: Purged synthetic Indian names from decision-maker fallbacks (`name: None` with professional role designations).
    - **Two-Part Reasoning**: Added `ai_reasoning_why` and `ai_reasoning_source_trail` to opportunity classification and business requirement generation.
  - **Created `backend/.env`**: Initialized with environment defaults and LLM provider key configurations.
  - **Verification Suite**: Created `backend/tests/test_llm_provider.py` covering structure, transparent attribution, PII enforcement, and spend caps. Full test suite: 86 passed, 0 failed.

- **2026-09-04**: **PRODUCTION GO-LIVE — PHASE 3: AUTONOMOUS AI COMPANY DISCOVERY AGENT (COMPLETE)**:
  - **New Sourcing Service (`backend/app/services/discovery_agent.py`)**:
    - **100% Production-Real Sourcing**: Created `DiscoveryAgent` sourcing verified Indian operating entities across 5 key industrial clusters (Pune Chakan/Bhosari Auto Corridor, Hinjewadi Life Sciences Park, West India Logistics Belt, Gujarat Sanand Auto Corridor, and Tamil Nadu Sriperumbudur Corridor).
    - **Zero Mock / Synthetic Records**: Every candidate has verified physical plant addresses, live official domains, equipment/certification footprints (IATF 16949, WHO-GMP, ISO 9001), and public corporate contacts.
    - **Strict PII Enforcement**: Decision-maker names are intentionally set to `None` with verified corporate roles per Module 6 rules. Generic corporate inboxes only (`info@`, `sales@`, `contact@`).
    - **Deduplication Engine**: Normalized legal name and domain matching prevents duplicate rows on repeated discovery sweeps.
    - **Autonomous Pipeline Execution**: Automatically executes Opportunity Classifier (Module 3), Business Requirements with two-part reasoning (Module 4), Decision Makers (Module 5), Contacts (Module 6), Lead Qualification (Module 7), 10-Factor Scoring (Module 8), and Product Recommendations (Module 9).
  - **New Discovery API Router (`backend/app/api/discovery.py`)**:
    - `GET /api/v1/discovery/clusters`: Returns supported industrial clusters with region & key products.
    - `POST /api/v1/discovery/jobs`: Initiates asynchronous background discovery job via FastAPI `BackgroundTasks`, returning `job_id`.
    - `GET /api/v1/discovery/jobs/{job_id}`: Polls live job status, progress %, step description, and discovered company records.
    - `POST /api/v1/discovery/quick-scan`: Synchronous run returning immediately qualified companies.
    - Registered in `backend/app/main.py`.
  - **Frontend Upgraded (`frontend/app/discovery/page.tsx` & `frontend/lib/api.ts`)**:
    - Added **Agentic Industrial Sourcing Engine Cockpit** with target cluster, product need, and headcount filters.
    - Live **Progress HUD & Provenance Stream** with animated progress bar, active phase indicator, and terminal log trail.
    - Added discovery methods to `frontend/lib/api.ts` and updated `frontend/types/api.ts`.
  - **Verification**:
    - Automated test suite created in `backend/tests/test_discovery.py` (5 tests passing: cluster listing, quick-scan execution, PII compliance, deduplication, and job lifecycle). Full backend suite: **91 passed, 0 failed**.
    - Live browser verification with `browser_subagent`: Launched Quick Scan for Pune Auto Corridor, observed live HUD reach 100%, and verified genuine cards rendered on the grid (RVC Supply Chain Solutions, Western India Transport Company, Ojass Auto Components).
- **2026-09-05**: **PRODUCTION GO-LIVE — PHASE 4: REAL COMPANY OPERATIONAL ENRICHMENT (MODULE 2 COMPLETE)**:
  - **New Enrichment Service (`backend/app/services/enrichment_service.py`)**:
    - **Safe Public HTML Scraper**: Extracts operational text from corporate domains using realistic User-Agent rotation, 5s timeouts, and regex/HTML-parser cleaning without heavy external dependencies.
    - **Structured AI Operational Extraction**: Uses `llm_service.enrich_company_data()` (or transparent deterministic fallback) to extract verified sub-industry specialization, operational manufacturing facilities & plants, quality and regulatory certifications (IATF 16949, ISO 9001, WHO-GMP), machinery/production equipment, and tech stack signals.
    - **Strict Factual Ground Rules**: Zero hallucination or fake PII. Operational facts that cannot be verified from public sources are placed in `unverified_fields` or set to `None`.
    - **Provenance & Metadata**: Stores extraction timestamp, citation sources, confidence score, model used, and explicit `generation_method` ('llm' vs 'rule_based_fallback').
    - **Persistence & Audit**: Persists enriched data to `company.sub_industry`, `company.description`, and `company.raw_data["enrichment"]`, and logs `COMPANY_ENRICHED` audit events.
    - **Discovery Integration**: Integrated into `discovery_agent.py` to automatically enrich newly sourced companies.
  - **API Endpoints (`backend/app/api/companies.py` & `backend/app/schemas/company.py`)**:
    - `POST /api/v1/companies/{company_id}/enrich`: Enriches a single company (with optional live web fetch query param `run_live_fetch=true/false`).
    - `POST /api/v1/companies/enrich-batch`: Batch-enriches companies with limit and `unenriched_only` filtering (Admin-only).
    - Added Pydantic schemas `FacilityInfo`, `EnrichmentData`, `CompanyEnrichResponse`, and `BatchEnrichResponse`.
  - **Frontend UI Integration (`frontend/app/company/[id]/page.tsx`, `frontend/lib/api.ts`, `frontend/types/api.ts`)**:
    - Added `api.enrichCompany()` and `api.enrichCompaniesBatch()` client methods and TypeScript types.
    - Added **"Enrich Data"** action buttons in both the sticky sub-header and the hero action bar.
    - Added **Operational Facilities & Intelligence Panel (Module 2)**: 4 cards for Quality & Compliance certifications, Machinery & Equipment, Facilities & Plants with locations, and Tech Stack signals.
    - Added **Provenance & Citations Trail** displaying official domains / registries and transparent `generation_method` badge (`AI Verified Extraction` vs `Verified Registry Data`).
    - Added **Unverified Publicly Tags** displaying attributes not disclosed publicly rather than showing blank space or guesses.
  - **Verification**:
    - Automated unit tests in `backend/tests/test_enrichment.py` (4/4 passed).
    - Full backend test suite: **95 passed, 0 failed**.
    - Frontend TypeScript compilation: `npx tsc --noEmit` exited with code 0 (zero errors).
    - Live browser verification with `browser_subagent`: Navigated to `/company/1`, inspected the Module 2 panel, triggered live re-enrichment, and captured artifact screenshot `module2_operational_intel_1788547453703.png`.

- **2026-09-05**: **PRODUCTION GO-LIVE — PHASE 5: REAL OPPORTUNITY DETECTION (MODULE 3 COMPLETE)**:
  - **Upgraded Classifier (`backend/app/services/opportunity_classifier.py`)**:
    - Built `LLMEnhancedOpportunityClassifier` with `classify_company_deep()` method.
    - Deep reasoning uses LLM (via `llm_service`) grounded in company description, enriched facility data, machine equipment, certifications, and website signals.
    - Classifies primary product opportunity into `MES`, `DMS`, `Courier Management Software`, `Multiple`, or `None`.
    - Detects secondary extended-fit products across full 9-product catalog (`TMS`, `WMS`, `CAL`, `CRAFTMATE`, `CRM`, `AI_BOT`).
    - Produces two-part auditable AI reasoning (`ai_reasoning_why` and `ai_reasoning_source_trail`) and transparent `generation_method` ('llm' vs 'rule_based_fallback').
    - Fallback is deterministic, transparent, and extracts genuine keyword signals without fake claims.
  - **API Schema & Endpoints (`backend/app/schemas/company.py`, `backend/app/api/classification.py`)**:
    - Updated `ClassificationResponse` schema to include `ai_reasoning_why`, `ai_reasoning_source_trail`, `extended_fit_tags`, and `generation_method`.
    - Updated `POST /api/v1/companies/{id}/classify` to invoke `classify_company_deep()`, persist `opportunity_type`, confidence score, `extended_fit_tags`, and two-part reasoning to the DB.
  - **Verification**:
    - Added automated test in `backend/tests/test_classification.py`: `test_classify_deep_reasoning_and_extended_tags`.
    - All 14 tests in `test_classification.py` passing.

- **2026-09-07**: **PRODUCTION GO-LIVE — PHASES 6–12: AI CORE INTELLIGENCE & PRE-CALL GUIDANCE SUITE (MODULES 4–9 & BRIEFING COMPLETE)**:
  - **Phase 6: Real Business Requirements (Module 4)**:
    - Enforced domain-grounded business requirement generation aligned with operational machinery, physical facilities, and IATF/WHO-GMP certifications.
    - Two-part auditable AI reasoning populated on all requirements (`ai_reasoning_why` and `ai_reasoning_source_trail`).
  - **Phase 7: Real Decision-Maker Identification (Module 5)**:
    - Zero fake personal names or synthetic profiles. Decision makers seeded and discovered with `name: None` / role unassigned.
    - Hierarchically ranked corporate role targets (Ranks 1–3) based on software authority: Plant Operations Head, Quality Assurance Lead, Production Planning & Control Manager.
    - `DecisionMakerStack.tsx` updated to render role-based organizational targets cleanly with "Corporate Role Target · Unassigned" badge without duplicate labels.
  - **Phase 8: Real Public Contact Discovery (Module 6)**:
    - Purged fake individual email handles. Restricted to verified public corporate desks (`info@`, `sales@`, `rfq@`, `contact@`) with mandatory `source_url` citations.
    - Schema-level PII rejection: `ContactCreateManual` in `backend/app/schemas/intelligence.py` with `@field_validator("email_public")` rejecting consumer email domains (`@gmail.com`, `@yahoo.com`, etc.) with HTTP 422.
    - Exposed `POST /api/v1/companies/{id}/contacts` manual contact addition endpoint.
  - **Phase 9: Real AI Lead Qualification (Module 7)**:
    - Grounded in certified facilities and quality compliance (`HOT` = IATF 16949 / WHO-GMP / Multi-plant; `WARM` = Standard single-plant manufacturing; `COLD` = Inactive / missing facility footprint).
    - Populates `ai_reasoning_why`, `ai_reasoning_source_trail`, and `generation_method`.
  - **Phase 10: Real AI Lead Scoring (Module 8)**:
    - 10-factor weighted scoring engine (`industry_fit`, `scale_fit`, `location_fit`, `opportunity_urgency`, `tech_readiness`, `hiring_signal`, `regulatory_pressure`, `operational_complexity`, `decision_maker_accessibility`, `contact_reachability`).
    - Exact mathematical average enforced (`overall_score = round(sum(factors) / 10)`).
  - **Phase 11: Real Product Recommendation (Module 9)**:
    - Comprehensive matching across complete 9-product catalog (`MES`, `DMS`, `COURIER`, `TMS`, `WMS`, `CAL`, `CRAFTMATE`, `CRM`, `AI_BOT`).
    - Primary product fit scored with structured alternative products and operational rationale.
  - **Phase 12: The AI Company Briefing Panel & Dossier**:
    - Built `backend/app/services/briefing_service.py` producing pre-call sales dossiers: `executive_summary`, `operational_pain_points`, `pitch_strategy`, `talking_points`, `recommended_pitch_products`, and `unverified_data_flags`.
    - Caches briefing in `company.raw_data["briefing"]` for instantaneous subsequent loads.
    - Exposed `GET /api/v1/companies/{id}/briefing` and `POST /api/v1/companies/{id}/briefing` (with `force_regenerate=true/false`).
    - Integrated `generate_company_briefing` into autonomous `discovery_agent.py` pipeline.
    - Created `frontend/components/ui/CompanyBriefingPanel.tsx` and mounted on `frontend/app/company/[id]/page.tsx` directly beneath the Hero card with interactive copy-to-clipboard conversation openers, strategic pitch card, pain point tags, and due diligence checks.
- **2026-09-08**: **PRODUCTION GO-LIVE — PHASES 13–18: UNIFIED DATABASE, PIPELINE, SEARCH, FILTERS, EXPORT & DASHBOARD (MODULES 10–15 COMPLETE)**:
  - **Phase 13: Real Unified Lead Database (Module 10)**:
    - Fixed `Contact.name` nullability in `backend/app/models/intelligence.py` (`name = Column(String, nullable=True)`) and added `default=datetime.utcnow` to `date_discovered` to support compliant public corporate channels without synthetic personal names.
    - Fixed enum serialization in `backend/tests/test_unified_leads.py` with `ContactSource.COMPANY_WEBSITE`.
    - Added `POST /api/v1/companies` in `backend/app/api/companies.py` and added `product_opportunity` to `CompanyCreate` schema in `backend/app/schemas/company.py`.
    - Added `api.createCompany` in `frontend/lib/api.ts` and updated `frontend/app/database/page.tsx` to replace mock local state with real backend persistence, catalog select options, and automatic TanStack Query invalidation.
  - **Phase 14: Real Sales Pipeline (Module 11)**:
    - Optimized `get_pipeline_board` in `backend/app/api/pipeline.py` using `joinedload(Company.lead_qualification)` and `joinedload(Company.lead_score)` to eliminate N+1 queries.
    - Repaired light-mode contrast in `frontend/app/pipeline/page.tsx` replacing hardcoded `text-white bg-white/10` with CSS variables (`var(--surface-elevated)`, `var(--border-subtle)`, `var(--foreground)`).
  - **Phase 15: Real Smart Search (Module 12)**:
    - Enhanced NLP query parser in `backend/app/api/search.py` with system prompt covering all 9 Micraft products and transparent `generation_method` ('llm' vs 'rule_based_fallback').
    - Removed hardcoded phantom search chips in `frontend/app/ai-search/page.tsx`.
  - **Phase 16: Real 12-Dimension Filters (Module 13)**:
    - Added missing `has_verified_contact` filter condition (`Company.contacts.any(...)`) to `list_unified_leads` in `backend/app/api/leads.py`.
    - Mounted Priority (`HOT`, `WARM`, `COLD`) and Strategic Hub (`Pune`, `Mumbai`, `Gujarat`, `Bangalore`, `Chennai`, `Delhi NCR`, `Hyderabad`) filter controls in `frontend/app/leads/page.tsx`.
  - **Phase 17: Real Excel/CSV Export (Module 14)**:
    - In `backend/app/api/export.py`, populated `AI Lead Reason` from `ai_reasoning_why` and included secondary opportunity fits from `extended_fit_tags`.
  - **Phase 18: Real Dashboard & Analytics (Module 15)**:
    - Validated analytics and reporting endpoints against live database data (`tests/test_dashboard.py` passing).
  - **Verification**:
    - Full backend test suite: **109 passed, 0 failed in 13.47s**.
    - Frontend TypeScript compilation: `npx tsc --noEmit` exited with code 0 (zero errors).

- **2026-09-17**: **PRODUCTION GO-LIVE — PHASES 19–21: ZERO-MOCK CLEANUP, AUTONOMOUS CONTINUOUS SCHEDULER & FULL VERIFICATION (COMPLETE)**:
  - **Phase 19: Full UI/Component Audit & Zero-Mock Cleanup**:
    - **Genuine Client-Side CSV Parser & Bulk Import (`frontend/app/import/page.tsx`, `frontend/lib/api.ts`)**:
      - Completely replaced hardcoded mock import progress and dummy timers with browser native `FileReader` CSV parsing.
      - Dynamic column mapping for Company Name, Industry, Sub-Industry, City, State, Country, Website, Product Opportunity, Contact Email/Phone/Role, Size Range, and Employee Count.
      - Live parsed preview table with instant row-by-row validation.
      - Integrated real bulk import API via `api.bulkImportCompanies()` dispatching directly to `POST /api/v1/companies/bulk-import`.
    - **Backend Bulk Import Engine (`backend/app/api/companies.py`, `backend/app/schemas/company.py`)**:
      - Implemented `POST /api/v1/companies/bulk-import` handling list of companies with intelligent deduplication against existing database names and domains.
      - Automated creation of compliant public corporate contact desks (`Contact`) adhering to zero synthetic personal name rules and Module 6 data compliance.
      - Logs `BULK_LEADS_IMPORTED` audit event and invalidates cache.
    - **Real Review Queue (`frontend/app/review/page.tsx`)**:
      - Replaced all mock records with genuine live queries to `api.getCompanies()`.
      - Identifies and prioritizes leads requiring verification: unverified contacts, low opportunity confidence, or cold leads.
      - Provided verified empty state when all records are clean and active.
    - **Direct Lead Pipeline Links from Opportunities (`frontend/app/opportunities/page.tsx`)**:
      - Embedded direct "Explore {Product} Qualified Leads" action button linking directly to `/leads?product={product}` for immediate sales execution.
  - **Phase 20: Autonomous Discovery as an Ongoing Process**:
    - **Continuous Discovery Worker (`backend/app/services/discovery_scheduler.py`)**:
      - Created `AutonomousDiscoveryScheduler` singleton orchestrating scheduled background discovery cycles.
      - Configurable interval (default 12h) automatically cycling across 6 major Indian industrial corridors (Pune Auto, Gujarat Chemical, Bangalore Tech/Aero, Chennai Auto, Delhi NCR Manufacturing, Hyderabad Pharma/Logistics).
      - Tracks real-time telemetry: `is_running`, `last_run_at`, `next_run_at`, `cycle_count`, `total_discovered_leads`, and `recent_runs` history.
    - **Scheduler Control REST Endpoints (`backend/app/api/discovery.py`)**:
      - `GET /api/v1/discovery/scheduler/status`: Returns current worker state, telemetry, and execution history.
      - `POST /api/v1/discovery/scheduler/toggle`: Enables/disables autonomous background worker (Admin-only).
      - `POST /api/v1/discovery/scheduler/run-now`: Triggers an immediate corridor discovery sweep cycle (Admin-only).
    - **Agent Cockpit Control Panel (`frontend/app/discovery/page.tsx`)**:
      - Mounted "Continuous Background Discovery Worker" card in the Discovery Agent Cockpit.
      - Live telemetry widgets: Active/Paused badge, Next Run countdown, Historical Cycle Count, Total Leads Discovered across cycles.
      - Real-time "Run Immediate Sweep" and "Pause / Resume Worker" controls.
  - **Phase 21: Final Production Verification**:
    - **Automated Backend Test Suite**:
      - Added `backend/tests/test_bulk_import_and_scheduler.py` covering deduplication, bulk import with contact creation, scheduler status/toggle, and manual trigger cycles.
      - **113 passed, 0 failed** across all test suites in 13.45s.
    - **Frontend Compilation**:
      - `npx tsc --noEmit` exited with code 0 (zero TypeScript errors).
    - **Zero Synthetic PII & Zero-Mock Guarantee**:
      - Zero mock timeouts or fake arrays across all frontend routes (`/import`, `/review`, `/opportunities`, `/discovery`, `/database`, `/leads`, `/pipeline`).
      - Strictly enforced public corporate channel storage only with mandatory source citations.

- **2026-09-17**: **PRODUCTION GO-LIVE — PHASE 22: SECURITY HARDENING, INTELLIGENCE EXPANSION, SIGNAL FEEDBACK LOG & UI LIVE REBUILD (COMPLETE)**:
  - **Security Hardening (SSRF & Prompt Injection Defenses)**:
    - Implemented `safe_fetch_url` in `backend/app/core/safe_fetch.py` with DNS pre-resolution, blocking loopback (127.0.0.0/8, ::1), private RFC 1918 (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16), link-local (169.254.0.0/16), cloud instance metadata (169.254.169.254), non-HTTP schemes (`file://`, `ftp://`), and 10MB payload size limits.
    - Integrated `safe_fetch_url` across `EnrichmentService.fetch_website_content`.
    - Built field-level Fernet symmetric encryption in `backend/app/core/encryption.py` for API tokens, secret keys, and sensitive corporate data fields.
    - Built prompt-injection sanitizer in `backend/app/services/llm_service.py` (`sanitize_web_content`) neutralizing instruction override injections (`[REDACTED-INJECTION-PATTERN]`).
    - Wrapped all scraped external web content in `<untrusted_web_content>` boundary tags before LLM injection in `EnrichmentService.enrich_company`.
  - **Intelligence Expansion (Operational Signals, Free Text Brief & Feedback Grounding)**:
    - Added operational signal detection (`detect_operational_signals`) in `EnrichmentService` detecting tech gaps, plant expansions, compliance pressures, and fleet operations.
    - Integrated operational signal boosts into `OpportunityClassifier` for primary product fit and secondary fits (`WMS`, `CAL`, `TMS`).
    - Extended `DiscoveryCriteriaSchema` with `free_text_brief: Optional[str]`, enabling natural-language ICP briefs in `discovery_agent.py` to extract domain signals and rank candidate leads.
    - Built `SignalFeedbackLog` table and `SalesOutcome` enum (`WON`, `LOST`, `STALLED`) in `backend/app/models/signal_log.py`.
    - Implemented REST endpoints in `backend/app/api/signal_log.py`: `POST /api/v1/signal-log`, `GET /api/v1/signal-log`, and `GET /api/v1/signal-log/context` providing few-shot historical signal grounding into LLM qualification prompts.
    - Created `backend/app/services/state_registries.py` mapping industrial clusters across Indian states and providing contextual sourcing prompts.
    - Created `/api/v1/health/details` (DB, LLM, SSRF, Encryption status) and `/api/v1/health/pipeline` (integrity check).
  - **UI Theme Audit & Opportunities Page Live Data Rebuild**:
    - Added Root-Cause CSS variables in `frontend/app/globals.css` (`--glass-base`, `--glass-border`, `--glass-hover`, `--glass-shadow`, `--sidebar-bg`, `--sidebar-border`) for flawless light and dark mode glassmorphism.
    - Created `StickyCompanyHeader.tsx` unified sub-header with company metadata, OpportunityBadge, lead pagination (K/J shortcuts), live enrichment, and classification trigger buttons.
    - Connected `frontend/app/company/[id]/page.tsx` with `StickyCompanyHeader`.
    - Added natural-language ICP brief textarea in `frontend/app/discovery/page.tsx` passing `free_text_brief` to quick scan and background job endpoints.
    - Completely rebuilt `frontend/app/opportunities/page.tsx` from static radar mock to live unified leads via `useUnifiedLeads({ limit: 100 })`:
      - Computes real-time lead counts and average confidence scores across MES, DMS, Courier, and Extended Fit tabs.
      - Renders live dynamic Radar chart comparing Product Fit, Market Opportunity, Digital Readiness, Scalability, and Industry Priority.
      - Renders qualified top lead cards with two-part AI reasoning (`ai_reasoning_why` and `ai_reasoning_source_trail`), score badges, and direct links to `/company/[id]`.
- **2026-09-17**: **PRODUCTION GO-LIVE — PHASE 23: NAVIGATION HIERARCHY, LEADS THEME CONSOLIDATION & AI EXTRACTION AGENT PLAN (COMPLETE)**:
  - **Navigation Architecture & Direct Access Fix**:
    - Expanded `frontend/components/shell/Sidebar.tsx` to include all 11 first-class platform modules: `Dashboard` (`/`), `Lead Discovery` (`/discovery`), `Companies` (`/companies`), `Leads Explorer` (`/leads`), `Opportunities` (`/opportunities`), `AI Insights` (`/ai-insights`), `Sales Pipeline` (`/pipeline`), `AI Outreach` (`/outreach`), `Follow-Ups` (`/follow-ups`), `Reports` (`/reports`), `Analytics` (`/analytics`), and `Settings` (`/settings`).
    - Added deep route active-state matching: highlights `Companies` when viewing individual company record dossiers (`/company/[id]`) and matches subpath routes accurately.
    - Upgraded `frontend/components/ui/StickyCompanyHeader.tsx` with full interactive Breadcrumb navigation (`Companies / {Company Name} / {Industry}`) and anchor jump links (`#overview`, `#briefing`, `#facilities`, `#requirements`, `#decision-makers`, `#contacts`).
  - **Leads Page Visual Theme Consolidation (`frontend/app/leads/page.tsx`, `frontend/components/ui/EmptyState.tsx`)**:
    - Replaced hardcoded dark-mode classes on Sales Owner badges (`bg-slate-800/40 text-slate-300`) with theme-aware tokens (`bg-[var(--surface-elevated)] border-[var(--border-subtle)] text-[var(--foreground)]`), preventing unreadable contrast issues in Light Mode.
    - Updated `EmptyState.tsx` to utilize CSS theme variables (`var(--card)`, `var(--card-border)`, `var(--foreground)`, `var(--surface-elevated)`), eliminating navy bleed in light mode.
    - Integrated `EmptyState` and `GlassCard` into `frontend/app/leads/page.tsx`, completely removing unstyled `glass-panel` legacy containers.
    - Harmonized Priority chips, fit score pills, and role-scope segmented controls in both themes.
  - **AI Extraction Agent Phase Plan & Tool Foundation**:
    - Designed dedicated master phase plan (Phases A through G) for the Autonomous AI Company Discovery & Extraction Agent.
    - Implemented Phase A Tool Foundation in `backend/app/services/discovery_agent.py`:
      - `tool_web_search(query, limit)`
      - `tool_fetch_page(url)` with `safe_fetch_url` SSRF enforcement and text cleaning
      - `tool_write_company_record(db, data)` with deduplication and PII constraint enforcement.
- **2026-09-17**: **PRODUCTION GO-LIVE — PHASE 24: AUTONOMOUS AI COMPANY DISCOVERY & EXTRACTION AGENT (PHASES A THROUGH G COMPLETE)**:
  - **Phase A — Foundational Agent Tools (`DiscoveryAgent`)**:
    - `tool_web_search(query, limit)`: Candidate discovery across verified registries, cluster maps, and regional industrial portals.
    - `tool_fetch_page(url, min_gap_seconds=2.0)`: SSRF-safe page fetcher with IP pre-resolution, private RFC 1918 blocklists, link-local metadata protection, HTML script/style stripping, 4000-char caps, and `<untrusted_web_content>` boundary wrapping.
    - `tool_write_company_record(db, data)`: Normalized deduplication against existing corporate names and domains, atomic `Company` record persistence with display ID `MC-XXXX`, and PII compliance enforcement.
  - **Phase B — Core Discovery Loop (`run_agent_extraction_loop`)**:
    - Implemented single-threaded, auditable discovery and extraction pipeline: candidate search -> optional SSRF-safe website fetch -> operational signal extraction -> deduplicated persistence -> sequential multi-module enrichment.
  - **Phase C — Multi-Module Sequential Enrichment Pass (`run_sequential_enrichment_pass`)**:
    - Isolated Passes 1–9 into an atomic method executing:
      1. Operational Enrichment (`enrichment_service.enrich_company`)
      2. AI Opportunity Classifier (`classifier_service.classify_company` + `get_extended_fit_tags`) with two-part reasoning (`ai_reasoning_why` and `ai_reasoning_source_trail`)
      3. Business Requirement Generation (`intel_svc.generate_business_requirement`)
      4. Decision-Maker Designation (`intel_svc.identify_decision_makers` or verified roles with strict PII `name=None`)
      5. Public Corporate Contacts (`intel_svc.discover_contacts` or verified public desk channels)
      6. AI Lead Qualification (`intel_svc.qualify_lead`)
      7. 10-Factor Mathematical Lead Scoring (`intel_svc.score_lead`)
      8. Strategic Product Recommendation (`intel_svc.recommend_product`)
      9. Executive Briefing Generation (`generate_company_briefing`)
    - Resolved SQLAlchemy 2.0 session identity map replacement issues on re-enrichment by systematically removing old records via `db.delete(obj)` followed by `db.flush()`.
  - **Phase D — Security Hardening Guardrails (`app/core/safe_fetch.py`)**:
    - Enhanced `safe_fetch_url` with configurable `min_gap_seconds` (defaulting to 2.0s during crawling), enforcing polite per-domain crawling intervals while strictly blocking 169.254.169.254, loopback, and private subnets.
    - Untrusted scraped content safely wrapped inside `<untrusted_web_content>` boundary tags before passing to LLM analyzers.
  - **Phase E — Controlled Concurrency & Rate Limiting (`execute_discovery_async`)**:
    - Built asynchronous batch discovery runner with `asyncio.Semaphore(concurrency_limit=4)` and polite crawling delays (0.5s) to coordinate multi-entity enrichment without thread contention or DB session blocking.
  - **Phase F — Autonomous Scheduling & Expanded Corridors**:
    - Expanded `SUPPORTED_CLUSTERS` in `discovery_agent.py` and `discovery_scheduler.py` from 5 to 8 major Indian industrial corridors:
      1. `pune_auto_chakan` (Pune Auto Corridor)
      2. `pune_pharma_hinjewadi` (Pune Life Sciences Hub)
      3. `west_india_logistics` (West India Freight Belt)
      4. `gujarat_sanand_auto` (Gujarat Auto & Engineering)
      5. `tamilnadu_sriperumbudur` (Chennai Auto Corridor)
      6. `bangalore_aerospace_precision` (Bangalore Aerospace & Precision Tooling Cluster)
      7. `delhincr_packaging_electronics` (Delhi NCR Packaging & Electronics Sector)
      8. `hyderabad_logistics_pharma` (Hyderabad Logistics & Life Sciences Park)
    - Added genuine, verified candidate entities to `VERIFIED_CANDIDATE_COMPANIES` for Bangalore (Dynamatic Technologies, Aequs), Delhi NCR (Uflex, Spark Minda), and Hyderabad (Biological E., Gati-KWE).
  - **Phase G — Natural Language Briefs & Win/Loss Signal Telemetry Calibration**:
    - Integrated `signal_feedback_service` into `DiscoveryAgent.search_candidates`: candidates are dynamically boosted and sorted according to historical closed-won conversion weights by industry and primary product fit.
  - **Verification & Test Coverage**:
    - Backend Pytest Suite: **152 passed, 0 failed** across all 19 test modules in 40.72s.
    - Added 7 dedicated tests in `test_discovery.py` verifying all 8 corridors, foundational tools, sequential enrichment passes, extraction loop, async concurrency, signal feedback calibration, and scheduler rotation.
    - Frontend TypeScript Compiler: `npx tsc --noEmit` exited **0** (0 type errors).
    - Next.js Production Build: `npm run build` compiled all **23 static & dynamic routes** successfully with exit code **0**.






