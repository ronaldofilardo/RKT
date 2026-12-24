import { logger } from "@/lib/logger";
import type { RallyDetailsWithAttribution } from "@/core/scoring/types";

export function normalizeRallyLength(details: RallyDetailsWithAttribution, rawModalLength?: string | null): number {
  let length = rawModalLength ? (parseInt(rawModalLength, 10) || details.previewBalls) : details.previewBalls;
  if (details.duracao === "opcao_1" && (length <= 0 || length > 4)) length = 3;
  else if (details.duracao === "opcao_2" && (length < 5 || length > 8)) length = 6;
  else if (details.duracao === "opcao_3" && length < 9) length = 10;
  return length;
}

export function mapDetailFlowType(tipo: RallyDetailsWithAttribution["tipo"]): "WINNER" | "FORCED_ERROR" | "UNFORCED_ERROR" {
  // Regra canônica: ACE nunca é cadastrado via modal de detalhes do ponto.
  if (tipo === "winner") return "WINNER";
  return tipo === "erro_forcado" ? "FORCED_ERROR" : "UNFORCED_ERROR";
}

export async function syncPointAudioNote(params: {
  matchId: string;
  pointLogId: string | undefined;
  audio: { blob: Blob; durationMs: number };
  token: string | null;
  uploadAudioNote?: (matchId: string, pointLogId: string, blob: Blob, durationMs: number, token: string) => Promise<unknown>;
  onAudioUploaded?: () => void;
  setError: (msg: string) => void;
}): Promise<void> {
  if (!params.pointLogId || !params.uploadAudioNote || !params.token) {
    logger.warn("[confirmPointDetails] Áudio gravado não pôde ser enviado imediatamente (modo offline ou sem pointLogId)", { matchId: params.matchId });
    params.setError("O ponto foi salvo, mas o áudio da anotação não pôde ser sincronizado no momento (requer conexão ativa).");
    return;
  }
  try {
    await params.uploadAudioNote(params.matchId, params.pointLogId, params.audio.blob, params.audio.durationMs, params.token);
    params.onAudioUploaded?.();
  } catch (err) {
    logger.error("[confirmPointDetails] Falha no upload do áudio da nota:", err);
  }
}
