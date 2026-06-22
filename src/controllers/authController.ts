import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/authService';
import { googleAuthSchema } from '../dtos/authDto';

const authService = new AuthService();

export class AuthController {
  async googleLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = googleAuthSchema.safeParse(req.body);

      if (!parsed.success) {
        res.status(400).json({ message: 'Validation error', errors: parsed.error.errors });
        return;
      }

      const { token, user } = await authService.authenticateWithGoogle(parsed.data.credential);

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          picture: user.picture,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
