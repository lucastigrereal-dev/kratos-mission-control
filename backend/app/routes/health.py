from concurrent.futures import ThreadPoolExecutor, TimeoutError as FutureTimeoutError
from fastapi import APIRouter
from app.services import (
    get_system, get_docker, get_git, get_akasha_status, get_qdrant_status, get_omnis_status,
    get_ollama_status, get_publisher_os_status, get_supabase_status, get_redis_status, get_n8n_status,
)

router = APIRouter(tags=["health"])


_CORE_COLLECTORS = {"system", "docker", "git", "akasha", "qdrant", "omnis"}
_EXTERNAL_COLLECTORS = {"ollama", "publisher_os", "supabase", "redis", "n8n"}

_COLLECTORS = [
    ("system", get_system),
    ("docker", get_docker),
    ("git", get_git),
    ("akasha", get_akasha_status),
    ("qdrant", get_qdrant_status),
    ("omnis", get_omnis_status),
    ("ollama", get_ollama_status),
    ("publisher_os", get_publisher_os_status),
    ("supabase", get_supabase_status),
    ("redis", get_redis_status),
    ("n8n", get_n8n_status),
]


def _run_collector(name_fn, timeout_s: float = 8.0):
    """Run a single collector with timeout. Returns (name, result_dict)."""
    name, fn = name_fn
    try:
        with ThreadPoolExecutor(max_workers=1) as pool:
            future = pool.submit(fn)
            result = future.result(timeout=timeout_s)
        status = result.get("collector_status", "unknown")
        return name, {
            "status": status,
            "source": result.get("source", "unknown"),
        }, status
    except FutureTimeoutError:
        return name, {
            "status": "error",
            "source": "timeout",
            "error": f"Collector {name} excedeu {timeout_s}s",
        }, "error"
    except Exception as e:
        return name, {
            "status": "error",
            "source": "exception",
            "error": str(e),
        }, "error"


@router.get("/health")
def health():
    collectors = {}
    core_degraded = []
    core_errors = []
    external_degraded = []
    external_errors = []

    # Parallel execution — all collectors at once, capped by worst timeout
    with ThreadPoolExecutor(max_workers=len(_COLLECTORS)) as pool:
        futures = {pool.submit(_run_collector, item): item[0] for item in _COLLECTORS}
        for future in futures:
            name, data, status = future.result()
            collectors[name] = data
            is_external = name in _EXTERNAL_COLLECTORS
            if status == "degraded":
                (external_degraded if is_external else core_degraded).append(name)
            elif status == "error":
                (external_errors if is_external else core_errors).append(name)

    if core_errors:
        overall = "error"
    elif core_degraded or external_errors:
        overall = "degraded"
    else:
        overall = "ok"

    degraded = core_degraded + external_degraded
    errors = core_errors + external_errors

    return {
        "source": "real",
        "collector_status": overall,
        "data": {
            "status": overall,
            "version": "0.12.0",
            "phase": "0.12 — KRATOS Live Cockpit",
            "project": "kratos-mission-control",
            "mode": "local-first",
            "collectors": collectors,
            "degraded": degraded,
            "errors": errors,
        },
    }


@router.get("/health/full")
def health_full():
    """Comprehensive health check — collectors + Redis + event bus + external services."""
    try:
        from app.services.health_feed_service import get_health_feed
        return get_health_feed()
    except Exception as e:
        return {"overall": "error", "error": str(e)}
