import { z } from 'zod';

export const ScoreEnvelopeSchema = z.looseObject({
  state: z.record(z.string(), z.any()).optional().nullable(),
  history: z.array(z.record(z.string(), z.any())).optional().nullable(),
});

export type ScoreEnvelope = z.infer<typeof ScoreEnvelopeSchema>;
