// ste-exception R-03: schema declarativo canônico dos contratos de partida (Zod);
// acima de 100L por côngruencia — corte não se aplica (registrado no plano STE-DEV §7.5).
import { z } from "zod";
import { flexibleIdValidator } from "./common";
import { PlayerSchema } from "./player";

export const MatchStateSchema = z.enum([
  "SCHEDULED",
  "IN_PROGRESS",
  "FINISHED",
  "CANCELLED",
]);
export type MatchState = z.infer<typeof MatchStateSchema>;

export const MatchFinishReasonSchema = z.enum([
  "COMPLETED",
  "ABANDONED",
  "WALKOVER",
  "INJURY",
  "OUTRO",
]);
export type MatchFinishReason = z.infer<typeof MatchFinishReasonSchema>;

export const MatchFormatSchema = z.enum([
  "BEST_OF_3",
  "BEST_OF_3_MATCH_TB",
  "BEST_OF_3_NO_AD",
  "BEST_OF_5",
  "BEST_OF_5_MATCH_TB",
  "SHORT_SET_2V2_NO_AD",
  "MATCH_TB_10",
  "PRO_SET_8",
]);
export type MatchFormat = z.infer<typeof MatchFormatSchema>;

export const GameScoreSchema = z.object({
  player1: z.number().int().min(0),
  player2: z.number().int().min(0),
  isDeuce: z.boolean().optional(),
  advantage: z.enum(["player1", "player2"]).nullable().optional(),
  secondServe: z.boolean().optional(),
});

export const SetScoreSchema = z.object({
  player1: z.number().int().min(0),
  player2: z.number().int().min(0),
  isTiebreak: z.boolean().optional(),
  tiebreakScore: z
    .object({ player1: z.number().int().min(0), player2: z.number().int().min(0) })
    .nullable()
    .optional(),
});

export const MatchTypeSchema = z.enum(["SINGLES", "DOUBLES"]);
export type MatchType = z.infer<typeof MatchTypeSchema>;

export const MatchEventScopeSchema = z.enum([
  "PUBLIC",
  "PRIVATE_CLUB",
  "PRIVATE_COACH",
  "PRIVATE_PLAYERS",
  "PRIVATE_PERSONAL",
]);
export type MatchEventScope = z.infer<typeof MatchEventScopeSchema>;

export const DoublesArrangementSchema = z.object({
  serveOrder: z.object({
    player1: z.tuple([z.string(), z.string()]),
    player2: z.tuple([z.string(), z.string()]),
  }),
  serveIndex: z.object({
    player1: z.union([z.literal(0), z.literal(1)]),
    player2: z.union([z.literal(0), z.literal(1)]),
  }),
  receiveDeuce: z.object({
    player1: z.string(),
    player2: z.string(),
  }),
});
export type DoublesArrangement = z.infer<typeof DoublesArrangementSchema>;

export const DoublesSetupSchema = z.object({
  version: z.number().int().optional(),
  serveOrder: z.object({
    player1: z.tuple([z.string(), z.string()]),
    player2: z.tuple([z.string(), z.string()]),
  }),
  receiveDeuce: z.object({
    player1: z.string(),
    player2: z.string(),
  }),
  changes: z
    .array(
      z.object({
        afterSet: z.number().int().min(0),
        serveOrder: z.object({
          player1: z.tuple([z.string(), z.string()]),
          player2: z.tuple([z.string(), z.string()]),
        }),
        receiveDeuce: z.object({
          player1: z.string(),
          player2: z.string(),
        }),
        at: z.number().optional(),
      })
    )
    .optional(),
});
export type DoublesSetup = z.infer<typeof DoublesSetupSchema>;

export const ArrangementInputSchema = z.preprocess((val: unknown) => {
  if (val && typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    return {
      ...obj,
      afterSet: obj.afterSet ?? obj.setIndex,
      version: obj.version ?? obj.expectedVersion,
    };
  }
  return val;
}, z.object({
  afterSet: z.number().int().min(0),
  serveOrder: z.object({
    player1: z.tuple([z.string(), z.string()]),
    player2: z.tuple([z.string(), z.string()]),
  }),
  receiveDeuce: z.object({
    player1: z.string(),
    player2: z.string(),
  }),
  version: z.number().int(),
}));
export type ArrangementInput = z.infer<typeof ArrangementInputSchema>;

