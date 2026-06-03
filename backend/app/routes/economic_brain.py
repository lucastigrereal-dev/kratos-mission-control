"""economic_brain — proxy para OMNIS :8765 Economic Brain.

Endpoint KRATOS que repassa avaliações ao motor de decisão do OMNIS.
READ-ONLY para KRATOS: só encaminha, nunca persiste.
"""
from __future__ import annotations

import urllib.request
import urllib.error
import json
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/economic-brain", tags=["economic-brain"])

OMNIS_BASE = "http://localhost:8765"


class EvaluateBody(BaseModel):
    mission_id: str = ""
    description: str = ""
    estimated_cost_usd: float = 0.0
    expected_revenue_usd: float = 0.0
    context: dict = {}


class EvaluateResponse(BaseModel):
    source: str
    data: dict


def _proxy_post(path: str, body: dict) -> dict:
    """POST para OMNIS :8765. Levanta HTTPException se indisponível."""
    url = f"{OMNIS_BASE}{path}"
    payload = json.dumps(body).encode()
    req = urllib.request.Request(
        url, data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=5) as r:
            return json.loads(r.read())
    except urllib.error.URLError as exc:
        raise HTTPException(503, f"OMNIS indisponivel: {exc.reason}") from exc
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(502, f"Erro ao contatar OMNIS: {exc}") from exc


@router.post("/evaluate", response_model=EvaluateResponse)
def evaluate(body: EvaluateBody):
    """Proxy: repassa avaliação ao OMNIS Economic Brain e retorna resultado."""
    result = _proxy_post("/economic-brain/evaluate", body.model_dump())
    return {"source": "omnis-proxy", "data": result}


@router.get("/status")
def status():
    """Verifica se o OMNIS Economic Brain está acessível."""
    try:
        req = urllib.request.Request(f"{OMNIS_BASE}/economic-brain/status", method="GET")
        with urllib.request.urlopen(req, timeout=3) as r:
            data = json.loads(r.read())
        return {"source": "omnis-proxy", "available": True, "data": data}
    except Exception:  # noqa: BLE001
        return {"source": "omnis-proxy", "available": False, "data": {}}
