import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

import { AuthGuard } from '@nestjs/passport';
import { tokenBlacklist } from 'src/auth/token-blacklist';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();

    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException('No token provided');
    }

    const token = authHeader.split(' ')[1];

    // 🔥 IMPORTANT: Check blacklist
    if (tokenBlacklist.has(token)) {
      throw new UnauthorizedException('Token is logged out');
    }

    return super.canActivate(context);
  }
}