"""money — Money View: MRR, receita mensal e pipeline value.

READ-ONLY. Calcula com base nos leads reais do OMNIS.
"""
from __future__ import annotations

import csv
import os
from pathlib import Path
from fastapi import APIRouter

router = APIRouter(prefix="/money", tags=["money"])

OMNIS_DIR = Path(os.environ.get("OMNIS_DIR", r"C:\Users\lucas\omnis-control"))
LEADS_CSV = OMNIS_DIR / "data" / "leads_interior_sp.csv"


CPM = 0.15
STARTER = 350
GROWTH = 990
PREMIUM = 1200


def _read_leads() -> list[dict]:
    if not LEADS_CSV.exists():
        return []
    leads = []
    try:
        with LEADS_CSV.open("r", encoding="utf-8-sig") as f:
            reader = csv.DictReader(f)
            for row in reader:
                leads.append({
                    "prioridade": row.get("prioridade", ""),
                    "estimativa_reach": int(row.get("estimativa_reach", 0) or 0),
                    "valor_starter_estimado": int(row.get("valor_starter_estimado", 0) or 0),
                    "valor_growth_estimado": int(row.get("valor_growth_estimado", 0) or 0),
                })
    except Exception:
        return []
    return leads


def _calculate():
    leads = _read_leads()
    total = len(leads)
    alta = len([l for l in leads if l["prioridade"] == "ALTA"])
    reach = sum(l["estimativa_reach"] for l in leads)
    potencial_starter = total * STARTER
    potencial_growth = total * GROWTH
    potencial_premium = int(total * 0.3) * PREMIUM
    vs_meta = (reach / 1000) * 20 - (reach / 1000) * CPM
    conversao = round(alta * 0.05)
    receita_mensal = conversao * GROWTH

    return {
        "leads_count": total,
        "alta": alta,
        "reach_total": reach,
        "cpm": CPM,
        "potencial_starter": potencial_starter,
        "potencial_growth": potencial_growth,
        "potencial_premium": potencial_premium,
        "economia_vs_meta": vs_meta,
        "conversao_estimada": conversao,
        "receita_mensal_estimada": receita_mensal,
        "source": "live" if leads else "empty",
    }


@router.get("/snapshot")
def money_snapshot():
    return {"source": "kratos", "data": _calculate()}