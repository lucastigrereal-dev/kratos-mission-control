"""factories — Multi-Factory Cockpit status.

GET /factories/status → 6 factories com status + últimas 3 missões cada.
READ-ONLY. Lê data/missions/index.jsonl do OMNIS.
"""
from __future__ import annotations
import json
import os
from pathlib import Path
from fastapi import APIRouter

router = APIRouter(prefix="/factories", tags=["factories"])

OMNIS_DIR = Path(os.environ.get("OMNIS_DIR", r"C:\Users\lucas\omnis-control"))
INDEX_PATH = OMNIS_DIR / "data" / "missions" / "index.jsonl"

FACTORIES: list[dict] = [
    {"id": "commercial",   "name": "Commercial",   "keywords": ["commercial", "sdr", "outreach", "prospect", "lead", "vendas"]},
    {"id": "marketing",    "name": "Marketing",    "keywords": ["marketing", "publi", "collab", "instagram", "post", "midia"]},
    {"id": "research",     "name": "Research",     "keywords": ["research", "pesquisa", "akasha", "analise"]},
    {"id": "app",          "name": "App Factory",  "keywords": ["app_factory", "app-factory", "scaffold", "appfactory"]},
    {"id": "content",      "name": "Content",      "keywords": ["content", "conteudo", "video", "roteiro", "legenda"]},
    {"id": "integration",  "name": "Integration",  "keywords": ["integration", "bridge", "webhook", "api", "sync"]},
]

STATUS_COLORS = {
    "running":   "green",
    "completed": "blue",
    "paused":    "yellow",
    "failed":    "red",
    "draft":     "gray",
    "cancelled": "gray",
}


def _read_missions() -> list[dict]:
    if not INDEX_PATH.exists():
        return []
    missions: dict[str, dict] = {}
    try:
        for line in INDEX_PATH.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line:
                continue
            try:
                m = json.loads(line)
                mid = m.get("mission_id") or m.get("id", "")
                if mid:
                    missions[mid] = m
            except json.JSONDecodeError:
                continue
    except Exception:
        return []
    return list(missions.values())


def _classify(mission: dict, keywords: list[str]) -> bool:
    haystack = " ".join([
        mission.get("sector", ""),
        mission.get("mission_type", ""),
        mission.get("request_text", ""),
        mission.get("title", ""),
        mission.get("intent", ""),
    ]).lower()
    return any(kw in haystack for kw in keywords)


def _factory_status(missions: list[dict]) -> str:
    if not missions:
        return "idle"
    statuses = [m.get("status", "draft") for m in missions]
    if "running" in statuses:
        return "running"
    if "paused" in statuses:
        return "paused"
    if "failed" in statuses:
        return "failed"
    if "completed" in statuses:
        return "active"
    return "idle"


@router.get("/status")
def factories_status():
    """Retorna status das 6 factories com últimas 3 missões cada."""
    all_missions = _read_missions()
    result = []

    for factory in FACTORIES:
        fid = factory["id"]
        fname = factory["name"]
        keywords = factory["keywords"]

        factory_missions = [m for m in all_missions if _classify(m, keywords)]
        # Ordenar por updated_at/created_at desc, últimas 3
        factory_missions.sort(
            key=lambda m: m.get("updated_at") or m.get("created_at") or "",
            reverse=True,
        )
        last_3 = factory_missions[:3]
        status = _factory_status(factory_missions)

        result.append({
            "id": fid,
            "name": fname,
            "status": status,
            "color": STATUS_COLORS.get(status, "gray"),
            "total_missions": len(factory_missions),
            "last_missions": [
                {
                    "mission_id": m.get("mission_id") or m.get("id", ""),
                    "title": m.get("request_text", m.get("title", "—"))[:60],
                    "status": m.get("status", "draft"),
                    "updated_at": m.get("updated_at") or m.get("created_at"),
                }
                for m in last_3
            ],
        })

    return {
        "data": result,
        "total": len(result),
        "source": "live" if all_missions else "empty",
    }
