# Reliable Navigation and Free-First AI Automation Plan

Status: approved planning scope; implementation pending. Inspection date: 2026-09-17.
Repository: nayan0124/MICRAFT-2. Branch: feat/reliable-agent-plan.

## Goal and cost boundary

Deliver direct workflow navigation, consistent Leads styling, traceable real business data, and recoverable automation. This document is not evidence that an agent has been implemented, deployed, or tested.

The user requires everything to remain free: no paid APIs, subscriptions, purchased datasets, paid search/scraping proxies, hosted-model billing, or automatic paid fallback. Default external paid-service budget is zero. Do not activate trials, add billing accounts, or incur infrastructure/CI overages. Existing hardware, electricity, storage, and internet still have operating costs; continuous execution requires a running machine. No guarantee of unlimited data, always-on hosting, or a particular lead volume is made.

Prefer the existing application stack, a database-backed worker, deterministic extraction, and optional local inference. Local inference must use an explicitly reviewed model/runtime license suitable for the intended use and hardware. If unavailable, expose a rule-based/degraded mode rather than pretending an LLM is active. Free-tier external services are not a required dependency and must never be automatically enabled. Verify provider terms, licenses, and quotas before any optional integration.

## Repository-grounded baseline

| Area | Observed behavior | Consequence or follow-up |
|---|---|---|
| Sidebar | Nine links; several route directories lack direct links | Add direct workflow navigation after checking each route's behavior |
| Sidebar telemetry | LIVE, Scanning signals, and 1.2M+ sources are static text | Replace with measured status or Unknown |
| Scheduler | Default interval 12 hours; discovery criteria limit 3 | Trace provider yield before tuning bounded batch sizes |
| Scheduler state | Process-local singleton state | Add persistence and worker coordination |
| Batch enrichment | Calls enrich_company with run_live_fetch=False | Add a tested permitted live-fetch path |
| Enrichment evidence | Missing confidence defaults to 0.90; source references are assembled from record URLs | Require successful fetch evidence and field-level verification |
| Fetch security | requests.get uses verify=False | Restore TLS verification and validate destinations/redirects |
| Account bootstrap | Seed service embeds fixed passwords | Inspect invocation; prevent insecure production bootstrap without breaking existing users |
| CI | Three returned runs failed, latest dated 2026-09-17 | Inspect job details before diagnosing or declaring a fix |
| Leads appearance | User reports inconsistent theme | Runtime and detailed source verification still required |

Evidence inspected: frontend/components/shell/Sidebar.tsx; backend/app/services/discovery_scheduler.py; backend/app/services/enrichment_service.py; backend/app/services/seed.py; frontend/app route listing; frontend/e2e and backend/tests listings. Latest inspected CI: https://github.com/nayan0124/MICRAFT-2/actions/runs/35191188184.

The Leads source response was compacted and did not provide a complete readable implementation. Large agent/LLM modules have been located, not fully audited. Do not edit these based only on this plan. Current provider configuration, runtime logs, database counts, and hardware capacity remain unverified.

## Delivery phases

| Phase | Focus | Acceptance gate |
|---|---|---|
| 0 | Read relevant code/tests/configuration; diagnose CI; characterize existing behavior; address unsafe fetching and bootstrap | Relevant lint, type-check, build, backend, and browser tests pass; no paid service is invoked |
| 1 | Shared navigation registry and existing theme tokens; Leads consistency; responsive navigation | Every primary workflow is directly reachable; refresh, back, deep links, keyboard, and both themes pass |
| 2 | Trace source integrations; real counts and source health; field-level provenance | Unsupported facts remain unknown; no static live metrics or fabricated leads |
| 3 | Permitted-source adapters; bounded extraction; normalization; deduplication; incremental refresh | Repeatable source sample yields evidence-backed records and reruns produce no duplicate published entities |
| 4 | Persisted jobs, worker leases, checkpoints, retry policy, cancellation, failed-job review | Restart and concurrency tests recover unfinished work without duplicate publication |
| 5 | Bounded planner, extraction, evidence checks, classification, publication policy | Unsupported claims are rejected, uncertainty is reviewable, and limits stop execution safely |
| 6 | Direct agent operations access with source health, schedules, run history, evidence, errors, controls | Every counter and status reflects backend state; unauthorized controls fail |
| 7 | Limited pilot, quality/cost measurement, staged rollout and rollback | Agreed quality thresholds pass on a reviewed sample; external paid-service spend remains zero |

Phases are sequential quality gates, not date or throughput promises. Keep each implementation batch focused and preserve public interfaces unless an explicitly reviewed change requires migration. Add characterization tests before refactoring. Update MIND.md alongside later architecture/domain changes where applicable.

## Navigation

Retain current destinations and URLs. Use visible, labelled groups rather than burying standalone workflows inside another page. Inspect mobile navigation and the command palette before sharing the registry. Preserve authentication and role restrictions. Detail pages remain contextual with breadcrumbs and shareable URLs; direct access does not mean listing every record in the sidebar.

| Additional direct destination | Existing route |
|---|---|
| Discovery | /discovery |
| AI Search | /ai-search |
| Database | /database |
| Import | /import |
| Pipeline | /pipeline |
| Follow-ups | /follow-ups |
| Review | /review |

A dedicated automation destination is proposed, not yet an existing route. Determine its canonical URL after inspecting discovery controls to avoid duplicating functionality. Check page composition for duplicated app shells rather than assuming route-directory nesting is itself a bug. Leads already has a direct sidebar link; its theme fix must reuse established tokens, table, form, loading, empty, and error patterns after inspecting them.

## Data and agent design

