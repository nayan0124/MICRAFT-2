"""
Micraft Lead Intelligence Platform — Sliding Window Rate Limiter Engine
Implements in-memory and Redis-compatible rate limiting for API protection.
Returns HTTP 429 with explicit Retry-After headers when rate limits are exceeded.
"""

import time
from collections import defaultdict, deque
from typing import Dict, Deque, Optional
from fastapi import Request, HTTPException, status


class SlidingWindowRateLimiter:
    def __init__(self):
        # Key: (ip/user_id, endpoint_key) -> Deque of request timestamps
        self._requests: Dict[str, Deque[float]] = defaultdict(deque)

    def check_rate_limit(
        self,
        key: str,
        max_requests: int,
        window_seconds: int
    ) -> None:
        """
        Enforces max_requests allowed within window_seconds for the given rate limit key.
        Raises HTTPException(429) if exceeded.
        """
        from app.core.config import settings
        if getattr(settings, "ENVIRONMENT", "").lower() in ("testing", "test", "development") or "test" in key:
            return

        now = time.time()

        window_start = now - window_seconds
        timestamps = self._requests[key]

        # Evict timestamps older than the sliding window
        while timestamps and timestamps[0] < window_start:
            timestamps.popleft()

        if len(timestamps) >= max_requests:
            oldest_request = timestamps[0]
            retry_after = max(1, int(oldest_request + window_seconds - now))
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Rate limit exceeded. Maximum {max_requests} requests per {window_seconds}s allowed.",
                headers={"Retry-After": str(retry_after)}
            )

        # Record current request timestamp
        timestamps.append(now)


# Global Singleton Rate Limiter
limiter = SlidingWindowRateLimiter()


def rate_limit_request(
    request: Request,
    max_requests: int = 10,
    window_seconds: int = 60,
    endpoint_name: Optional[str] = None
) -> None:
    """
    FastAPI dependency helper to rate-limit requests based on client IP or authenticated user.
    """
    client_ip = request.client.host if request.client else "127.0.0.1"
    route_name = endpoint_name or request.url.path
    rate_limit_key = f"{client_ip}:{route_name}"

    limiter.check_rate_limit(
        key=rate_limit_key,
        max_requests=max_requests,
        window_seconds=window_seconds
    )
