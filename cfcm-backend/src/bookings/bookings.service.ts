import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  Injectable,
  Logger,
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

type BookingWithRelations = Prisma.BookingGetPayload<{ include: typeof BOOKING_INCLUDE }>;

@Injectable()
export class BookingsService {
  private readonly logger = new Logger(BookingsService.name);

  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
    private config: ConfigService,
  ) {}

  async create(user: AuthUser, dto: CreateBookingDto) {
    if (!user.classGroupId) throw new ForbiddenException('Your account is not linked to a class group');

    // 1. Booking window (any time of day between open and close)
    const now = campusNow();
    const winStart = this.config.get<string>('BOOKING_WINDOW_START') ?? '07:30';
    const winEnd = this.config.get<string>('BOOKING_WINDOW_END') ?? '18:00';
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
    let booking: BookingWithRelations;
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

    // 5. Notify rep (confirmation), faculty (room change), admins + staff
    const period = this.periodLabel(entry);
    const room = `Room ${classroom.name}`;
    const data = { bookingId: booking.id, classroomId: classroom.id, timetableEntryId: entry.id };
    await this.safeNotify(async () => {
      await this.notifications.notifyUsers([user.id], {
        type: 'BOOKING_CREATED',
        title: 'Booking confirmed',
        body: `${room} (${classroom.building.name}) booked for ${period}: ${entry.subject}, ${entry.startTime}-${entry.endTime}`,
        data,
      });
      if (entry.facultyId) {
        await this.notifications.notifyUsers([entry.facultyId], {
          type: 'BOOKING_CREATED',
          title: 'Class room changed',
          body: `${booking.classGroup.name} moved to ${room} (${classroom.building.name}) for ${period}: ${entry.subject}, ${entry.startTime}-${entry.endTime}`,
          data,
        });
      }
      await this.notifications.notifyRoles([Role.ADMIN, Role.STAFF], {
        type: 'BOOKING_CREATED',
        title: 'Classroom booked',
        body: `${booking.classGroup.name} booked ${classroom.building.name} ${classroom.name} for ${entry.startTime}-${entry.endTime} (${entry.subject})`,
        data,
      });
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

    const entry = booking.timetableEntry;
    const period = entry ? this.periodLabel(entry) : 'a period';
    const room = `Room ${booking.classroom.name}`;
    const data = { bookingId: id, classroomId: booking.classroomId };
    await this.safeNotify(async () => {
      await this.notifications.notifyUsers([user.id], {
        type: 'BOOKING_CANCELLED',
        title: 'Booking cancelled',
        body: `${room} (${booking.classroom.building.name}) for ${period} was cancelled`,
        data,
      });
      if (entry?.facultyId) {
        await this.notifications.notifyUsers([entry.facultyId], {
          type: 'BOOKING_CANCELLED',
          title: 'Room change cancelled',
          body: `${booking.classGroup.name} cancelled ${room} (${booking.classroom.building.name}) for ${period}: ${entry.subject}`,
          data,
        });
      }
      await this.notifications.notifyRoles([Role.ADMIN, Role.STAFF], {
        type: 'BOOKING_CANCELLED',
        title: 'Booking cancelled',
        body: `${booking.classGroup.name} cancelled ${booking.classroom.building.name} ${booking.classroom.name} (${entry?.startTime ?? ''}-${entry?.endTime ?? ''})`,
        data,
      });
    });
    return updated;
  }

  private periodLabel(entry: { periodNumber: number | null; startTime: string; endTime: string }) {
    return entry.periodNumber ? `Period ${entry.periodNumber}` : `${entry.startTime}-${entry.endTime}`;
  }

  /** The booking is already saved; a notification failure must not turn it into a 500. */
  private async safeNotify(fn: () => Promise<void>) {
    try {
      await fn();
    } catch (e) {
      this.logger.error(`Notification failed: ${(e as Error).message}`);
    }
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