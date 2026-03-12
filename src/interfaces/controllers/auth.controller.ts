import { Controller, Post, Body } from '@nestjs/common';
import { RegisterDto, LoginDto } from '../dtos/auth.dto';
import { AuthService } from '../../app/auth/AuthService';
import { successResponse } from '../../common/helpers/response-format';

@Controller('api')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    const result = await this.authService.register(dto);
    return successResponse(result, 'User registered');
  }

  @Post('login')
  async login(@Body() dto: LoginDto) {
    const result = await this.authService.login(dto);
    return successResponse(result, 'Login successful');
  }
}
