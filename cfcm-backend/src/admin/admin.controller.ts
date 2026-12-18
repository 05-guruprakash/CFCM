// cfcm-backend/src/admin/admin.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseEnumPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { IssueStatus, Role } from '@prisma/client';
import { Auth } from '../common/decorators/auth.decorator';
import { AdminService } from './admin.service';
import {
  AdminCreateUserDto,
  AdminResetPasswordDto,
  AdminUpdateUserDto,
  CreateBuildingDto,
  CreateClassGroupDto,
  CreateClassroomDto,
  CreateDepartmentDto,
  CreateFacilityDto,
  SetUserActiveDto,
  UpdateBuildingDto,
  UpdateClassGroupDto,
  UpdateClassroomDto,
  UpdateDepartmentDto,
} from './dto/admin.dto';

@Controller('admin')
@Auth(Role.ADMIN)
export class AdminController {
  constructor(private admin: AdminService) {}

  // ---------- Dashboard ----------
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

  // ---------- Users ----------
  @Get('users')
  users() {
    return this.admin.users();
  }

  @Post('users')
  createUser(@Body() dto: AdminCreateUserDto) {
    return this.admin.createUser(dto);
  }

  @Patch('users/:id')
  updateUser(@Param('id') id: string, @Body() dto: AdminUpdateUserDto) {
    return this.admin.updateUser(id, dto);
  }

  @Patch('users/:id/active')
  setUserActive(@Param('id') id: string, @Body() dto: SetUserActiveDto) {
    return this.admin.setUserActive(id, dto.isActive);
  }

  @Patch('users/:id/reset-password')
  resetPassword(@Param('id') id: string, @Body() dto: AdminResetPasswordDto) {
    return this.admin.resetPassword(id, dto.password);
  }

  // ---------- Departments ----------
  @Get('departments')
  departments() {
    return this.admin.departments();
  }

  @Post('departments')
  createDepartment(@Body() dto: CreateDepartmentDto) {
    return this.admin.createDepartment(dto);
  }

  @Patch('departments/:id')
  updateDepartment(@Param('id') id: string, @Body() dto: UpdateDepartmentDto) {
    return this.admin.updateDepartment(id, dto);
  }

  @Delete('departments/:id')
  deleteDepartment(@Param('id') id: string) {
    return this.admin.deleteDepartment(id);
  }

  // ---------- Class Groups ----------
  @Get('classgroups')
  classGroups() {
    return this.admin.classGroups();
  }

  @Post('classgroups')
  createClassGroup(@Body() dto: CreateClassGroupDto) {
    return this.admin.createClassGroup(dto);
  }

  @Patch('classgroups/:id')
  updateClassGroup(@Param('id') id: string, @Body() dto: UpdateClassGroupDto) {
    return this.admin.updateClassGroup(id, dto);
  }

  @Delete('classgroups/:id')
  deleteClassGroup(@Param('id') id: string) {
    return this.admin.deleteClassGroup(id);
  }

  // ---------- Buildings ----------
  @Post('buildings')
  createBuilding(@Body() dto: CreateBuildingDto) {
    return this.admin.createBuilding(dto);
  }

  @Patch('buildings/:id')
  updateBuilding(@Param('id') id: string, @Body() dto: UpdateBuildingDto) {
    return this.admin.updateBuilding(id, dto);
  }

  @Delete('buildings/:id')
  deleteBuilding(@Param('id') id: string) {
    return this.admin.deleteBuilding(id);
  }

  // ---------- Facilities ----------
  @Post('facilities')
  createFacility(@Body() dto: CreateFacilityDto) {
    return this.admin.createFacility(dto);
  }

  @Delete('facilities/:id')
  deleteFacility(@Param('id') id: string) {
    return this.admin.deleteFacility(id);
  }

  // ---------- Classrooms (full CRUD; status toggle stays in ops) ----------
  @Post('classrooms')
  createClassroom(@Body() dto: CreateClassroomDto) {
    return this.admin.createClassroom(dto);
  }

  @Patch('classrooms/:id')
  updateClassroom(@Param('id') id: string, @Body() dto: UpdateClassroomDto) {
    return this.admin.updateClassroom(id, dto);
  }

  @Delete('classrooms/:id')
  deleteClassroom(@Param('id') id: string) {
    return this.admin.deleteClassroom(id);
  }

  // ---------- Settings ----------
  @Get('settings')
  settings() {
    return this.admin.settings();
  }
}