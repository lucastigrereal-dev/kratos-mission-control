/**
 * KRATOS API Client — fonte canônica para chamadas HTTP ao backend Python.
 * Todos os hooks que falam com localhost:5100 devem importar daqui.
 *
 * READ-ONLY boundary: KRATOS lê status do OMNIS — NUNCA comanda.
 * apiPost existe apenas para APIs internas do KRATOS, não para o OMNIS.
 *
 * W1-B5: Mock interceptor — VITE_USE_MOCKS=true para desenvolvimento offline.
 * O mock retorna dados sintéticos realistas com source:'mock' implícito.
 */

export const API_BASE: string =
  typeof window !== "undefined"
    ? (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5100")
    : "http://localhost:5100";

/** OMNIS SSE endpoint — conecta direto ao Bus, bypassando proxy KRATOS quebrado */
export const OMNIS_SSE_BASE: string =
  typeof window !== "undefined"
    ? (import.meta.env.VITE_OMNIS_SSE_URL ?? "http://localhost:8765/live/stream")
    : "http://localhost:8765/live/stream";

export const DEFAULT_TIMEOUT_MS = 5_000;

const USE_MOCKS = typeof import.meta !== "undefined" && import.meta.env?.VITE_USE_MOCKS === "true";

export interface FetchResult {
  ok: boolean;
  /** HTTP status code, 0 em caso de timeout/rede */
  status: number;
  /** JSON parsed response, null em caso de erro */
  raw: unknown;
}

// ── Mock data registry — realista, sem dados fake óbvios ──────────────────
// Cada chave é um prefixo de path. O mock mais específico vence.

const MOCK_REGISTRY: Record<string, unknown> = {
  "/mission/lens": {
    contract_version: "mission_lens.v1",
    source: "mock",
    collector_status: "ok",
    generated_at: new Date().toISOString(),
    stale_after_ms: 12_000,
    data: {
      current_mission: {
        title: "OMNIS — Parallel Fabric P2",
        project: "KRATOS Mission Control",
        focus_state: "on_focus",
        focus_drift_minutes: 0,
        confidence: 0.88,
        drift: {
          state: "on_focus",
          severity: "none",
          minutes_out_of_focus: 0,
          reason: "Foco mantido na missão atual",
          recovery_action: { title: "Retomar foco", cta_label: "Retomar agora" },
          should_suggest_checkpoint: false,
        },
      },
      next_action: {
        title: "Revisar worktree kratos-mission-control",
        rationale: "Maior impacto no progresso imediato da wave atual",
        priority: "high",
        source: "mock",
        cta_label: "Fazer isso agora",
      },
      do_not_do: [],
      risks: [],
      deadlines: [],
      checkpoint: {
        available: true,
        label: "Checkpoint W20",
        last_checkpoint_at: new Date(Date.now() - 30 * 60_000).toISOString(),
        resume_hint: "Retomar de Checkpoint W20",
      },
      system_pulse: {
        status: "healthy",
        live_status: "Sistema sem alertas ativos",
        degraded_count: 0,
        critical_count: 0,
      },
      mentor_summary: {
        text: "Foco na missão atual. Evite abrir novas frentes agora.",
        tone: "info",
        urgency: "medium",
      },
      checkpoint_suggestion: {
        should_suggest: false,
        severity: "none",
        reason: "Foco estável",
        trigger: {},
        suggested_checkpoint: null,
        cooldown: { active: false, remaining_minutes: 0 },
      },
    },
  },
  "/live/snapshot": {
    mission_lens: {
      current_mission: "OMNIS — Parallel Fabric P2",
      status: "running",
      focus_state: "Implementando wave-status skill",
    },
    next_best_action: {
      action: "Revisar worktree kratos-mission-control",
      context: "Feature/fase14 tem 7 commits prontos para merge",
    },
    mentor_signals: [],
    context: { focus_state: "Modo Construção" },
  },
  "/live/aurora-insight": {
    insight: "Tigrão, 3 missões ativas no OMNIS. Parallel Fabric P1 100% — P2 iniciando.",
    confidence: 0.82,
    source: "state.json",
  },
  "/live/drift": {
    drift_state: "on-mission",
    minutes_off: 0,
    nudge_message: null,
    original_mission: null,
  },
  "/missions/active": {
    data: [
      {
        mission_id: "mock-m1",
        title: "Parallel Fabric P2 — intelligent layer",
        sector: "Produto & Tecnologia",
        status: "running",
        current_step: "wave-status-skill",
        retry_count: 0,
        max_retries: 3,
        cumulative_cost_usd: 0.0042,
        last_event_type: "step_started",
        last_event_label: "Executando step",
        last_event_at: new Date(Date.now() - 4 * 60_000).toISOString(),
        error_count: 0,
        event_count: 12,
        budget_exceeded: false,
        approval_pending: false,
      },
      {
        mission_id: "mock-m2",
        title: "KR30 — Observabilidade backend",
        sector: "Produto & Tecnologia",
        status: "paused",
        current_step: null,
        retry_count: 1,
        max_retries: 3,
        cumulative_cost_usd: 0.0011,
        last_event_type: "mission_paused",
        last_event_label: "Pausado",
        last_event_at: new Date(Date.now() - 2 * 60 * 60_000).toISOString(),
        error_count: 0,
        event_count: 5,
        budget_exceeded: false,
        approval_pending: false,
      },
    ],
    total: 2,
    source: "live",
    missions_dir: "mock",
  },
  "/omnis/status": {
    version: "0.1.0",
    status: "healthy",
    workflows_registered: 14,
    test_count: 9847,
    last_run_status: "ok",
    memoria: { totalDocs: 20000, totalChunks: 606000 },
  },
  "/omnis/crews": [],
  "/omnis/jobs": { jobs: [], total: 0 },
  "/services": {
    services: [
      { name: "KRATOS Backend", status: "healthy", latency_ms: 12 },
      { name: "OMNIS API", status: "healthy", latency_ms: 18 },
      { name: "Akasha (pgvector)", status: "healthy", latency_ms: 31 },
    ],
  },
  // ── W3: Context mocks (source=mock, VITE_USE_MOCKS=true only) ───────────
  "/context/current": {
    current_app: "Claude Code",
    current_title: "KRATOS Mission Control",
    current_url: "",
    current_domain: "kratos.local",
    project_guess: "KRATOS",
    mission_guess: "Wave execution — Kratos Supreme",
    reason_guess: "Detectado pela janela ativa do Claude Code",
    confidence: 72,
    focus_project_today: "KRATOS",
    on_focus: true,
    focus_drift_minutes: 0,
    drift_minutes: 0,
    active_since: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
    context_switches_today: 3,
    source: "mock",
    collector_status: "offline",
    drift: {
      state: "on_focus",
      severity: "none",
      minutes_out_of_focus: 0,
      reason: "Foco mantido no projeto KRATOS",
      current_app: "Claude Code",
      current_title: "KRATOS Mission Control",
      inferred_project: "KRATOS",
      expected_project: "KRATOS",
      should_suggest_checkpoint: false,
    },
  },
  // ── W2: Projects mocks (source=mock, VITE_USE_MOCKS=true only) ──────────
  "/projects": {
    data: [
      {
        id: "mock-p1",
        name: "KRATOS Mission Control",
        description: "Cockpit pessoal de missão",
        type: "product",
        status: "active",
        phase: "w2",
        priority: "high",
        repo_path: "kratos-mission-control",
        next_action: "Fechar W2 — projects reality",
        deadline: "",
        last_activity: new Date().toISOString(),
        risk_level: "low",
        outputs_count: 3,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: "mock-p2",
        name: "OMNIS Runtime",
        description: "Runtime de agentes autônomos",
        type: "product",
        status: "active",
        phase: "parallel-fabric-p2",
        priority: "high",
        repo_path: "omnis-runtime-bridge",
        next_action: "Wave status skill",
        deadline: "",
        last_activity: new Date(Date.now() - 3600000).toISOString(),
        risk_level: "medium",
        outputs_count: 14,
        created_at: new Date().toISOString(),
        updated_at: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: "mock-p3",
        name: "Instagramas",
        description: "Operação 6 perfis — 2.3M seguidores",
        type: "media",
        status: "active",
        phase: "operacional",
        priority: "critical",
        repo_path: "",
        next_action: "Pipeline publi semana",
        deadline: "",
        last_activity: new Date(Date.now() - 1800000).toISOString(),
        risk_level: "low",
        outputs_count: 28,
        created_at: new Date().toISOString(),
        updated_at: new Date(Date.now() - 1800000).toISOString(),
      },
    ],
    source: "mock",
    source_ts: new Date().toISOString(),
  },
  // ── W1: Tasks mocks (source=mock, VITE_USE_MOCKS=true only) ─────────────
  "/tasks/today": {
    data: [
      {
        id: "mock-t1",
        title: "Fechar W1 — tasks reality",
        project_id: "kratos-mission-control",
        status: "doing",
        priority: "high",
        source: "mock",
        due_date: new Date().toISOString().split("T")[0],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: "mock-t2",
        title: "Corrigir SourceBadge no DashboardView",
        project_id: "kratos-mission-control",
        status: "inbox",
        priority: "medium",
        source: "mock",
        due_date: "",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ],
    source: "mock",
    source_ts: new Date().toISOString(),
  },
  "/tasks": {
    data: [],
    source: "mock",
    source_ts: new Date().toISOString(),
  },
  // ── W10-B1: Marketing Island mocks ───────────────────────────────────────
  "/agencia/queue-summary": {
    data: {
      total: 18,
      por_status: {
        caption_ready: 7,
        needs_asset: 5,
        done: 4,
        cancelled: 2,
      },
      proximo_slot: {
        date: "2026-05-28",
        time: "18:00",
        account: "oinatalrn",
        objective: "engagement",
        status: "caption_ready",
      },
    },
    source: "live",
    queue_path: "mock",
  },
  "/agencia/metrics": {
    source: "mock",
    period: "last_7d",
    accounts: [
      { handle: "lucastigrereal", followers: 690_000, reach: 41_200, engagement_pct: 4.8 },
      { handle: "oinatalrn", followers: 630_000, reach: 37_800, engagement_pct: 5.1 },
      { handle: "agenteviajabrasil", followers: 452_000, reach: 28_400, engagement_pct: 4.3 },
      { handle: "afamiliatigrereal", followers: 320_000, reach: 19_600, engagement_pct: 3.9 },
      { handle: "oquecomernatalrn", followers: 249_000, reach: 17_800, engagement_pct: 5.6 },
      { handle: "natalaivoueu", followers: 240_000, reach: 15_200, engagement_pct: 4.7 },
    ],
    total_followers: 2_581_000,
    total_reach_7d: 160_000,
    avg_engagement_pct: 4.7,
    posts_published_7d: 14,
  },
  // ── W18-01: Mission launch mock ─────────────────────────────────────────────
  "/missions/execute": {
    mission_id: `mock-launch-${Date.now()}`,
    title: "Missão simulada via KRATOS",
    status: "running",
    estimated_cost_usd: 0.0035,
    roi_score: 0.72,
    dry_run: true,
    launched_at: new Date().toISOString(),
  },
  // ── S2: Economic Brain dashboard mock
  "/economic-brain/dashboard": {
    generated_at: new Date().toISOString(),
    source: "mock",
    roi_avg_7d: 1.42,
    cost_week: {
      period: "week",
      total_usd: 0.0847,
    },
    top3_expensive: [
      { mission_id: "mock-m1", total_usd: 0.0042 },
      { mission_id: "mock-m2", total_usd: 0.0011 },
      { mission_id: "mock-m3", total_usd: 0.0008 },
    ],
    top3_profitable: [
      { mission_id: "mock-m1", roi: 2.14 },
      { mission_id: "mock-m4", roi: 1.85 },
      { mission_id: "mock-m2", roi: 1.33 },
    ],
  },
  // ── W18-02: Mission progress mocks ──────────────────────────────────────────
  "/missions/mock-m1/progress": {
    mission_id: "mock-m1",
    status: "running",
    current_step_id: "wave-status-skill",
    steps: [
      { step_id: "plan", label: "Planejar", status: "done", progress_pct: 100 },
      { step_id: "wave-status-skill", label: "Executar wave-status", status: "running", progress_pct: 45, started_at: new Date(Date.now() - 2 * 60_000).toISOString() },
      { step_id: "test", label: "Testar", status: "pending", progress_pct: 0 },
      { step_id: "deploy", label: "Deploy", status: "pending", progress_pct: 0 },
    ],
    cumulative_cost_usd: 0.0042,
    score_reflection: 0.78,
    started_at: new Date(Date.now() - 5 * 60_000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  "/missions/mock-m2/progress": {
    mission_id: "mock-m2",
    status: "paused",
    current_step_id: null,
    steps: [
      { step_id: "obs", label: "Observar", status: "done", progress_pct: 100 },
      { step_id: "fix", label: "Corrigir", status: "failed", progress_pct: 30, started_at: new Date(Date.now() - 120 * 60_000).toISOString() },
    ],
    cumulative_cost_usd: 0.0011,
    score_reflection: 0.35,
    started_at: new Date(Date.now() - 3 * 60 * 60_000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 60 * 60_000).toISOString(),
  },
};

/** Finds best-match mock for a given path (most specific prefix wins). */
function findMock(path: string): unknown | undefined {
  // Strip query string for matching
  const cleanPath = path.split("?")[0];
  // Find longest matching key
  const key = Object.keys(MOCK_REGISTRY)
    .filter((k) => cleanPath.startsWith(k))
    .sort((a, b) => b.length - a.length)[0];
  return key ? MOCK_REGISTRY[key] : undefined;
}

/**
 * GET request ao backend Python do KRATOS.
 * Retorna `{ ok, status, raw }` — o caller faz o parse Zod.
 * Nunca lança exceção — requests com falha retornam `{ ok: false, raw: null }`.
 */
export async function apiGet(path: string, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<FetchResult> {
  // W1-B5: Mock mode shortcut
  if (USE_MOCKS) {
    const mock = findMock(path);
    if (mock !== undefined) {
      return { ok: true, status: 200, raw: mock };
    }
    // No mock registered → return empty ok so hooks show EmptyState
    return { ok: true, status: 200, raw: null };
  }

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return { ok: false, status: res.status, raw: null };
    const raw: unknown = await res.json();
    return { ok: true, status: res.status, raw };
  } catch {
    return { ok: false, status: 0, raw: null };
  }
}

/**
 * POST request — para endpoints de mutação futuros.
 * ATENÇÃO: não usar para endpoints OMNIS. KRATOS não comanda OMNIS.
 */
export async function apiPost<B = unknown>(
  path: string,
  body: B,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<FetchResult> {
  // W18-01: Mock mode shortcut for POST
  if (USE_MOCKS) {
    const mock = findMock(path);
    if (mock !== undefined) {
      return { ok: true, status: 200, raw: mock };
    }
  }

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return { ok: false, status: res.status, raw: null };
    const raw: unknown = await res.json();
    return { ok: true, status: res.status, raw };
  } catch {
    return { ok: false, status: 0, raw: null };
  }
}
