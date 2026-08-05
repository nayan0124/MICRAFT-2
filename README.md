# Micraft Lead Intelligence Platform

An AI-powered B2B sales intelligence platform that discovers companies, detects software needs (**MES**, **DMS**, or **Courier Management Software**), identifies decision-makers, and powers sales pipelines — built for Micraft Solutions.

> **Data Compliance Guarantee**: Only publicly available, legally accessible business data is stored — no private personal phone numbers or personal emails.

---

## Tech Stack
- **Frontend**: Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Recharts, Lucide Icons.
- **Backend**: FastAPI, Python 3.11/3.14, SQLAlchemy 2.0, Alembic, Pydantic v2, PostgreSQL / SQLite fallback.
- **Authentication**: JWT tokens (OAuth2 password flow), Password hashing (bcrypt), Role-based authorization (`Admin`, `Sales Owner`).
- **DevOps**: Docker & Docker Compose (`docker-compose.yml` wiring Postgres, Backend, and Frontend).

---

## UI/UX Design System — "Soft Glass"
- **Glassmorphism Structural Surfaces**: Cards, sidebar, modals, and container tables feature frosted glass backdrop blur (`backdrop-blur-2xl`), translucent borders, and soft shadows.
- **Claymorphism Accent Elements**: Primary buttons, badges, and score gauges feature dual light/dark specular embossed shadows and press-down click scale animations.
- **Color Palette**: Primary `#6D5EF3`, Success `#22C55E`, Warning `#F59E0B`, Danger `#EF4444`, Text `#1F2937`, Muted `#6B7280`.

---

## Phase 0 - 3 Features Included

### Phase 0 — Setup & Scaffolding
- Monorepo structure (`/frontend`, `/backend`, `/docs`).
- Shared design tokens in `frontend/lib/tokens.ts` and `frontend/app/globals.css`.
- Docker Compose configuration (`docker-compose.yml`).

### Phase 1 — Design System, Auth & App Shell
- Soft Glass Component Library: `GlassCard`, `ClayButton`, `Badge`, `ScoreGauge`, `SkeletonLoader`, `Toast`.
- Animated App Shell: Morphing Light/Dark mode toggle (`ThemeToggle`), collapsible sidebar navigation, topbar.
- JWT Authentication: Login, current user validation (`/api/v1/auth/me`), protected route wrapper.

### Phase 2 — Core Data Model & Company Discovery
- B2B Company metadata model with search, filters (industry, size, location, software need), and details.
- Database seeding with realistic B2B companies across manufacturing, legal/compliance, logistics, and retail.

### Phase 3 — Product Opportunity Detection (AI Module)
- Rule-based B2B Signal Classifier (`RuleBasedOpportunityClassifier`) analyzing operational keywords to detect:
  - **MES (Manufacturing Execution Systems)**
  - **DMS (Document Management Systems)**
  - **Courier Management Software**
  - **Multiple / Not Relevant**
- Modular classifier interface for easy swap-in of LLM classifiers (e.g. Gemini API).
- Animated `OpportunityBadge` with SVG progress-ring micro-animation displaying detected opportunity and confidence index.

---

## Quick Start (Local Setup)

### Option A: Docker Compose (Recommended)
```bash
docker-compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`
- API Swagger Docs: `http://localhost:8000/docs`

### Option B: Standalone Local Dev (Without Docker)

#### 1. Start FastAPI Backend:
```bash
cd backend
python -m venv .venv
# On Windows PowerShell:
.venv\Scripts\Activate.ps1
# On Linux/macOS:
source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

#### 2. Start Next.js Frontend:
```bash
cd frontend
npm install
npm run dev
```

---

## Default Dev Credentials
- **Admin**: `admin@micraft.sol` / `Micraft2026!Admin`
- **Sales Owner**: `sales@micraft.sol` / `Micraft2026!Sales`
