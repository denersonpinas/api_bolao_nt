import { Router } from 'express';
import { AuthController } from '../controllers/authController';

const router = Router();
const authController = new AuthController();

router.post('/google', (req, res, next) => authController.googleLogin(req, res, next));

export default router;
