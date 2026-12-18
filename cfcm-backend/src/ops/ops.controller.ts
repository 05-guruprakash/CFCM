import { Body, Controller, Delete, Get, Param, Patch, Query } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Auth } from '../common/decorators/auth.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { AssignDto, RoomStatusDto, TaskStatusDto } from './ops.dto';
import { OpsService } from './ops.service';

@Controller()
export class OpsController {
  constructor(private ops: OpsService) {}

  @Get('admin/staff') @Auth(Role.ADMIN)
  staff() {
    return this.ops.staffList();
  }

  @Patch('admin/issues/:id/assign') @Auth(Role.ADMIN)
  assign(@Param('id') id: string, @Body() dto: AssignDto) {
    return this.ops.assign(id, dto.staffId);
  }

  @Patch('admin/issues/:id/verify') @Auth(Role.ADMIN)
  verify(@Param('id') id: string) {
    return this.ops.verify(id);
  }

  @Patch('admin/classrooms/:id/status') @Auth(Role.ADMIN)
  roomStatus(@Param('id') id: string, @Body() dto: RoomStatusDto) {
    return this.ops.setRoomStatus(id, dto.status);
  }

  @Delete('admin/bookings/:id') @Auth(Role.ADMIN)
  cancelBooking(@Param('id') id: string) {
    return this.ops.adminCancelBooking(id);
  }

  /** GET /staff/tasks?history=true for finished ones */
  @Get('staff/tasks') @Auth(Role.STAFF)
  tasks(@CurrentUser() user: AuthUser, @Query('history') history?: string) {
    return this.ops.staffTasks(user, history === 'true');
  }

  @Patch('staff/tasks/:id/status') @Auth(Role.STAFF)
  updateTask(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: TaskStatusDto) {
    return this.ops.staffUpdate(user, id, dto.status);
  }
}