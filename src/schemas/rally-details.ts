import { z } from "zod";
import {
  VencedorSchema,
  RallySituacaoSchema,
  RallyTipoSchema,
  RallyGolpeSchema,
  RallySubtipo1Schema,
  RallySubtipo2Schema,
  RallyEfeitoSchema,
  RallyDirecaoSchema,
  RallyGolpeEspSchema,
  RallyDurationSchema,
  DoublesFormationSchema,
} from "./rally-enums";

/**
 * Pique da bola na meia quadra. `side` (relativo ao sacador DO PONTO) torna a
 * coordenada inequívoca no relatório: `receiver` ⇒ metade do oponente de serverId.
 */
export const CourtZoneSchema = z.object({
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  side: z.enum(["server", "receiver"]),
});
export type CourtZone = z.infer<typeof CourtZoneSchema>;

export const FirstFaultDetailSchema = z.object({
  errorType: z.string().optional(),
  serveEffect: z.string().optional(),
  direction: z.string().optional(),
  courtZone: CourtZoneSchema.optional(),
});
export type FirstFaultDetail = z.infer<typeof FirstFaultDetailSchema>;

export const RallyDetailsSchema = z.object({
  vencedor: VencedorSchema,
  situacao: RallySituacaoSchema,
  tipo: RallyTipoSchema,
  golpe: RallyGolpeSchema,
  direcao: RallyDirecaoSchema.optional(),
  efeito: RallyEfeitoSchema.optional(),
  golpe_esp: RallyGolpeEspSchema.optional(),
  subtipo1: RallySubtipo1Schema.optional(),
  subtipo2: RallySubtipo2Schema.optional(),
  duracao: RallyDurationSchema.optional(),
  doublesFormation: DoublesFormationSchema.optional(),
  previewBalls: z.number().int().min(0),
  rallyLength: z.number().int().min(0).optional(),
  note: z.string().max(500).optional(),
  /** Último pique marcado no ponto (toggle "Pique" no footer) — opcional. */
  courtZone: CourtZoneSchema.optional(),
});
export type RallyDetails = z.infer<typeof RallyDetailsSchema>;

export const PointTypeSchema = z.enum([
  "ACE",
  "WINNER",
  "FORCED_ERROR",
  "UNFORCED_ERROR",
  "DOUBLE_FAULT",
  "FAULT_FIRST",
  "FAULT_SECOND",
]);
export type PointType = z.infer<typeof PointTypeSchema>;
