// cfcm-backend/src/admin/admin.service.ts
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IssueStatus, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { campusNow } from '../common/utils/time.util';
import { PrismaService } from '../prisma/prisma.service';
import {
  AdminCreateUserDto,
  AdminUpdateUserDto,
  CreateBuildingDto,
  CreateClassGroupDto,
  CreateClassroomDto,
  CreateDepartmentDto,
  CreateFacilityDto,
  UpdateBuildingDto,
  UpdateClassGroupDto,
  UpdateClassroomDto,
  UpdateDepartmentDto,
} from './dto/admin.dto';

const USER_SAFE_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
  classGroup: { include: { department: true } },
} as const;

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService, private config: ConfigService) {}

  // ---------- Dashboard ----------
  async overview() {
    const today = campusNow().date;
    const [rooms, underMaintenance, bookingsToday, openIssues, totalUsers, buildings] =
      await Promise.all([
        this.prisma.classroom.count(),
        this.prisma.classroom.count({ where: { status: 'UNDER_MAINTENANCE' } }),
        this.prisma.booking.count({ where: { date: today, status: 'CONFIRMED' } }),
        this.prisma.maintenanceIssue.count({ where: { status: { in: ['REPORTED', 'ASSIGNED', 'IN_PROGRESS'] } } }),
        this.prisma.user.count({ where: { isActive: true } }),
        this.prisma.building.count(),
      ]);
    return { date: today, rooms, underMaintenance, bookingsToday, openIssues, totalUsers, buildings };
  }

  bookings(date?: string) {
    return this.prisma.booking.findMany({
      where: { date: date ?? campusNow().date },
      include: {
        classroom: { include: { building: true } },
        classGroup: true,
        requestedBy: { select: { id: true, name: true } },
        timetableEntry: true,
      },
      orderBy: { startAt: 'asc' },
    });
  }

  issues(status?: IssueStatus) {
    return this.prisma.maintenanceIssue.findMany({
      where: status ? { status } : undefined,
      include: {
        classroom: { include: { building: true } },
        reportedBy: { select: { id: true, name: true } },
        assignedTo: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ---------- Users ----------
  users() {
    return this.prisma.user.findMany({
      select: USER_SAFE_SELECT,
      orderBy: [{ role: 'asc' }, { name: 'asc' }],
    });
  }

  async createUser(dto: AdminCreateUserDto) {
    const role = dto.role as Role;
    if (!Object.values(Role).includes(role)) throw new BadRequestException('Invalid role');
    if ((role === Role.REPRESENTATIVE || role === Role.STUDENT) && !dto.classGroupId) {
  throw new BadRequestException('classGroupId is required for a representative or a student');
}
    const email = dto.email.toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email } })) {
      throw new ConflictException('Email already registered');
    }
    return this.prisma.user.create({
      data: {
        name: dto.name,
        email,
        role,
        classGroupId: dto.classGroupId,
        passwordHash: await bcrypt.hash(dto.password, 10),
      },
      select: USER_SAFE_SELECT,
    });
  }

  async updateUser(id: string, dto: AdminUpdateUserDto) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    if (dto.classGroupId && user.role !== Role.REPRESENTATIVE) {
      throw new BadRequestException('classGroupId only applies to representatives');
    }
    return this.prisma.user.update({
      where: { id },
      data: { name: dto.name, classGroupId: dto.classGroupId },
      select: USER_SAFE_SELECT,
    });
  }

  async setUserActive(id: string, isActive: boolean) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return this.prisma.user.update({ where: { id }, data: { isActive }, select: USER_SAFE_SELECT });
  }

  async resetPassword(id: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    await this.prisma.user.update({ where: { id }, data: { passwordHash: await bcrypt.hash(password, 10) } });
    return { success: true };
  }

  // ---------- Departments ----------
  departments() {
    return this.prisma.department.findMany({ include: { classGroups: true }, orderBy: { name: 'asc' } });
  }

  createDepartment(dto: CreateDepartmentDto) {
    return this.prisma.department.create({ data: dto });
  }

  async updateDepartment(id: string, dto: UpdateDepartmentDto) {
    const dept = await this.prisma.department.findUnique({ where: { id } });
    if (!dept) throw new NotFoundException('Department not found');
    return this.prisma.department.update({ where: { id }, data: dto });
  }

  async deleteDepartment(id: string) {
    const dept = await this.prisma.department.findUnique({ where: { id }, include: { classGroups: true } });
    if (!dept) throw new NotFoundException('Department not found');
    if (dept.classGroups.length) throw new BadRequestException('Remove its class groups first');
    await this.prisma.department.delete({ where: { id } });
    return { success: true };
  }

  // ---------- Class Groups ----------
  classGroups() {
    return this.prisma.classGroup.findMany({
      include: { department: true, _count: { select: { users: true } } },
      orderBy: [{ department: { name: 'asc' } }, { year: 'asc' }, { section: 'asc' }],
    });
  }

  async createClassGroup(dto: CreateClassGroupDto) {
    const dept = await this.prisma.department.findUnique({ where: { id: dto.departmentId } });
    if (!dept) throw new NotFoundException('Department not found');
    return this.prisma.classGroup.create({ data: dto });
  }

  async updateClassGroup(id: string, dto: UpdateClassGroupDto) {
    const cg = await this.prisma.classGroup.findUnique({ where: { id } });
    if (!cg) throw new NotFoundException('Class group not found');
    return this.prisma.classGroup.update({ where: { id }, data: dto });
  }

  async deleteClassGroup(id: string) {
    const cg = await this.prisma.classGroup.findUnique({ where: { id }, include: { users: true } });
    if (!cg) throw new NotFoundException('Class group not found');
    if (cg.users.length) throw new BadRequestException('Reassign its users first');
    await this.prisma.classGroup.delete({ where: { id } });
    return { success: true };
  }

  // ---------- Buildings ----------
  createBuilding(dto: CreateBuildingDto) {
    return this.prisma.building.create({ data: dto });
  }

  async updateBuilding(id: string, dto: UpdateBuildingDto) {
    const b = await this.prisma.building.findUnique({ where: { id } });
    if (!b) throw new NotFoundException('Building not found');
    return this.prisma.building.update({ where: { id }, data: dto });
  }

  async deleteBuilding(id: string) {
    const b = await this.prisma.building.findUnique({ where: { id }, include: { classrooms: true } });
    if (!b) throw new NotFoundException('Building not found');
    if (b.classrooms.length) throw new BadRequestException('Remove its classrooms first');
    await this.prisma.building.delete({ where: { id } });
    return { success: true };
  }

  // ---------- Facilities ----------
  createFacility(dto: CreateFacilityDto) {
    return this.prisma.facility.create({ data: dto });
  }

  async deleteFacility(id: string) {
    const f = await this.prisma.facility.findUnique({ where: { id } });
    if (!f) throw new NotFoundException('Facility not found');
    await this.prisma.facility.delete({ where: { id } });
    return { success: true };
  }

  // ---------- Classrooms ----------
  async createClassroom(dto: CreateClassroomDto) {
    const building = await this.prisma.building.findUnique({ where: { id: dto.buildingId } });
    if (!building) throw new NotFoundException('Building not found');
    const existing = await this.prisma.classroom.findUnique({
      where: { buildingId_name: { buildingId: dto.buildingId, name: dto.name } },
    });
    if (existing) throw new ConflictException('A classroom with this name already exists in this building');
    return this.prisma.classroom.create({
      data: {
        name: dto.name,
        floor: dto.floor,
        capacity: dto.capacity,
        buildingId: dto.buildingId,
        facilities: dto.facilityIds?.length ? { connect: dto.facilityIds.map((id) => ({ id })) } : undefined,
      },
      include: { building: true, facilities: true },
    });
  }

  async updateClassroom(id: string, dto: UpdateClassroomDto) {
    const room = await this.prisma.classroom.findUnique({ where: { id } });
    if (!room) throw new NotFoundException('Classroom not found');
    return this.prisma.classroom.update({
      where: { id },
      data: {
        name: dto.name,
        floor: dto.floor,
        capacity: dto.capacity,
        facilities: dto.facilityIds ? { set: dto.facilityIds.map((fid) => ({ id: fid })) } : undefined,
      },
      include: { building: true, facilities: true },
    });
  }

  async deleteClassroom(id: string) {
    const room = await this.prisma.classroom.findUnique({
      where: { id },
      include: { bookings: { where: { status: 'CONFIRMED' } } },
    });
    if (!room) throw new NotFoundException('Classroom not found');
    if (room.bookings.length) throw new BadRequestException('Cancel its active bookings first');
    await this.prisma.classroom.delete({ where: { id } });
    return { success: true };
  }

  // ---------- Settings ----------
  settings() {
    return {
      campusUtcOffset: this.config.get<string>('CAMPUS_UTC_OFFSET') ?? '+05:30',
      bookingWindowStart: this.config.get<string>('BOOKING_WINDOW_START') ?? '07:30',
      bookingWindowEnd: this.config.get<string>('BOOKING_WINDOW_END') ?? '18:00',
    };
  }
}