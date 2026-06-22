import { Router } from 'express';
import { PredictionController } from '../controllers/predictionController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();
const predictionController = new PredictionController();

router.post(
  '/',
  authenticate,
  (req, res, next) => predictionController.createOrUpdate(req, res, next),
);

export default router;
