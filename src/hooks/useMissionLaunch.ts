/**
 * useMissionLaunch — W18-01
 * Hook para lançar uma nova missão via POST /missions/execute.
 * Retorna mutation com estados + função de launch.
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiPost } from "@/lib/api/client";
import {
  MissionLaunchInputSchema,
  MissionLaunchResponseSchema,
  type MissionLaunchInput,
  type MissionLaunchResponse,
} from "../../api-contract/missions.schema";

async function launchMission(payload: MissionLaunchInput): Promise<MissionLaunchResponse | null> {
  const parsedInput = MissionLaunchInputSchema.safeParse(payload);
  if (!parsedInput.success) return null;

  const result = await apiPost("/missions/execute", parsedInput.data);
  if (!result.ok) return null;

  const parsed = MissionLaunchResponseSchema.safeParse(result.raw);
  if (!parsed.success) return null;
  return parsed.data;
}

interface UseMissionLaunchResult {
  launch: (payload: MissionLaunchInput) => void;
  data: MissionLaunchResponse | null | undefined;
  isPending: boolean;
  isError: boolean;
  error: Error | null;
}

export function useMissionLaunch(): UseMissionLaunchResult {
  const qc = useQueryClient();

  const mutation = useMutation<MissionLaunchResponse | null, Error, MissionLaunchInput>({
    mutationFn: launchMission,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["missions-active"] });
    },
  });

  return {
    launch: (payload: MissionLaunchInput) => mutation.mutate(payload),
    data: mutation.data,
    isPending: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
  };
}
