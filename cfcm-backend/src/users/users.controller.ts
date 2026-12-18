import { Body, Controller, Get, Patch, Post } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Auth } from '../common/decorators/auth.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { CreateUserDto } from './dto/create-user.dto';
import { DeviceTokenDto } from './dto/device-token.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}

  @Get('me')
  @Auth()
  me(@CurrentUser() user: AuthUser) {
    return this.users.getProfile(user.id);
  }

  @Get('me/dashboard')
  @Auth(Role.REPRESENTATIVE)
  representativeDashboard(@CurrentUser() user: AuthUser) {
    return this.users.getRepresentativeDashboard(user);
  }

  /** Mobile app calls this after login so push notifications can reach the device */
  @Patch('me/device-token')
  @Auth()
  setDeviceToken(@CurrentUser() user: AuthUser, @Body() dto: DeviceTokenDto) {
    return this.users.setDeviceToken(user.id, dto.deviceToken);
  }

  @Post()
  @Auth(Role.ADMIN)
  create(@Body() dto: CreateUserDto) {
    return this.users.create(dto);
  }
}
