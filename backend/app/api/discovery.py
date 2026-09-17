"""
AI Company Discovery Agent API Router (Module 1)
================================================
Endpoints:
  - GET  /api/v1/discovery/clusters       -> List available industrial clusters
  - POST /api/v1/discovery/jobs           -> Launch asynchronous discovery background job
  - GET  /api/v1/discovery/jobs/{job_id}  -> Poll status & real-time progress of discovery job
  - POST /api/v1/discovery/quick-scan     -> Synchronous discovery scan (immediate execution)
"""
import logging
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, status, Query
from sqlalchemy.orm import Session

from app.core.database import get_db, SessionLocal
from app.models.user import User
from app.api.auth import get_current_user
from app.schemas.discovery import (
    DiscoveryCriteriaSchema,
    ClusterInfoSchema,
    DiscoveryJobInitResponse,
    DiscoveryJobStatusResponse,
    DiscoveredCompanySummary
)
from app.services.discovery_agent import discovery_agent, DiscoveryAgent
from app.services.discovery_scheduler import discovery_scheduler

logger = logging.getLogger("micraft.discovery.api")

router = APIRouter()


def _run_discovery_background(job_id: str, criteria: Dict[str, Any]):
    """Background worker for asynchronous discovery jobs."""
    db: Session = SessionLocal()
    try:
        discovery_agent._update_job(job_id, "Background agent worker started", 10,
                                    "Initialized database worker session for discovery run")
        discovery_agent.execute_discovery(db=db, criteria=criteria, job_id=job_id)
    except Exception as e:
        logger.error(f"Discovery job {job_id} failed: {e}", exc_info=True)
        store = discovery_agent.get_job_store()
        if job_id in store:
            store[job_id]["status"] = "failed"
            store[job_id]["error"] = str(e)
            store[job_id]["logs"].append(f"Job failed with error: {str(e)}")
    finally:
        db.close()


@router.get("/clusters", response_model=List[ClusterInfoSchema])
def get_industrial_clusters(
    current_user: User = Depends(get_current_user)
):
    """Retrieve supported industrial hubs and manufacturing clusters for targeted discovery."""
    return discovery_agent.get_supported_clusters()


@router.post("/jobs", response_model=DiscoveryJobInitResponse, status_code=status.HTTP_202_ACCEPTED)
def launch_discovery_job(
    criteria: DiscoveryCriteriaSchema,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user)
):
    """Launch an autonomous AI discovery run in the background."""
    criteria_dict = criteria.model_dump()
    job_id = discovery_agent.create_job(criteria_dict)

    # Dispatch to background task runner
    background_tasks.add_task(_run_discovery_background, job_id, criteria_dict)

    return DiscoveryJobInitResponse(
        job_id=job_id,
        status="queued",
        message="Autonomous AI discovery agent initialized successfully.",
        criteria=criteria_dict
    )


@router.get("/jobs/{job_id}", response_model=DiscoveryJobStatusResponse)
def get_discovery_job_status(
    job_id: str,
    current_user: User = Depends(get_current_user)
):
    """Poll discovery job progress, log trail, and discovered companies."""
    job = discovery_agent.get_job(job_id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Discovery job '{job_id}' not found."
        )
    return job


@router.post("/quick-scan", response_model=List[DiscoveredCompanySummary])
def quick_scan_discovery(
    criteria: DiscoveryCriteriaSchema,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Execute immediate synchronous discovery run (up to 5 companies).

    Performs sourcing, deduplication, company registration, and full AI pipeline
    execution (opportunity classification, requirements, decision makers, contacts,
    qualification, 10-factor score, recommendations) and returns companies immediately.
    """
    criteria_dict = criteria.model_dump()
    # Cap quick-scan limit to 5 for fast response
    criteria_dict["limit"] = min(criteria_dict.get("limit", 3), 5)

    companies = discovery_agent.execute_discovery(db=db, criteria=criteria_dict)

    return [
        DiscoveredCompanySummary(
            id=c.id,
            name=c.name,
            industry=c.industry,
            city=c.city,
            product_opportunity=c.product_opportunity.value if hasattr(c.product_opportunity, 'value') else c.product_opportunity,
            extended_fit_tags=c.extended_fit_tags,
            lead_score_cached=c.lead_score_cached,
            lead_priority=c.lead_priority.value if hasattr(c.lead_priority, 'value') else c.lead_priority,
            source_url=c.source_url
        )
        for c in companies
    ]


# ─── Ongoing Autonomous Discovery Scheduler (Phase 20) ─────────────────────────

@router.get("/scheduler/status")
def get_scheduler_status(
    current_user: User = Depends(get_current_user)
):
    """Retrieve telemetry, next scheduled run time, and state of ongoing discovery worker."""
    return discovery_scheduler.get_status()


@router.post("/scheduler/toggle")
def toggle_scheduler(
    enabled: bool = Query(..., description="Enable or pause recurring autonomous discovery"),
    current_user: User = Depends(get_current_user)
):
    """Enable or pause the continuous background discovery scheduler."""
    return discovery_scheduler.toggle(enabled=enabled)


@router.post("/scheduler/run-now")
def run_scheduler_sweep_now(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Trigger an immediate autonomous discovery sweep across next target industrial corridor."""
    result = discovery_scheduler.run_cycle_now(db=db)
    return result