export const MatchScoreStateSchema = z.object({
  sets: z.array(SetScoreSchema),
  currentGame: GameScoreSchema,
  server: z.enum(["player1", "player2"]),
  isFinished: z.boolean(),
  winner: z.enum(["player1", "player2"]).nullable(),
  setsWon: z
    .object({
      player1: z.number().int().min(0),
      player2: z.number().int().min(0),
    })
    .optional(),
  startedAt: z.number().nullable().optional(),
  secondServe: z.boolean().optional(),
  doubles: DoublesArrangementSchema.optional(),
  /**
   * Histórico detalhado de pontos (com rallyDetails, firstFaultDetail,
   * etc.) gerado pelo ScoringEngine. Persistido junto do estado para
   * alimentar o relatório pós-partida. Opcional pois snapshots legados
   * (e estados criados via edit-score) podem não contê-lo.
   */
  history: z
    .array(
      z.object({
        stateBefore: z.unknown(),
        point: z.unknown(),
      })
    )
    .optional(),
});
export type MatchScoreState = z.infer<typeof MatchScoreStateSchema>;

/**
 * Snapshot persistido pelo fluxo edit-score quando `history` está
 * disponível no cliente (formato `{ state, history }` aceito por
 * `ScoringEngine.fromSerialized`). Quando `history` está ausente, o
 * cliente envia apenas `MatchScoreStateSchema` (legado).
 * Ver `useScoringHandlers.persistence.ts:73` e `engine.state.ts:52`.
 */
export const MatchScoreStateEnvelopeSchema = z.object({
  state: MatchScoreStateSchema,
  history: z
    .array(
      z.object({
        stateBefore: z.unknown(),
        point: z.unknown(),
      })
    )
    .optional(),
});
export type MatchScoreStateEnvelope = z.infer<typeof MatchScoreStateEnvelopeSchema>;

export const MatchSchema = z.object({
  id: flexibleIdValidator,
  format: MatchFormatSchema,
  state: MatchStateSchema,
  matchType: MatchTypeSchema.default("SINGLES"),
  player1: PlayerSchema,
  player2: PlayerSchema,
  player1PartnerId: z.string().nullable().optional(),
  player2PartnerId: z.string().nullable().optional(),
  player1Partner: PlayerSchema.nullable().optional(),
  player2Partner: PlayerSchema.nullable().optional(),
  doublesSetup: DoublesSetupSchema.nullable().optional(),
  scoreState: MatchScoreStateSchema.nullable(),
  scheduledAt: z.coerce.date().nullable(),
  startedAt: z.coerce.date().nullable(),
  finishedAt: z.coerce.date().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});
export type Match = z.infer<typeof MatchSchema>;

export const CreateMatchInputSchema = z
  .object({
    player1Id: z.string().min(1),
    player2Id: z.string().min(1),
    format: MatchFormatSchema,
    matchType: MatchTypeSchema.default("SINGLES").optional(),
    player1PartnerId: z.string().nullish(),
    player2PartnerId: z.string().nullish(),
    sportType: z.string().nullish(),
    courtType: z.string().nullish(),
    nickname: z.string().nullish(),
    visibility: z.string().nullish(),
    openForAnnotation: z.boolean().nullish(),
    ctId: z.string().min(1).nullish(),
    scheduledAt: z.coerce.date().nullish(),
    initialServerId: z.string().min(1).nullish(),
    tournamentName: z.string().nullish(),
    clubName: z.string().nullish(),
    category: z.string().nullish(),
    round: z.string().nullish(),
    roundName: z.string().nullish(),
    bracketType: z.string().nullish(),
    temperature: z.number().nullish(),
    humidity: z.number().nullish(),
    force: z.boolean().optional(),
    details: z.string().nullish(),
    /** true = este registro é um template de partida pública (cartaz no pool). */
    isPublicTemplate: z.boolean().optional().default(false),
    /** true = este registro é um cartaz (template) de qualquer escopo. */
    isTemplate: z.boolean().optional().default(false),
    /** Escopo de visibilidade do cartaz. */
    eventScope: MatchEventScopeSchema.optional().default("PRIVATE_PERSONAL"),
    /** true = esta anotação derivada foi feita pelo treinador designado pelo clube. */
    isOfficialClubAnnotation: z.boolean().optional().default(false),
    /** ID do template público quando este registro é uma anotação derivada. */
    sourceMatchId: z.string().min(1).optional(),
  })
  .refine((data) => {
    if (data.matchType === "DOUBLES") {
      if (!data.player1PartnerId || !data.player2PartnerId) return false;
      const ids = new Set([
        data.player1Id,
        data.player1PartnerId,
        data.player2Id,
        data.player2PartnerId,
      ]);
      return ids.size === 4;
    }
    return data.player1Id !== data.player2Id;
  }, {
    message: "Em partidas de duplas, todos os 4 atletas devem ser distintos e preenchidos; em simples, Jogador 2 deve ser diferente de Jogador 1",
    path: ["player2PartnerId"],
  })
  .superRefine((data, ctx) => {
    if ((data.isPublicTemplate || data.isTemplate) && data.sourceMatchId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["sourceMatchId"],
        message: "Um cartaz (template) não pode ser derivado de outro template",
      });
    }
  });
