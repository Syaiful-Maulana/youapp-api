import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { verify } from 'jsonwebtoken';
import { JwtPayload } from '../interfaces/jwt-payload.interface';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    // eslint-disable-next-line
    const req = context.switchToHttp().getRequest() as Request & {
      user?: JwtPayload;
    };

    const auth = req.headers.authorization;

    if (!auth || !auth.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token missing');
    }

    const token = auth.replace('Bearer ', '');

    try {
      const decoded = verify(token, process.env.JWT_SECRET!);

      if (this.isJwtPayload(decoded)) {
        const { id, email, iat, exp } = decoded;
        req.user = { id, email, iat, exp }; // ✅ assign aman
        return true;
      }

      throw new UnauthorizedException('Invalid token payload');
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }

  private isJwtPayload(payload: unknown): payload is JwtPayload {
    return (
      typeof payload === 'object' &&
      payload !== null &&
      'id' in payload &&
      typeof (payload as Record<string, unknown>).id === 'string' &&
      'email' in payload &&
      typeof (payload as Record<string, unknown>).email === 'string'
    );
  }
}
