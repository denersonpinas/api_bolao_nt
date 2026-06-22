import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { userRepository } from '../repositories/userRepository';
import { User } from '../entities/User';

const googleClient = new OAuth2Client(env.google.clientId);

export interface TokenPayload {
  userId: string;
  email: string;
}

export class AuthService {
  async authenticateWithGoogle(credential: string): Promise<{ token: string; user: User }> {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: env.google.clientId,
    });

    const payload = ticket.getPayload();

    if (!payload?.sub || !payload.email) {
      throw new Error('Invalid Google token payload');
    }

    const user = await userRepository.upsertFromGoogle({
      googleId: payload.sub,
      name: payload.name ?? '',
      email: payload.email,
      picture: payload.picture ?? '',
    });

    const token = this.generateToken(user);

    return { token, user };
  }

  generateToken(user: User): string {
    return jwt.sign(
      { userId: user.id, email: user.email } satisfies TokenPayload,
      env.jwt.secret,
      { expiresIn: env.jwt.expiresIn } as jwt.SignOptions,
    );
  }

  verifyToken(token: string): TokenPayload {
    return jwt.verify(token, env.jwt.secret) as TokenPayload;
  }
}