export type CreateMatchInput = z.infer<typeof CreateMatchInputSchema>;

export const DeleteMatchInputSchema = z.object({
  type: z.enum(['soft', 'hard']),
  reason: z.string().max(500).optional(),
});
export type DeleteMatchInput = z.infer<typeof DeleteMatchInputSchema>;

export const FinishMatchInputSchema = z.object({
  reason: MatchFinishReasonSchema,
  note: z.string().max(500).optional(),
  scoreState: MatchScoreStateSchema.optional(),
  version: z.number().int().optional(),
  // Bug (2026-09-06): campo ausente do schema fazia o Zod descartar
  // silenciosamente o `winnerId` enviado pelo cliente ao finalizar uma
  // partida via "Editar Placar" — o vencedor nunca era persistido no banco
  // (diferente do fluxo de pontuação ao vivo, que grava winnerId
  // corretamente via POST /point). Ver também route.ts, que agora repassa
  // este campo para matchService.finishMatch.
  winnerId: flexibleIdValidator.optional(),
  // true somente quando esta chamada de finalização vem do fluxo
  // "Editar Placar" (retomada de partida interrompida) — instrui o backend
  // a registrar o segmento anterior em MatchScoreEdit antes de sobrescrever
  // o scoreState, para que /report reconstrua a timeline corretamente.
    isManualScoreEdit: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.isManualScoreEdit === true && data.version === undefined) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['version'], message: 'version é obrigatória quando isManualScoreEdit === true' });
    }
  });
export type FinishMatchInput = z.infer<typeof FinishMatchInputSchema>;

export const MatchStateInputSchema = z
  .object({
    state: MatchStateSchema,
    initialServerId: z.string().min(1).optional(),
    doublesSetup: DoublesSetupSchema.nullable().optional(),
    scoreState: z
      .union([MatchScoreStateEnvelopeSchema, MatchScoreStateSchema])
      .optional(),
    version: z.number().int().optional(),
    allowScoreEdit: z.boolean().optional(),
    /**
     * true somente quando a mudança de placar vem do fluxo "Editar Placar"
     * (retomada de partida interrompida). Diferente de um `undo` comum,
     * este flag instrui o backend a preservar o `scoreState` anterior
     * (com seu `history` completo) em `MatchScoreEdit` antes de
     * sobrescrevê-lo, para que a timeline do /report não perca o trecho
     * já anotado antes da correção manual.
     */
    isManualScoreEdit: z.boolean().optional(),
    note: z.string().max(500).optional(),
    /**
     * ID do PointLog a ser anulado atomicamente junto com a transição de
     * estado (usado no fluxo de Undo para evitar discrepâncias entre
     * pointLog e match.scoreState caso haja falha ou conflito de versão).
     */
    voidPointLogId: flexibleIdValidator.optional(),
    voidReason: z.string().trim().max(200).optional(),
    voidLastPoint: z.boolean().optional(),
    isUndo: z.boolean().optional(),
  })
  .refine((data) => data.state !== "SCHEDULED", {
    message: "Não é possível voltar para SCHEDULED via API",
  })
  .superRefine((data, ctx) => {
    if (data.isManualScoreEdit === true && data.version === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["version"],
        message: "version é obrigatória quando isManualScoreEdit === true",
      });
    }
  });
export type MatchStateInput = z.infer<typeof MatchStateInputSchema>;
