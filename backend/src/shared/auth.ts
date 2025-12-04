import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { AuthToken, LambdaEvent } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';
const JWT_EXPIRATION = process.env.JWT_EXPIRATION || '24h';

export class AuthService {
  static generateToken(userId: string, email: string): string {
    return jwt.sign(
      { userId, email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRATION }
    );
  }

  static verifyToken(token: string): AuthToken | null {
    try {
      return jwt.verify(token, JWT_SECRET) as AuthToken;
    } catch (error) {
      return null;
    }
  }

  static async hashPassword(password: string): Promise<string> {
    const rounds = parseInt(process.env.BCRYPT_ROUNDS || '12');
    return bcrypt.hash(password, rounds);
  }

  static async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  static extractTokenFromEvent(event: LambdaEvent): string | null {
    const authHeader = event.headers.Authorization || event.headers.authorization;
    if (!authHeader) return null;
    
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') return null;
    
    return parts[1];
  }

  static getUserFromEvent(event: LambdaEvent): { userId: string; email: string } | null {
    return event.requestContext.authorizer || null;
  }
}