import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, Role } from '@prisma/client';
import { AuthUser } from '../common/types/auth-user';
import { campusNow, toInstant, toMinutes } from '../common/utils/time.util';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

const BOOKING_INCLUDE = {
  classroom: { include: { building: true } },
  timetableEntry: true,
  classGroup: true,
} satisfies Prisma.BookingInclude;

@Injectable()
export class BookingsService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
    private config: ConfigService,
  ) {}

  async create(user: AuthUser, dto: CreateBookingDto) {
    if (!user.classGroupId) throw new ForbiddenException('Your account is not linked to a class group');

    // 1. Morning window rule
    const now = campusNow();
    const winStart = this.config.get<string>('BOOKING_WINDOW_START') ?? '06:00';
    const winEnd = this.config.get<string>('BOOKING_WINDOW_END') ?? '10:00';
    if (now.minutes < toMinutes(winStart) || now.minutes >= toMinutes(winEnd)) {
      throw new BadRequestException(`Classrooms can only be booked between ${winStart} and ${winEnd}`);
    }

    // 2. The period must be one of this class's periods, scheduled for today, and not over
    const entry = await this.prisma.timetableEntry.findUnique({ where: { id: dto.timetableEntryId } });
    if (!entry || entry.classGroupId !== user.classGroupId) throw new NotFoundException('Timetable period not found');
    if (entry.dayOfWeek !== now.dayOfWeek) throw new BadRequestException('This period is not scheduled for today');
    if (toMinutes(entry.endTime) <= now.minutes) throw new BadRequestException('This period has already ended');
    if (entry.classroomId) {
      throw new ConflictException('This timetable period already has an assigned classroom');
    }

    // 3. Classroom checks
    const classroom = await this.prisma.classroom.findUnique({
      where: { id: dto.classroomId },
      include: { building: true },
    });
    if (!classroom) throw new NotFoundException('Classroom not found');
    if (classroom.status !== 'AVAILABLE') throw new BadRequestException('Classroom is under maintenance');
    if (entry.expectedStrength && classroom.capacity < entry.expectedStrength) {
      throw new BadRequestException(
        `Classroom capacity (${classroom.capacity}) is less than the class strength (${entry.expectedStrength})`,
      );
    }

    const timetableConflict = await this.prisma.timetableEntry.findFirst({
      where: {
        classroomId: classroom.id,
        dayOfWeek: now.dayOfWeek,
        startTime: { lt: entry.endTime },
        endTime: { gt: entry.startTime },
      },
      select: { id: true },
    });
    if (timetableConflict) {
      throw new ConflictException('This classroom is occupied by a timetable entry during this period');
    }

    const startAt = toInstant(now.date, entry.startTime);
    const endAt = toInstant(now.date, entry.endTime);

    // 4. Conflict-safe create (serializable transaction + DB exclusion constraint as safety net)
    let booking;
    try {
      booking = await this.prisma.$transaction(
        async (tx) => {
          const duplicate = await tx.booking.findFirst({
            where: { timetableEntryId: entry.id, date: now.date, status: 'CONFIRMED' },
          });
          if (duplicate) {
            throw new ConflictException('A classroom is already booked for this period. Cancel it first to change rooms.');
          }
          const clash = await tx.booking.findFirst({
            where: { classroomId: classroom.id, status: 'CONFIRMED', startAt: { lt: endAt }, endAt: { gt: startAt } },
          });
          if (clash) throw new ConflictException('This classroom is already booked for an overlapping time');

          return tx.booking.create({
            data: {
              classroomId: classroom.id,
              classGroupId: user.classGroupId!,
              requestedById: user.id,
              timetableEntryId: entry.id,
              date: now.date,
              startAt,
              endAt,
            },
            include: BOOKING_INCLUDE,
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (e) {
      throw this.mapDbError(e);
    }

    // 5. Tell admins + staff so every dashboard reflects it
    await this.notifications.notifyRoles([Role.ADMIN, Role.STAFF], {
      type: 'BOOKING_CREATED',
      title: 'Classroom booked',
      body: `${booking.classGroup.name} booked ${classroom.building.name} ${classroom.name} for ${entry.startTime}-${entry.endTime} (${entry.subject})`,
      data: { bookingId: booking.id, classroomId: classroom.id },
    });

    return booking;
  }

  /** The rep's bookings for a date (default: today) */
  mine(user: AuthUser, date?: string) {
    return this.prisma.booking.findMany({
      where: { requestedById: user.id, date: date ?? campusNow().date },
      include: BOOKING_INCLUDE,
      orderBy: { startAt: 'asc' },
    });
  }

  async cancel(user: AuthUser, id: string) {
    const booking = await this.prisma.booking.findFirst({
      where: { id, requestedById: user.id },
      include: BOOKING_INCLUDE,
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status === 'CANCELLED') throw new BadRequestException('Booking is already cancelled');
    if (booking.startAt <= new Date()) throw new BadRequestException('This period has already started');

    const updated = await this.prisma.booking.update({
      where: { id },
      data: { status: 'CANCELLED', cancelledAt: new Date() },
      include: BOOKING_INCLUDE,
    });

    await this.notifications.notifyRoles([Role.ADMIN, Role.STAFF], {
      type: 'BOOKING_CANCELLED',
      title: 'Booking cancelled',
      body: `${booking.classGroup.name} cancelled ${booking.classroom.building.name} ${booking.classroom.name} (${booking.timetableEntry?.startTime ?? ''}-${booking.timetableEntry?.endTime ?? ''})`,
      data: { bookingId: id, classroomId: booking.classroomId },
    });
    return updated;
  }

  private mapDbError(e: unknown): Error {
    if (e instanceof HttpException) return e;
    const msg = (e as Error)?.message ?? '';
    // P2034 = serialization failure (two people booked at the same instant)
    if ((e as any)?.code === 'P2034' || msg.includes('booking_no_overlap')) {
      return new ConflictException('This classroom was just booked by someone else. Please pick another.');
    }
    return e as Error;
  }
}
