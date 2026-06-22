import { Request, Response, NextFunction } from 'express';
import { GameService } from '../services/gameService';

const gameService = new GameService();

export class GameController {
  async getGames(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await gameService.getAllGames(req.user!.userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async syncGames(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await gameService.syncGames();
      res.json({ message: 'Games synchronized successfully' });
    } catch (error) {
      next(error);
    }
  }
}
