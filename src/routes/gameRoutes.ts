import { Router } from 'express';
import { GameController } from '../controllers/gameController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();
const gameController = new GameController();

router.get('/', authenticate, (req, res, next) => gameController.getGames(req, res, next));
router.post('/sync', authenticate, (req, res, next) => gameController.syncGames(req, res, next));

export default router;
