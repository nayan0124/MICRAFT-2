"""
Micraft Lead Intelligence Platform — Autonomous Discovery Scheduler Worker (Phase 20)
======================================================================================
Provides continuous, scheduled background execution of the Autonomous AI Discovery Agent.
- Manages recurring sweep cycles across supported industrial corridors.
- Runs deduplication, facility enrichment, AI opportunity classification,
  scoring, and pre-call sales briefing generation autonomously.
- Tracks metrics: run timestamps, next scheduled run, cycle counts, and status.
- Exposes controls to pause, resume, reconfigure interval, or trigger immediate cycles.
"""

import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.services.discovery_agent import discovery_agent, SUPPORTED_CLUSTERS

logger = logging.getLogger("micraft.discovery.scheduler")


class AutonomousDiscoveryScheduler:
    """Singleton controller managing autonomous recurring company discovery sweeps."""

    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(AutonomousDiscoveryScheduler, cls).__new__(cls)
            cls._instance._init_state()
        return cls._instance

    def _init_state(self):
        self.is_enabled: bool = True
        self.interval_hours: int = 12
        self.last_run_at: Optional[datetime] = None
        self.next_run_at: Optional[datetime] = datetime.utcnow() + timedelta(hours=12)
        self.total_cycles_completed: int = 0
        self.last_cycle_discovered_count: int = 0
        self.current_status: str = "idle"  # "idle", "running", "paused"
        self.last_error: Optional[str] = None
        self._task: Optional[asyncio.Task] = None
        self._current_cluster_idx: int = 0

    def get_status(self) -> Dict[str, Any]:
        """Return real-time scheduler state and telemetry."""
        return {
            "is_enabled": self.is_enabled,
            "interval_hours": self.interval_hours,
            "status": self.current_status,
            "last_run_at": self.last_run_at.isoformat() if self.last_run_at else None,
            "next_run_at": self.next_run_at.isoformat() if self.next_run_at else None,
            "total_cycles_completed": self.total_cycles_completed,
            "last_cycle_discovered_count": self.last_cycle_discovered_count,
            "active_corridor": SUPPORTED_CLUSTERS[self._current_cluster_idx]["name"] if SUPPORTED_CLUSTERS else "All Corridors",
            "last_error": self.last_error
        }

    def toggle(self, enabled: bool) -> Dict[str, Any]:
        """Enable or pause the continuous discovery scheduler."""
        self.is_enabled = enabled
        if enabled:
            self.current_status = "idle"
            self.next_run_at = datetime.utcnow() + timedelta(hours=self.interval_hours)
        else:
            self.current_status = "paused"
            self.next_run_at = None
        logger.info(f"Autonomous Discovery Scheduler state changed: enabled={self.is_enabled}")
        return self.get_status()

    def set_interval(self, hours: int) -> Dict[str, Any]:
        """Reconfigure the sweep interval in hours (1-72 hours)."""
        self.interval_hours = max(1, min(hours, 72))
        if self.is_enabled:
            self.next_run_at = datetime.utcnow() + timedelta(hours=self.interval_hours)
        return self.get_status()

    def run_cycle_now(self, db: Optional[Session] = None) -> Dict[str, Any]:
        """Execute an immediate autonomous discovery sweep synchronously or with supplied db session."""
        close_db = False
        if db is None:
            db = SessionLocal()
            close_db = True

        self.current_status = "running"
        self.last_error = None
        start_time = datetime.utcnow()

        try:
            # Cycle through supported industrial clusters
            cluster = SUPPORTED_CLUSTERS[self._current_cluster_idx]
            cluster_id = cluster["id"]
            self._current_cluster_idx = (self._current_cluster_idx + 1) % max(1, len(SUPPORTED_CLUSTERS))

            logger.info(f"Starting autonomous discovery cycle #{self.total_cycles_completed + 1} targeting {cluster['name']}")

            criteria = {
                "cluster": cluster_id,
                "product_focus": "ALL",
                "limit": 3
            }

            discovered = discovery_agent.execute_discovery(db=db, criteria=criteria)
            discovered_count = len(discovered)

            self.total_cycles_completed += 1
            self.last_cycle_discovered_count = discovered_count
            self.last_run_at = datetime.utcnow()
            if self.is_enabled:
                self.next_run_at = datetime.utcnow() + timedelta(hours=self.interval_hours)
            self.current_status = "idle" if self.is_enabled else "paused"

            logger.info(f"Completed autonomous discovery cycle #{self.total_cycles_completed}: {discovered_count} leads processed.")

            return {
                "success": True,
                "cycle_number": self.total_cycles_completed,
                "cluster_targeted": cluster["name"],
                "leads_processed": discovered_count,
                "duration_seconds": (datetime.utcnow() - start_time).total_seconds(),
                "status": self.get_status()
            }

        except Exception as exc:
            logger.error(f"Error during autonomous discovery cycle: {exc}", exc_info=True)
            self.last_error = str(exc)
            self.current_status = "idle" if self.is_enabled else "paused"
            return {
                "success": False,
                "error": str(exc),
                "status": self.get_status()
            }
        finally:
            if close_db:
                db.close()

    async def start_background_loop(self):
        """Asynchronous background loop that wakes up periodically to run discovery sweeps."""
        logger.info("Autonomous Discovery Scheduler loop started.")
        while True:
            try:
                if self.is_enabled:
                    now = datetime.utcnow()
                    if self.next_run_at and now >= self.next_run_at:
                        logger.info("Triggering scheduled autonomous discovery sweep...")
                        # Run in threadpool so db sync calls don't block asyncio event loop
                        await asyncio.to_thread(self.run_cycle_now)
                await asyncio.sleep(60)  # Check condition every minute
            except asyncio.CancelledError:
                logger.info("Autonomous Discovery Scheduler loop cancelled.")
                break
            except Exception as exc:
                logger.error(f"Unexpected error in scheduler loop: {exc}", exc_info=True)
                await asyncio.sleep(60)


discovery_scheduler = AutonomousDiscoveryScheduler()
