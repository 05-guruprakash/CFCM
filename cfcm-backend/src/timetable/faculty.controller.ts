import { Controller, Get } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Auth } from '../common/decorators/auth.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { TimetableService } from './timetable.service';

@Controller('faculty')
@Auth(Role.FACULTY)
export class FacultyController {
  constructor(private timetable: TimetableService) {}

  @Get('today')
  today(@CurrentUser() user: AuthUser) {
    return this.timetable.facultyToday(user);
  }
}