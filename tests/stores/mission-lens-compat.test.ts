import { describe, it, expect } from "bun:test";
import { parseMissionLensPayload } from "../../src/hooks/useMissionLens";

describe("mission lens parser compatibility", () => {
  it("accepts canonical payload when it has minimum canonical signal", () => {
    const raw = {
      source: "mock",
      collector_status: "ok",
      generated_at: "2026-05-31T03:00:00.000Z",
      stale_after_ms: 12_000,
      data: {
        current_mission: {
          title: "OMNIS - Parallel Fabric P2",
          project: "KRATOS Mission Control",
          focus_state: "on_focus",
          drift: { severity: "none" },
        },
        next_action: {
          title: "Revisar worktree",
          rationale: "Maior impacto imediato",
          priority: "high",
        },
        system_pulse: { status: "healthy" },
      },
    };

    const parsed = parseMissionLensPayload(raw);
    expect(parsed).not.toBeNull();
    expect(parsed?.sourceType).toBe("mock");
    expect(parsed?.data?.mission_lens?.current_mission).toBe("OMNIS - Parallel Fabric P2");
    expect(parsed?.data?.next_best_action?.action).toBe("Revisar worktree");
    expect(parsed?.data?.collector_status?.[0]?.status).toBe("healthy");
  });

  it("keeps legacy envelope compatibility and does not swallow it as canonical", () => {
    const raw = {
      source: "real",
      data: {
        mission_lens: {
          current_mission: "Legacy mission",
          phase: "W4",
          status: "running",
        },
        context: {
          focus_state: "on_focus",
        },
      },
      meta: {
        collector: "mission-lens",
      },
    };

    const parsed = parseMissionLensPayload(raw);
    expect(parsed).not.toBeNull();
    expect(parsed?.sourceType).toBe("live");
    expect(parsed?.data?.mission_lens?.status).toBe("running");
    expect(parsed?.data?.collector_status).toBeUndefined();
  });

  it("accepts legacy raw mission lens object (snapshot inner shape)", () => {
    const raw = {
      mission_lens: {
        current_mission: "Inner snapshot mission",
        phase: "W5",
        status: "paused",
      },
      context: {
        focus_state: "off_focus",
      },
    };

    const parsed = parseMissionLensPayload(raw);
    expect(parsed).not.toBeNull();
    expect(parsed?.sourceType).toBe("cache");
    expect(parsed?.data?.mission_lens?.current_mission).toBe("Inner snapshot mission");
    expect(parsed?.data?.context?.focus_state).toBe("off_focus");
  });

  it("rejects malformed payload with no canonical or legacy signal", () => {
    const parsed = parseMissionLensPayload({ source: "real", data: {} });
    expect(parsed).toBeNull();
  });
});
