"""arena — Leads qualificados do OMNIS para a ArenaScreen.

READ-ONLY. Lê o CSV de leads do OMNIS e projeta para o KRATOS.
"""
from __future__ import annotations

import csv
import os
from pathlib import Path
from fastapi import APIRouter, Query

router = APIRouter(prefix="/arena", tags=["arena"])

OMNIS_DIR = Path(os.environ.get("OMNIS_DIR", r"C:\Users\lucas\omnis-control"))
LEADS_CSV = OMNIS_DIR / "data" / "leads_interior_sp.csv"


def _read_leads() -> list[dict]:
    """Lê o CSV de leads do OMNIS."""
    if not LEADS_CSV.exists():
        return []
    leads = []
    try:
        with LEADS_CSV.open("r", encoding="utf-8-sig") as f:
            reader = csv.DictReader(f)
            for row in reader:
                leads.append({
                    "id": row.get("id", ""),
                    "handle": row.get("handle", ""),
                    "nome": row.get("nome", ""),
                    "cidade": row.get("cidade", ""),
                    "nicho": row.get("nicho", ""),
                    "seguidores": int(row.get("seguidores", 0) or 0),
                    "engajamento_pct": float(row.get("engajamento_pct", 0) or 0),
                    "score_omnis": int(row.get("score_omnis", 0) or 0),
                    "prioridade": row.get("prioridade", ""),
                    "estimativa_reach": int(row.get("estimativa_reach", 0) or 0),
                    "valor_starter_estimado": int(row.get("valor_starter_estimado", 0) or 0),
                    "valor_growth_estimado": int(row.get("valor_growth_estimado", 0) or 0),
                    "colab_passada": row.get("colab_passada", "").lower() in ("true", "1", "yes"),
                })
    except Exception:
        return []
    return leads


@router.get("/leads")
def arena_leads(
    prioridade: str = Query(default=None),
    nicho: str = Query(default=None),
    cidade: str = Query(default=None),
    limit: int = Query(default=150, ge=1, le=500),
):
    """Leads qualificados do OMNIS — filtráveis."""
    leads = _read_leads()
    if prioridade:
        leads = [l for l in leads if l["prioridade"].lower() == prioridade.lower()]
    if nicho:
        leads = [l for l in leads if l["nicho"].lower() == nicho.lower()]
    if cidade:
        leads = [l for l in leads if cidade.lower() in l["cidade"].lower()]
    total = len(leads)
    alta = len([l for l in leads if l["prioridade"] == "ALTA"])
    reach = sum(l["estimativa_reach"] for l in leads)
    return {
        "source": "live" if leads else "empty",
        "data": leads[:limit],
        "meta": {
            "total": total,
            "alta": alta,
            "reach_total": reach,
            "cities": sorted(set(l["cidade"] for l in leads)),
            "nichos": sorted(set(l["nicho"] for l in leads)),
        },
    }