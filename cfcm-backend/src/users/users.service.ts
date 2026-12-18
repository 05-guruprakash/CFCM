import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { IssueStatus, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { AuthUser } from '../common/types/auth-user';
import { campusNow } from '../common/utils/time.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';

const SAFE_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  classGroupId: true,
  isActive: true,
  createdAt: true,
  classGroup: { include: { department: true } },
} as const;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getProfile(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: SAFE_SELECT });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async getRepresentativeDashboard(user: AuthUser) {
    if (!user.classGroupId) throw new ForbiddenException('Your account is not linked to a class group');

    const now = campusNow();
    const currentInstant = new Date();
    const profile = await this.prisma.user.findUnique({
      where: { id: user.id },
      select: SAFE_SELECT,
    });
    if (!profile) throw new NotFoundException('User not found');

    const todayEntries = await this.prisma.timetableEntry.findMany({
      where: { classGroupId: user.classGroupId, dayOfWeek: now.dayOfWeek },
      orderBy: { startTime: 'asc' },
    });
    const todayEntryIds = todayEntries.map((entry) => entry.id);

    const [todayBookings, upcomingBookings, recentComplaints, availableClassrooms, unreadNotifications, openComplaints] =
      await Promise.all([
        todayEntryIds.length
          ? this.prisma.booking.findMany({
              where: {
                classGroupId: user.classGroupId,
                timetableEntryId: { in: todayEntryIds },
                date: now.date,
                status: 'CONFIRMED',
              },
              include: { classroom: { include: { building: true } } },
            })
          : Promise.resolve([]),
        this.prisma.booking.findMany({
          where: { requestedById: user.id, date: { gte: now.date }, status: 'CONFIRMED' },
          include: { classroom: { include: { building: true } }, timetableEntry: true },
          orderBy: [{ date: 'asc' }, { startAt: 'asc' }],
          take: 5,
        }),
        this.prisma.maintenanceIssue.findMany({
          where: { reportedById: user.id },
          include: { classroom: { include: { building: true } } },
          orderBy: { createdAt: 'desc' },
          take: 5,
        }),
        this.prisma.classroom.count({
          where: {
            status: 'AVAILABLE',
            bookings: {
              none: {
                status: 'CONFIRMED',
                startAt: { lte: currentInstant },
                endAt: { gt: currentInstant },
              },
            },
          },
        }),
        this.prisma.notification.count({ where: { userId: user.id, readAt: null } }),
        this.prisma.maintenanceIssue.count({
          where: {
            reportedById: user.id,
            status: { notIn: [IssueStatus.VERIFIED, IssueStatus.REJECTED] },
          },
        }),
      ]);

    const bookingByEntryId = new Map(todayBookings.map((booking) => [booking.timetableEntryId, booking]));
    return {
      profile,
      date: now.date,
      summary: {
        availableClassrooms,
        upcomingBookings: upcomingBookings.length,
        openComplaints,
        unreadNotifications,
      },
      today: {
        timetable: todayEntries.map((entry) => ({
          ...entry,
          booking: bookingByEntryId.get(entry.id) ?? null,
        })),
      },
      upcomingBookings,
      recentComplaints,
    };
  }

  async create(dto: CreateUserDto) {
    if ((dto.role === Role.REPRESENTATIVE || dto.role === Role.STUDENT) && !dto.classGroupId) {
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
        role: dto.role,
        classGroupId: dto.classGroupId,
        passwordHash: await bcrypt.hash(dto.password, 10),
      },
      select: SAFE_SELECT,
    });
  }

  async setDeviceToken(userId: string, deviceToken: string) {
    await this.prisma.user.update({ where: { id: userId }, data: { deviceToken } });
    return { success: true };
  }
}
