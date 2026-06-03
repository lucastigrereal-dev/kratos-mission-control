"""recovery — Recovery Panel para missões failed/paused.

GET  /recovery/missions           → missões com status failed ou paused
POST /recovery/{mission_id}/resume → registra intenção de retomar (dry-run)
READ-ONLY para GET. POST cria evento JSONL — NUNCA modifica missão diretamente.
"""
from __future__ import annotations
import json
import os
from datetime import datetime, timezone
from pathlib import Path
from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/recovery", tags=["recovery"])

OMNIS_DIR = Path(os.environ.get("OMNIS_DIR", r"C:\Users\lucas\omnis-control"))
INDEX_PATH = OMNIS_DIR / "data" / "missions" / "index.jsonl"
EVENTS_DIR = OMNIS_DIR / "data" / "missions" / "events"
RECOVERY_LOG = OMNIS_DIR / "logs" / "recovery_requests.jsonl"

RECOVERABLE_STATUSES = {"failed", "paused"}


def _read_missions() -> dict[str, dict]:
    if not INDEX_PATH.exists():
        return {}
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
        pass
    return missions


def _last_event(mission_id: str) -> dict | None:
    """Lê último evento da missão para extrair step e erro."""
    event_file = EVENTS_DIR / f"{mission_id}.jsonl"
    if not event_file.exists():
        return None
    try:
        lines = [l for l in event_file.read_text(encoding="utf-8").splitlines() if l.strip()]
        if not lines:
            return None
        return json.loads(lines[-1])
    except Exception:
        return None


@router.get("/missions")
def recovery_missions():
    """Missões com status failed ou paused — candidatas a retomada."""
    all_missions = _read_missions()
    recoverable = [
        m for m in all_missions.values()
        if m.get("status", "") in RECOVERABLE_STATUSES
    ]
    recoverable.sort(
        key=lambda m: m.get("updated_at") or m.get("created_at") or "",
        reverse=True,
    )

    result = []
    for m in recoverable:
        mid = m.get("mission_id") or m.get("id", "")
        last_ev = _last_event(mid)
        result.append({
            "mission_id": mid,
            "title": m.get("request_text", m.get("title", "—"))[:80],
            "status": m.get("status", "failed"),
            "last_step": last_ev.get("step_id") if last_ev else None,
            "last_event_type": last_ev.get("event_type") if last_ev else None,
            "error": (
                last_ev.get("error") or last_ev.get("message")
                if last_ev and last_ev.get("event_type") in ("error_logged", "mission_failed")
                else None
            ),
            "updated_at": m.get("updated_at") or m.get("created_at"),
            "sector": m.get("sector", ""),
        })

    return {
        "data": result,
        "total": len(result),
        "source": "live" if all_missions else "empty",
    }


@router.post("/{mission_id}/resume")
def resume_mission(mission_id: str):
    """Registra pedido de retomada do checkpoint mais recente (dry-run).

    NÃO executa diretamente — cria entry em recovery_requests.jsonl
    para o OMNIS processar no próximo ciclo.
    """
    all_missions = _read_missions()
    if mission_id not in all_missions:
        raise HTTPException(status_code=404, detail=f"Missão {mission_id!r} não encontrada")

    mission = all_missions[mission_id]
    status = mission.get("status", "")
    if status not in RECOVERABLE_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=f"Missão {mission_id!r} tem status {status!r} — não é recuperável",
        )

    entry = {
        "mission_id": mission_id,
        "requested_at": datetime.now(timezone.utc).isoformat(),
        "action": "resume_from_checkpoint",
        "dry_run": True,
        "requested_by": "kratos-recovery-panel",
    }
    try:
        RECOVERY_LOG.parent.mkdir(parents=True, exist_ok=True)
        with open(RECOVERY_LOG, "a", encoding="utf-8") as fh:
            fh.write(json.dumps(entry, ensure_ascii=False) + "\n")
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Erro ao registrar recovery: {exc}")

    return {
        "ok": True,
        "mission_id": mission_id,
        "action": "resume_from_checkpoint",
        "dry_run": True,
        "message": "Pedido de retomada registrado — OMNIS processará no próximo ciclo",
    }
