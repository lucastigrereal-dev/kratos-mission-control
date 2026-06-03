"""ledger — proxy GET /ledger/summary para OMNIS :8765.

READ-ONLY. KRATOS nunca escreve no ledger — apenas exibe.
"""
from __future__ import annotations

import urllib.request
import urllib.error
import json
from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/ledger", tags=["ledger"])

OMNIS_BASE = "http://localhost:8765"


def _proxy_get(path: str) -> dict:
    url = f"{OMNIS_BASE}{path}"
    req = urllib.request.Request(url, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=5) as r:
            return json.loads(r.read())
    except urllib.error.URLError as exc:
        raise HTTPException(503, f"OMNIS indisponivel: {exc.reason}") from exc
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(502, f"Erro ao contatar OMNIS: {exc}") from exc


@router.get("/summary")
def ledger_summary():
    """Proxy: custo_hoje, custo_semana, top 3 missoes e budget_limit."""
    result = _proxy_get("/ledger/summary")
    return {"source": "omnis-proxy", "data": result}
