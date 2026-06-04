/**
 * useMissionExecute — conexão real ao POST /missions/execute via backend KRATOS.
 * useMutation → chama o proxy backend → OMNIS :8765.
 * Ao sucesso: navega para /ilhas/omnis?mission_id=<id> (MissionDetail).
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { apiPost } from "@/lib/api/client";
import {
  MissionLaunchInputSchema,
  MissionLaunchResponseSchema,
  type MissionLaunchInput,
  type MissionLaunchResponse,
} from "../../api-contract/missions.schema";

export interface MissionExecuteError {
  message: string;
  status?: string;
}

async function executeMission(
  payload: MissionLaunchInput
): Promise<MissionLaunchResponse> {
  const parsedInput = MissionLaunchInputSchema.safeParse(payload);
  if (!parsedInput.success) {
    throw new Error("Payload inválido: " + parsedInput.error.message);
  }

  const result = await apiPost("/missions/execute", parsedInput.data);

  if (!result.ok) {
    // OMNIS offline ou erro de proxy
    const raw = result.raw as { error?: string; status?: string } | null;
    const msg = raw?.error ?? "Falha ao executar missão";
    const err: MissionExecuteError = { message: msg, status: raw?.status };
    throw Object.assign(new Error(msg), err);
  }

  const parsed = MissionLaunchResponseSchema.safeParse(result.raw);
  if (!parsed.success) {
    throw new Error("Resposta inválida do OMNIS");
  }
  return parsed.data;
}

export interface UseMissionExecuteResult {
  execute: (payload: MissionLaunchInput) => void;
  data: MissionLaunchResponse | undefined;
  isPending: boolean;
  isError: boolean;
  isSuccess: boolean;
  error: Error | null;
  reset: () => void;
}

export function useMissionExecute(): UseMissionExecuteResult {
  const qc = useQueryClient();
  const router = useRouter();

  const mutation = useMutation<MissionLaunchResponse, Error, MissionLaunchInput>({
    mutationFn: executeMission,
    onSuccess: (data) => {
      // Invalida lista de missões ativas
      void qc.invalidateQueries({ queryKey: ["missions-active"] });
      void qc.invalidateQueries({ queryKey: ["mission-progress", data.mission_id] });

      // Navega para o painel OMNIS com o mission_id na query string
      void router.navigate({
        to: "/ilhas/$islandId",
        params: { islandId: "omnis" },
        search: { mission_id: data.mission_id } as Record<string, string>,
      });
    },
  });

  return {
    execute: (payload: MissionLaunchInput) => mutation.mutate(payload),
    data: mutation.data,
    isPending: mutation.isPending,
    isError: mutation.isError,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: () => mutation.reset(),
  };
}