Execution pipeline: discover -> permitted fetch -> extract -> normalize -> verify -> deduplicate -> classify -> stage/publish -> refresh.

| Component | Contract |
|---|---|
| Source registry | Explicit enabled sources, permitted URL scope, access policy, rate limit, health, and last successful retrieval |
| Fetch adapter | TLS verification, safe public destinations, redirect revalidation, timeouts, maximum bytes, allowed content types, and bounded concurrency |
| Extractor | Deterministic parsing first; optional local structured inference only for ambiguity; validate schema and reject unsupported fields |
| Evidence store | Record final source URL, retrieval time, supporting excerpt, content hash, extraction method, and verification state per claim |
| Entity resolution | Stable domain/source identifiers; conservative merge rules; review ambiguous matches; idempotent writes |
| Opportunity classifier | Separate observed business facts from inferred MES/DMS/Courier needs; include evidence and explanation; abstain when insufficient |
| Planner | Bounded steps, allowed tools/sources, cancellation, CPU/time/token limits; cannot change its own permissions |
| Publisher | Stage uncertain records; auto-publish only under configured quality and authorization rules; never invent missing contacts |
| Refresh controller | Revisit stale evidence and changed content; avoid repeating full extraction for unchanged pages |

No public source is assumed to permit unrestricted harvesting. Respect robots/access policies, applicable terms, privacy constraints, and deletion requests. Do not bypass logins, CAPTCHAs, paywalls, or blocking. Collect only appropriate publicly available business data; do not infer private contact details. Respect site limits even when this reduces yield.

Treat fetched content as untrusted data, never agent instructions. Block loopback, private, link-local, metadata, and other nonpublic destinations after DNS resolution and on every redirect; guard against DNS rebinding with appropriate network egress controls. Redact credentials and sensitive values from logs.

A failed fetch must not create a verified-source claim. Missing confidence must remain unknown rather than defaulting to 90%. Model confidence is not factual verification. Existing inferred/unsupported values require non-destructive status migration and review rather than silent deletion.

## Free-first durable execution

Prefer a database-backed job queue using the existing deployment stack, with a separate worker process on existing hardware. Do not add a paid queue, vector database, observability service, or orchestration dependency merely for branding. Check actual database/version capabilities before choosing locking semantics. Restrict SQLite development mode to one worker unless safe coordination is proven; use the existing PostgreSQL deployment for multi-worker coordination if available.

| Control | Required behavior |
|---|---|
| Job lifecycle | Persist queued, running, retry-wait, succeeded, failed, cancelled, and review-required states with transition timestamps |
| Coordination | Atomic claim, lease expiry, heartbeat, and stale-worker fencing |
| Retry policy | Bounded exponential backoff with jitter for transient failures; respect Retry-After; no endless retries on blocked sources |
| Checkpoint | Resume from completed stages after crashes; reconcile partially committed work |
| Idempotency | At-least-once processing with database constraints/upserts and idempotent publication; do not claim exactly-once execution |
| Pause/cancel | Stop new work and cooperatively terminate bounded in-flight work; distinguish paused scheduling from cancelled jobs |
| Budget | Zero paid-service allowance; hard limits on pages, runtime, storage, concurrency, and optional local inference |
| Observability | Run IDs, stage durations, structured redacted logs, real source counts, failure reasons, and downloadable diagnostics |
| Human approval | Outreach, destructive operations, new integrations, and any change to spending boundaries require explicit approval |

The agent should remain useful without an LLM: permitted extraction, normalization, deduplication, rules-based classification, and scheduled refresh continue with transparent capability labels. Avoid multi-agent complexity unless evaluation demonstrates a concrete benefit.

## Validation and rollout

| Test group | Coverage |
|---|---|
| Navigation | All registered routes, role checks, active state for details, deep links, refresh, keyboard, mobile |
| Theme | Leads and shared components in light/dark modes, contrast, loading, empty, error, and disabled states |
| Extraction | Supported HTML samples, empty responses, malformed content, changed layouts, missing facts, schema rejection |
| Security | Invalid TLS, unsafe redirects, private IPs, DNS changes, oversized responses, prompt injection, secret redaction |
| Reliability | Worker crash/restart, competing claims, lease expiry, partial writes, retries, duplicate inputs, cancellation |
| Data quality | Claim-to-excerpt traceability, conservative entity matching, freshness, verified versus inferred display |
| Cost guard | Paid provider blocked even if credentials exist; no automatic paid fallback; quota exhaustion enters visible stopped/degraded state |
| Regression | Existing authentication, role scoping, imports, lead scoring, reports, API consumers, and deployment startup |

Use fixtures and stubbed network responses for routine automated tests; keep live-source checks opt-in, bounded, and compliant. Do not trigger potentially billable private-repository CI until account quota/billing behavior is verified; prefer existing local execution. If checks cannot run through available tools, report them as not run and request execution rather than claiming success.

Measure accepted unique leads per run, verified-field precision on a manually reviewed sample, duplicate publication count, source freshness, failure/recovery rate, latency, and local resource consumption. Establish thresholds after baseline measurement; do not market an unmeasured accuracy or lead-volume number.

Use additive schema changes and backfills with backups, compatibility checks, and rollback steps. Keep old API behavior behind adapters during migration. Roll out collection in a limited scope before increasing volume, and never sacrifice source policies or verification for quantity.

## Immediate next batch

This commit contains documentation only. No application code, deployment, accounts, providers, or runtime schedules are changed. Next: inspect failing CI job details, full navigation/theme/Leads sources, existing tests, and runtime prerequisites; propose exact test-first implementation files and commit scope for approval. No pull request or merge is authorized by this planning-file approval.
