// cfcm-backend/src/timetable/timetable.controller.ts
import {
  Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFile, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Role } from '@prisma/client';
import { Auth } from '../common/decorators/auth.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { csvUpload } from '../common/utils/upload.util';
import { CreateTimetableEntryDto, UpdateTimetableEntryDto } from './dto/timetable-entry.dto';
import { TimetableService } from './timetable.service';

@Controller('timetable')
export class TimetableController {
  constructor(private timetable: TimetableService) {}

  /** Read-only: reps, admins, AND students (scoped to their own batch) */
  @Get()
  @Auth(Role.REPRESENTATIVE, Role.ADMIN, Role.STUDENT)
  week(@CurrentUser() user: AuthUser, @Query('classGroupId') cg?: string) {
    return this.timetable.week(user, cg);
  }

  @Get('today')
  @Auth(Role.REPRESENTATIVE, Role.ADMIN, Role.STUDENT)
  today(@CurrentUser() user: AuthUser, @Query('classGroupId') cg?: string) {
    return this.timetable.today(user, cg);
  }

  /** multipart/form-data, field name: file — reps/admins only */
  @Post('upload')
  @Auth(Role.REPRESENTATIVE, Role.ADMIN)
  @UseInterceptors(FileInterceptor('file', csvUpload))
  upload(
    @CurrentUser() user: AuthUser,
    @UploadedFile() file: Express.Multer.File,
    @Query('classGroupId') cg?: string,
  ) {
    return this.timetable.uploadCsv(user, file, cg);
  }

  @Post()
  @Auth(Role.REPRESENTATIVE, Role.ADMIN)
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateTimetableEntryDto, @Query('classGroupId') cg?: string) {
    return this.timetable.create(user, dto, cg);
  }

  @Patch(':id')
  @Auth(Role.REPRESENTATIVE, Role.ADMIN)
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateTimetableEntryDto,
    @Query('classGroupId') cg?: string,
  ) {
    return this.timetable.update(user, id, dto, cg);
  }

  @Delete(':id')
  @Auth(Role.REPRESENTATIVE, Role.ADMIN)
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string, @Query('classGroupId') cg?: string) {
    return this.timetable.remove(user, id, cg);
  }
}