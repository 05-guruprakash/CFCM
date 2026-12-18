import {
  Body, Controller, Get, Param, ParseEnumPipe, Post, Query, UploadedFiles, UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { IssueStatus, Role } from '@prisma/client';
import { Auth } from '../common/decorators/auth.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { issueImageUpload } from '../common/utils/upload.util';
import { CreateIssueDto } from './dto/create-issue.dto';
import { MaintenanceService } from './maintenance.service';

@Controller('maintenance')
@Auth(Role.REPRESENTATIVE)
export class MaintenanceController {
  constructor(private maintenance: MaintenanceService) {}

  /** multipart/form-data: classroomId, title, description, category, priority?, images[] (max 3) */
  @Post()
  @UseInterceptors(FilesInterceptor('images', 3, issueImageUpload))
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateIssueDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.maintenance.create(user, dto, files);
  }

  /** GET /maintenance/mine?status=REPORTED */
  @Get('mine')
  mine(
    @CurrentUser() user: AuthUser,
    @Query('status', new ParseEnumPipe(IssueStatus, { optional: true })) status?: IssueStatus,
  ) {
    return this.maintenance.mine(user, status);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.maintenance.findMine(user, id);
  }
}
