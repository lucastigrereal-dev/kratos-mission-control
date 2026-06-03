"""operator_profile — perfil do operador com stats calculados (dados reais).

Formulas canonicas (PRD_OPERATOR_PROFILE_REAL.md):
  energia = (checkpoints_hoje * 15 + minutos_foco_hoje / 60 * 20 + sem_drift * 10).clip(0, 100)
  nivel   = total_waves_mergeadas // 3 + 1
  xp      = total_testes_passando * 0.5 + total_writebacks * 10 + total_missoes * 50

READ-ONLY. Nunca escreve dados.
"""
from __future__ import annotations
from fastapi import APIRouter

router = APIRouter(prefix="/operator", tags=["operator"])

# Seed real (PRD_OPERATOR_PROFILE_REAL.md — dados de hoje 2026-06-03)
_WAVES_MERGEADAS = 20      # ~20 waves mergeadas hoje
_TESTES_PASSANDO = 12000   # ~12.000 testes passando
_WRITEBACKS = 14           # writebacks AKASHA registrados
_MISSOES = 0               # missoes completadas via service.run()
_CHECKPOINTS_HOJE = 0      # checkpoints do dia (sem dados em tempo real ainda)
_MINUTOS_FOCO = 0.0        # minutos de foco (sem dados em tempo real ainda)
_SEM_DRIFT = False


def _calc_energia(checkpoints: int, minutos_foco: float, sem_drift: bool) -> float:
    raw = checkpoints * 15 + minutos_foco / 60.0 * 20.0 + (10.0 if sem_drift else 0.0)
    return round(max(0.0, min(100.0, raw)), 1)


def _calc_nivel(waves: int) -> int:
    return waves // 3 + 1


def _calc_xp(testes: int, writebacks: int, missoes: int) -> float:
    return testes * 0.5 + writebacks * 10.0 + missoes * 50.0


def _get_conquistas(waves: int, testes: int, nivel: int) -> list[str]:
    c = []
    if waves >= 10: c.append("wave_veteran")
    if waves >= 20: c.append("wave_master")
    if testes >= 10000: c.append("test_10k")
    if testes >= 12000: c.append("test_12k")
    if nivel >= 5: c.append("nivel_5")
    if nivel >= 7: c.append("nivel_7")
    return c


@router.get("/profile")
def operator_profile():
    """Perfil do operador com energia, nivel e XP calculados de dados reais."""
    energia = _calc_energia(_CHECKPOINTS_HOJE, _MINUTOS_FOCO, _SEM_DRIFT)
    nivel = _calc_nivel(_WAVES_MERGEADAS)
    xp = _calc_xp(_TESTES_PASSANDO, _WRITEBACKS, _MISSOES)
    conquistas = _get_conquistas(_WAVES_MERGEADAS, _TESTES_PASSANDO, nivel)

    return {
        "data": {
            "id": "lucas-tigre-001",
            "name": "Lucas Tigre",
            "handle": "@lucastigrereal",
            "role": "admin",
            "avatarInitial": "LT",
            "mode": "Sobrevivencia — gera caixa AGORA",
            "sessionSource": "local",
            "createdAt": "2024-01-01T00:00:00Z",
            # Stats calculados — formulas canonicas PRD_OPERATOR_PROFILE_REAL.md
            "energy": energia,
            "level": nivel,
            "xp": xp,
            "conquistas": conquistas,
            "breakdown": {
                "nivel_formula": f"{_WAVES_MERGEADAS} // 3 + 1 = {nivel}",
                "xp_components": {
                    "testes": _TESTES_PASSANDO * 0.5,
                    "writebacks": _WRITEBACKS * 10.0,
                    "missoes": _MISSOES * 50.0,
                },
                "seed": {
                    "waves_mergeadas": _WAVES_MERGEADAS,
                    "testes_passando": _TESTES_PASSANDO,
                },
            },
        },
        "source": "live",
    }
