import {
  Controller,
  Post,
  Body,
  BadRequestException,
  UnauthorizedException,
  UseGuards,
  Req,
} from '@nestjs/common';

import { AuthService } from './auth.service';
import { tokenBlacklist } from './token-blacklist';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() body: any) {
    try {
      const { email, password } = body;

      // ❌ Validate input manually
      if (!email || !password) {
        throw new BadRequestException('Email and password are required');
      }

      // 🔐 Call service
      const result = await this.authService.login(email, password);

      if (!result) {
        throw new UnauthorizedException('Invalid credentials');
      }

      return result;
    } catch (error) {
      // 🧠 rethrow NestJS errors properly
      throw error;
    }
  }
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  logout(@Req() req) {
  const authHeader = req.headers.authorization;

  if (authHeader) {
    const token = authHeader.split(' ')[1];
    tokenBlacklist.add(token);
  }

  return {
    message: 'Logged out successfully',
    user: {
      id: req.user.id,
      role: req.user.role,
    },
  };
 }
}