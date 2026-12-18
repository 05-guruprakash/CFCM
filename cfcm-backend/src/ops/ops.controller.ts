// cfcm-backend/src/ops/ops.controller.ts
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Role } from '@prisma/client';
import { Auth } from '../common/decorators/auth.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { resolutionImageUpload } from '../common/utils/upload.util';
import { AssignDto, ResolveIssueDto, RoomStatusDto, TaskStatusDto } from './ops.dto';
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

  @Get('staff/tasks/:id') @Auth(Role.STAFF)
  taskDetail(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.ops.staffTaskDetail(user, id);
  }

  /** ASSIGNED -> IN_PROGRESS only. Resolving requires POST .../resolve with a photo. */
  @Patch('staff/tasks/:id/status') @Auth(Role.STAFF)
  updateTask(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: TaskStatusDto) {
    return this.ops.staffUpdate(user, id, dto.status);
  }

  /** multipart/form-data: notes (required), images[] (1-3, required) */
  @Post('staff/tasks/:id/resolve') @Auth(Role.STAFF)
  @UseInterceptors(FilesInterceptor('images', 3, resolutionImageUpload))
  resolveTask(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: ResolveIssueDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.ops.resolveTask(user, id, dto.notes, files);
  }
}