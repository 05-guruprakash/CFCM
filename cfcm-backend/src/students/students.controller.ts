// cfcm-backend/src/students/students.controller.ts
import { Controller, Get } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Auth } from '../common/decorators/auth.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { StudentsService } from './students.service';

@Controller('students')
@Auth(Role.STUDENT)
export class StudentsController {
  constructor(private students: StudentsService) {}

  @Get('me')
  profile(@CurrentUser() user: AuthUser) {
    return this.students.profile(user);
  }

  @Get('today')
  today(@CurrentUser() user: AuthUser) {
    return this.students.today(user);
  }

  @Get('week')
  week(@CurrentUser() user: AuthUser) {
    return this.students.week(user);
  }
}