"""omnis_health — proxy para o endpoint /oraculo/health-score do OMNIS Core.

Nunca executa o scorer (evita side-effects no KRATOS).
Faz fetch para http://localhost:8765/oraculo/health-score?dry_run=true.
Sem dado real = {data: null}.
"""
from __future__ import annotations
import json
import os
import urllib.request
from fastapi import APIRouter

router = APIRouter(prefix="/omnis-health", tags=["omnis-health"])

OMNIS_HEALTH_URL = os.environ.get(
    "OMNIS_HEALTH_URL", "http://localhost:8765/oraculo/health-score?dry_run=true"
)

_COLOR_GREEN = "green"
_COLOR_YELLOW = "yellow"
_COLOR_RED = "red"


def _derive_color(score: float) -> str:
    if score >= 80:
        return _COLOR_GREEN
    if score >= 50:
        return _COLOR_YELLOW
    return _COLOR_RED


def _fetch_from_omnis() -> dict | None:
    """Faz GET para OMNIS Core e retorna payload bruto."""
    try:
        with urllib.request.urlopen(OMNIS_HEALTH_URL, timeout=5) as resp:
            raw = json.loads(resp.read().decode("utf-8"))
            # Normaliza para o formato esperado pelo frontend
            score = float(raw.get("score", 0))
            return {
                "score": score,
                "status": raw.get("status", "degraded"),
                "color": _derive_color(score),
                "dimensions": raw.get("dimensions", []),
                "alerts": raw.get("alerts", []),
                "timestamp": raw.get("timestamp", ""),
                "generated_at": raw.get("timestamp", ""),
                "checks": [],  # compatibilidade com schema antigo
            }
    except Exception:
        return None


@router.get("/score")
def omnis_health_score():
    """Proxy do último health_score do OMNIS Core."""
    data = _fetch_from_omnis()
    return {
        "data": data,
        "source": "live" if data else "error",
        "log_path": OMNIS_HEALTH_URL,
    }
