import { Request, Response, NextFunction } from 'express';
import { PredictionService } from '../services/predictionService';
import { createPredictionSchema } from '../dtos/predictionDto';

const predictionService = new PredictionService();

export class PredictionController {
  async createOrUpdate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = createPredictionSchema.safeParse(req.body);

      if (!parsed.success) {
        res.status(400).json({ message: 'Validation error', errors: parsed.error.errors });
        return;
      }

      const prediction = await predictionService.createOrUpdate({
        userId: req.user!.userId,
        ...parsed.data,
      });

      res.status(201).json(prediction);
    } catch (error: any) {
      if (error.statusCode) {
        res.status(error.statusCode).json({ message: error.message });
        return;
      }
      next(error);
    }
  }
}
