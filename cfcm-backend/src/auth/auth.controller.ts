// cfcm-backend/src/auth/auth.controller.ts
import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { Auth } from '../common/decorators/auth.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterStudentDto } from './dto/register-student.dto';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService, private users: UsersService) {}

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  /** Public self-registration for students */
  @Post('register')
  register(@Body() dto: RegisterStudentDto) {
    return this.auth.registerStudent(dto);
  }

  /** Public: populates the department dropdown on the registration form */
  @Get('departments')
  departments() {
    return this.auth.publicDepartments();
  }

  /** Public: populates the batch dropdown, e.g. ?departmentId=... */
  @Get('classgroups')
  classGroups(@Query('departmentId') departmentId?: string) {
    return this.auth.publicClassGroups(departmentId);
  }

  @Get('me')
  @Auth()
  me(@CurrentUser() user: AuthUser) {
    return this.users.getProfile(user.id);
  }
}