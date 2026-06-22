import { Request, Response, NextFunction } from 'express';
import { RankingService } from '../services/rankingService';

const rankingService = new RankingService();

export class RankingController {
  async getRanking(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ranking = await rankingService.getRanking();
      res.json({ ranking });
    } catch (error) {
      next(error);
    }
  }
}
