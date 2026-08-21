# Micraft Lead Intelligence Platform — Comprehensive Project Report

> **Platform Version**: 1.0.0 (Production Candidate)  
> **Status**: Full 15-Module Implementation & Hardening Completed  
> **Target Products**: MES (Manufacturing Execution Systems), DMS (Document Management Systems), Courier Logistics Software

---

## 1. Canonical Design System & Architecture

- **Aesthetic**: **Obsidian & Electric Cyan — Soft Glass Intelligence**
- **Surfaces**: Midnight Obsidian (`#05070D`, `#0B0F17`, `#0F131C`) with soft glass cards (`glass-panel`, `backdrop-blur-xl`, `border-cyan-500/20`), paired with high-contrast Porcelain Light Mode (`#FFFFFF`, `#F8FAFC`, `#E2E8F0`, `#0F172A`).
- **Brand Accents**: Electric Cyan (`#00E5FF` / `#22D3EE`), Teal (`#14B8A6`), Violet (`#8B5CF6` for MES), Amber (`#F59E0B` for DMS), Emerald (`#10B981` for Courier), Rose (`#F43F5E` for Hot Leads).
- **Typography**: `Inter` sans-serif (`font-sans`) and `JetBrains Mono` (`font-mono`) for tabular metrics.

---

## 2. 15-Module Specification Status

| # | Module | Status | Verification Details |
|---|---|---|---|
| 1 | **Company Discovery** | ✅ COMPLETE | Multi-dimension filtering (Industry, Location, City, Size, Product, Keywords) with real SQLite/PostgreSQL pagination. |
| 2 | **Company Information** | ✅ COMPLETE | Full data model: Sub-industry, employee count, tech stack (JSON), description, revenue tier, website URL, data source. |
| 3 | **Opportunity Detection** | ✅ COMPLETE | Multi-class detector (`MES`, `DMS`, `COURIER`, `MULTIPLE`, `NOT_RELEVANT`) with confidence scoring & LLM/rule fallback. |
| 4 | **Business Requirement** | ✅ COMPLETE | `BusinessRequirement` entity with AI-generated operational requirement text, recommended software, and reasoning. |
| 5 | **Decision-Maker ID** | ✅ COMPLETE | Product-category priority ranking (1=most influential, e.g. Plant Head for MES, VP Ops for Courier), designation, department. |
| 6 | **Contact Discovery** | ✅ COMPLETE | Public business contacts with mandatory `source_url`, `date_discovered`, and ORM-level rejection of `@gmail.com` personal domains. |
| 7 | **AI Lead Qualification** | ✅ COMPLETE | Distinct classification (`HOT`, `WARM`, `COLD`, `NOT_RELEVANT`) with reasoning and animated pulsing glow on `HOT` leads. |
| 8 | **AI Lead Scoring** | ✅ COMPLETE | 0–100 weighted score across 10 distinct operational factors (Tech Gap, Hiring Signals, Revenue Scale, Modernization Urgency, etc.). |
| 9 | **Product Recommendation** | ✅ COMPLETE | Match score % circular gauge, core reasoning, and JSON alternative products breakdown. |
| 10 | **Unified Leads Database**| ✅ COMPLETE | Comprehensive database combining Company + DM + Contact + Score + Sales Owner + Claim Lead trigger. |
| 11 | **Sales Pipeline Kanban** | ✅ COMPLETE | 9-stage Kanban workflow (`NEW_LEAD` to `WON`/`LOST`) with drag physics and live WebSocket real-time broadcast. |
| 12 | **Smart NLP Search** | ✅ COMPLETE | Natural-language query parsing and fast debounced command palette (`⌘K`). |
| 13 | **Multi-Dimension Filters**| ✅ COMPLETE | 12 search and facet filter dimensions across leads, products, owners, and locations. |
| 14 | **CSV & Excel Export** | ✅ COMPLETE | Strict 21-column schema streamed via `StreamingResponse` in exact specification order with role-based scoping. |
| 15 | **Dashboard & Analytics** | ✅ COMPLETE | Interactive AI Core Hub, 16 KPIs, Recharts trend graphs, and role-scoped team breakdown. |

---

## 3. Security & Compliance Architecture

1. **Short-Lived JWT & Rotating Refresh Tokens**: 30-minute access token lifespan with SHA-256 hashed refresh tokens.
2. **Server-Side RBAC Enforcement**: Role checks on backend endpoints (`403 Forbidden` on unauthorized sales owner access).
3. **Double-Submit CSRF Protection**: HMAC-SHA256 time-rotating CSRF validation on mutating operations.
4. **Rate Limiting**: Sliding window token bucket on `/auth/login` and `/leads/export`.
5. **PII Rejection**: Strict database-level validation rejecting personal email domains and missing attribution URLs.
