import { Router } from 'express';
import { RankingController } from '../controllers/rankingController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();
const rankingController = new RankingController();

router.get(
  '/',
  authenticate,
  (req, res, next) => rankingController.getRanking(req, res, next),
);

export default router;
