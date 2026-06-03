import json
import asyncio
import os
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
import httpx
from app.services.live_event_service import build_live_payload

router = APIRouter(tags=["live"])

# OMNIS SSE endpoint — default :8765 (pode ser sobrescrito via env)
OMNIS_SSE_URL = os.environ.get("OMNIS_SSE_URL", "http://127.0.0.1:8765/live/stream")
_OMNIS_SSE_TIMEOUT = 30.0  # segundos para conectar ao OMNIS


@router.get("/live/snapshot")
def snapshot():
    return build_live_payload()


async def _proxy_omnis_sse():
    """Conecta ao SSE do OMNIS e repassa eventos compatíveis com EventSource.onmessage.

    OMNIS emite eventos no formato SSE padrão com 'event: <tipo>'.
    O sseClient.ts do KRATOS usa apenas 'es.onmessage', que só recebe
    eventos SEM tipo específico (tipo "message"). Para garantir que
    TODOS os eventos cheguem ao frontend, o proxy converte:
      event: heartbeat\ndata: {"type":"heartbeat",...}
    → data: {"event":"heartbeat","payload":{"type":"heartbeat",...}}\n\n

    Isso mantém a semântica do evento intacta no JSON e garante compatibilidade
    com o cliente SSE atual sem modificar src/lib/realtime/sseClient.ts.
    """
    async with httpx.AsyncClient(timeout=httpx.Timeout(_OMNIS_SSE_TIMEOUT, read=None)) as client:
        try:
            async with client.stream("GET", OMNIS_SSE_URL) as response:
                if response.status_code != 200:
                    yield f"data: {json.dumps({'event': 'error', 'payload': {'message': f'OMNIS returned {response.status_code}'}})}\n\n"
                    return

                current_event_type: str | None = None
                current_data_lines: list[str] = []

                async for raw_line in response.aiter_lines():
                    line = raw_line.rstrip("\r")

                    if line.startswith("event: "):
                        current_event_type = line[len("event: "):]
                    elif line.startswith("data: "):
                        current_data_lines.append(line[len("data: "):])
                    elif line == "":
                        # Fim do evento SSE — emite payload unificado
                        if current_data_lines:
                            try:
                                payload = json.loads("\n".join(current_data_lines))
                            except json.JSONDecodeError:
                                payload = {"raw": "\n".join(current_data_lines)}

                            # Merge do event_type no payload para compatibilidade onmessage
                            merged = {
                                "event": current_event_type or "message",
                                "payload": payload,
                            }
                            yield f"data: {json.dumps(merged)}\n\n"

                        # Reseta acumuladores
                        current_event_type = None
                        current_data_lines = []
                    else:
                        # Linha SSE que não reconhecemos (campo: valor) — ignora
                        pass
        except httpx.ConnectError:
            yield f"data: {json.dumps({'event': 'error', 'payload': {'message': 'OMNIS SSE unavailable (connection refused)'}})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'event': 'error', 'payload': {'message': str(e)}})}\n\n"


@router.get("/live/stream")
async def stream():
    """Proxy SSE para o OMNIS :8765/live/stream.

    Quando o OMNIS está ativo, repassa eventos em tempo real no formato
    compatível com EventSource.onmessage (sem campo 'event:' explícito,
    tipo embutido no JSON).

    Quando inativo, emite um evento de erro e encerra a stream
    (o frontend SSEClient reconecta automaticamente com backoff).
    """
    return StreamingResponse(
        _proxy_omnis_sse(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )
