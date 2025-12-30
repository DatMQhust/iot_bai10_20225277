import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() req) {
    const user = await this.authService.validateUser(
      req.username,
      req.password,
    );
    if (!user) {
      throw new UnauthorizedException();
    }
    return this.authService.login(user);
  }

  @Post('device-login')
  async deviceLogin(@Body() req) {
    return this.authService.loginDevice(req.id, req.device_key);
  }

  @Post('register')
  async register(@Body() req) {
    return this.authService.register(req);
  }
}
