import { z } from 'zod';

const ServeIndexValueSchema = z.union([z.literal(0), z.literal(1)]);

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
  serveIndex: z.object({
    player1: ServeIndexValueSchema,
    player2: ServeIndexValueSchema,
  }).optional(),
  receiveDeuce: z.object({
    player1: z.string(),
    player2: z.string(),
  }),
  version: z.number().int(),
}));

export type ArrangementInput = z.infer<typeof ArrangementInputSchema>;
