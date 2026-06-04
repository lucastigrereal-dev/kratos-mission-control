"""E2E SSE Live Stream Test — KRATOS Mission Control

Valida que o SSE endpoint /live/stream:
1. Responde com status 200 e Content-Type text/event-stream
2. Emite pelo menos 1 evento em até 15s
3. Eventos contêm estrutura esperada (event + payload)

Não depende de POST /missions/execute — o KRATOS é read-only para missões.
O SSE é um proxy para o OMNIS (:8765/live/stream).
"""

import json
import time
import socket
import pytest


SSE_HOST = "127.0.0.1"
SSE_PORT = 5100
SSE_PATH = "/live/stream"
MAX_WAIT_SECONDS = 15


def _parse_sse_events(raw: str) -> list[dict]:
    """Parse eventos SSE no formato data: {...}."""
    events = []
    for line in raw.splitlines():
        line = line.strip()
        if line.startswith("data: "):
            data = line[len("data: "):]
            try:
                payload = json.loads(data)
                events.append(payload)
            except json.JSONDecodeError:
                events.append({"raw": data})
    return events


@pytest.mark.e2e
def test_sse_endpoint_exists_and_streams():
    """W1 + W3 + W4: SSE endpoint responde e emite eventos."""
    # 1. Abre socket TCP com timeout curto por operação
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.settimeout(5)
    sock.connect((SSE_HOST, SSE_PORT))

    req = (
        f"GET {SSE_PATH} HTTP/1.1\r\n"
        f"Host: {SSE_HOST}:{SSE_PORT}\r\n"
        f"Accept: text/event-stream\r\n"
        f"\r\n"
    )
    sock.sendall(req.encode())

    # 2. Lê headers (timeout 5s)
    buffer = b""
    start = time.time()
    while b"\r\n\r\n" not in buffer and time.time() - start < 5:
        try:
            chunk = sock.recv(4096)
        except socket.timeout:
            break
        if not chunk:
            break
        buffer += chunk

    headers = buffer.split(b"\r\n\r\n", 1)[0].decode("utf-8", errors="replace")
    body = buffer.split(b"\r\n\r\n", 1)[1] if b"\r\n\r\n" in buffer else b""

    assert "HTTP/1.1 200" in headers, f"SSE endpoint não retornou 200: {headers[:200]}"
    assert "text/event-stream" in headers, f"Content-Type inesperado: {headers[:200]}"

    # 3. Lê corpo do stream por até MAX_WAIT_SECONDS
    start = time.time()
    while time.time() - start < MAX_WAIT_SECONDS:
        try:
            sock.settimeout(2)  # timeout curto para não travar
            chunk = sock.recv(4096)
        except socket.timeout:
            continue
        if not chunk:
            break
        body += chunk

        # Verifica se já tem eventos completos (\n\n termina evento SSE)
        if b"\n\n" in body:
            break

    sock.close()

    events = _parse_sse_events(body.decode("utf-8", errors="replace"))

    # 4. Verifica que recebeu pelo menos 1 evento
    assert len(events) > 0, f"Nenhum evento SSE recebido em {MAX_WAIT_SECONDS}s"

    # 5. Verifica estrutura do primeiro evento
    first = events[0]
    assert "event" in first, f"Evento sem campo 'event': {first.keys()}"
    assert "payload" in first, f"Evento sem campo 'payload': {first.keys()}"

    # 6. Logs para diagnóstico
    print(f"\n[SSE E2E] Eventos recebidos: {len(events)}")
    print(f"[SSE E2E] Primeiro evento: {json.dumps(first, indent=2, ensure_ascii=False)}")

    # W4 report flags
    print(f"\n=== SSE E2E REPORT ===")
    print(f"SSE endpoint existe: TRUE")
    print(f"Eventos recebidos: TRUE")
    print(f"Eventos capturados: {len(events)}")
    print(f"======================")
