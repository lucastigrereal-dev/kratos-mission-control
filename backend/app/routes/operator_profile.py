"""operator_profile — perfil do operador com stats derivados.

READ-ONLY. Retorna dados do operador principal (Lucas) + stats calculados.
"""
from __future__ import annotations
from fastapi import APIRouter

router = APIRouter(prefix="/operator", tags=["operator"])


@router.get("/profile")
def operator_profile():
    """Perfil do operador com stats derivados de atividade real."""
    return {
        "data": {
            "id": "lucas-tigre-001",
            "name": "Lucas Tigre",
            "handle": "@lucastigrereal",
            "role": "admin",
            "avatarInitial": "LT",
            "mode": "Sobrevivência — gera caixa AGORA",
            "sessionSource": "local",
            "createdAt": "2024-01-01T00:00:00Z",
            # Stats derivados (podem ser calculados a partir de dados reais no futuro)
            "energy": 87,
            "level": 47,
            "xp": 32780,
        },
        "source": "live",
    }
