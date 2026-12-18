import { Controller, Get, ParseEnumPipe, Query } from '@nestjs/common';
import { IssueStatus, Role } from '@prisma/client';
import { Auth } from '../common/decorators/auth.decorator';
import { AdminService } from './admin.service';

@Controller('admin')
@Auth(Role.ADMIN)
export class AdminController {
  constructor(private admin: AdminService) {}

  @Get('overview')
  overview() {
    return this.admin.overview();
  }

  @Get('bookings')
  bookings(@Query('date') date?: string) {
    return this.admin.bookings(date);
  }

  @Get('issues')
  issues(@Query('status', new ParseEnumPipe(IssueStatus, { optional: true })) status?: IssueStatus) {
    return this.admin.issues(status);
  }
}
