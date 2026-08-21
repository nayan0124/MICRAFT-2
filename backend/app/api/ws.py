"""
WebSocket API — Real-time Pipeline & Follow-up Updates

Endpoint: /ws/pipeline
Authentication: JWT token passed as query parameter (WebSocket protocol
doesn't support custom headers, so ?token=<jwt> is the standard pattern).

Broadcasting: In-process connection manager (set of active WebSocket objects).
IMPORTANT: This implementation works correctly for a single uvicorn process
(local dev, single-instance Docker). For horizontal scaling across multiple
backend replicas, replace the in-process set with Redis pub/sub:
  - on event: redis.publish("pipeline_events", json.dumps(event))
  - each instance: subscribe to "pipeline_events" and forward to local sockets
Do not remove this comment — it documents a known architectural boundary.
"""
import asyncio
import json
import logging
from typing import Any, Dict, Set

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query, HTTPException
from starlette.websockets import WebSocketState

from app.core.config import settings

logger = logging.getLogger("micraft.ws")

router = APIRouter()


class ConnectionManager:
    """In-process WebSocket connection manager.

    Holds a set of all currently connected WebSocket clients.
    Broadcasts JSON events to all of them simultaneously.

    Thread/async safety: all operations are called from the same asyncio event
    loop in a single-process uvicorn deployment, so no locking is required.
    """

    def __init__(self) -> None:
        self._active: Set[WebSocket] = set()

    async def connect(self, websocket: WebSocket) -> None:
        await websocket.accept()
        self._active.add(websocket)
        logger.info(f"WS client connected. Total connections: {len(self._active)}")

    def disconnect(self, websocket: WebSocket) -> None:
        self._active.discard(websocket)
        logger.info(f"WS client disconnected. Total connections: {len(self._active)}")

    async def broadcast(self, data: Dict[str, Any]) -> None:
        """Send a JSON message to all active connections.

        Disconnected sockets that haven't been cleaned up yet are handled
        gracefully — the exception is caught and the socket is removed.
        """
        payload = json.dumps(data)
        dead: Set[WebSocket] = set()
        for ws in list(self._active):
            try:
                if ws.client_state == WebSocketState.CONNECTED:
                    await ws.send_text(payload)
            except Exception as exc:
                logger.warning(f"WS broadcast failed for a client: {exc}")
                dead.add(ws)
        for ws in dead:
            self._active.discard(ws)

    @property
    def connection_count(self) -> int:
        return len(self._active)


# Global singleton — imported by pipeline.py to broadcast stage changes.
manager = ConnectionManager()


def _validate_ws_token(token: str) -> int:
    """Validate the JWT token from the WebSocket query param.

    Returns the user_id (int) on success, raises ValueError on failure.
    """
    from app.core.security import decode_access_token
    payload = decode_access_token(token)
    if not payload or payload.get("type") != "access":
        raise ValueError("Invalid or expired token")
    user_id = payload.get("sub")
    if not user_id:
        raise ValueError("Token missing sub claim")
    return int(user_id)


@router.websocket("/pipeline")
async def ws_pipeline(
    websocket: WebSocket,
    token: str = Query(..., description="JWT access token for authentication"),
):
    """WebSocket endpoint for real-time pipeline updates.

    Usage (client-side):
        const ws = new WebSocket(`ws://localhost:8000/ws/pipeline?token=${jwt}`)
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data)
            // data.type === "stage_change"
            // data.company_id, data.from_stage, data.to_stage
        }

    The client should reconnect with exponential backoff if this connection
    drops. On reconnect, invalidate the pipeline query cache to resync any
    events missed while disconnected.
    """
    # Validate JWT before accepting the connection
    try:
        user_id = _validate_ws_token(token)
    except ValueError as e:
        await websocket.close(code=4001, reason=str(e))
        return

    await manager.connect(websocket)
    try:
        # Send an initial connection acknowledgment
        await websocket.send_text(json.dumps({
            "type": "connected",
            "message": "Real-time pipeline sync active",
            "connections": manager.connection_count,
        }))

        # Keep the connection alive — listen for ping/pong or close frames.
        # The server doesn't need to receive messages from the client,
        # but we must await something to keep the coroutine alive.
        while True:
            try:
                # Wait for any message or close frame from the client
                data = await asyncio.wait_for(websocket.receive_text(), timeout=30.0)
                # Echo pings back as pongs for liveness checking
                if data == "ping":
                    await websocket.send_text("pong")
            except asyncio.TimeoutError:
                # No message for 30s — send a keep-alive ping
                try:
                    await websocket.send_text(json.dumps({"type": "keepalive"}))
                except Exception:
                    break  # Connection dead
    except WebSocketDisconnect:
        pass
    except Exception as exc:
        logger.error(f"WebSocket error: {exc}")
    finally:
        manager.disconnect(websocket)
