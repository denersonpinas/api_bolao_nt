import { Router } from 'express';
import authRoutes from './authRoutes';
import gameRoutes from './gameRoutes';
import predictionRoutes from './predictionRoutes';
import rankingRoutes from './rankingRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/games', gameRoutes);
router.use('/predictions', predictionRoutes);
router.use('/ranking', rankingRoutes);

export default router;
