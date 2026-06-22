import { z } from 'zod';

export const createPredictionSchema = z.object({
  gameId: z.string().uuid('gameId must be a valid UUID'),
  homeScore: z.number().int().min(0, 'homeScore must be >= 0'),
  awayScore: z.number().int().min(0, 'awayScore must be >= 0'),
});

export type CreatePredictionDto = z.infer<typeof createPredictionSchema>;
