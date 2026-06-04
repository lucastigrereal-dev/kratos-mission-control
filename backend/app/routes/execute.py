"""execute — proxy POST /missions/execute → OMNIS :8765.

Repassa body e response exatos.
Se OMNIS offline: retorna {"error": "OMNIS offline", "status": "blocked"}.
"""
from __future__ import annotations

import os
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
import httpx

router = APIRouter(tags=["missions"])

OMNIS_EXECUTE_URL = os.environ.get(
    "OMNIS_EXECUTE_URL", "http://127.0.0.1:8765/missions/execute"
)
_TIMEOUT = httpx.Timeout(30.0)


@router.post("/missions/execute")
async def missions_execute(request: Request) -> JSONResponse:
    """Proxy POST /missions/execute → OMNIS :8765.

    Repassa o body exato e devolve a resposta exata.
    Se o OMNIS estiver offline retorna erro controlado.
    """
    try:
        body = await request.json()
    except Exception:
        body = {}

    try:
        async with httpx.AsyncClient(timeout=_TIMEOUT) as client:
            resp = await client.post(OMNIS_EXECUTE_URL, json=body)
            return JSONResponse(content=resp.json(), status_code=resp.status_code)
    except httpx.ConnectError:
        return JSONResponse(
            content={"error": "OMNIS offline", "status": "blocked"},
            status_code=503,
        )
    except httpx.TimeoutException:
        return JSONResponse(
            content={"error": "OMNIS timeout", "status": "blocked"},
            status_code=504,
        )
    except Exception as exc:
        return JSONResponse(
            content={"error": str(exc), "status": "blocked"},
            status_code=502,
        )
