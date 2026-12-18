import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { campusNow, toInstant } from '../common/utils/time.util';
import { PrismaService } from '../prisma/prisma.service';
import { AvailabilityQueryDto, ClassroomQueryDto } from './dto/classroom-query.dto';

const INCLUDE = { building: true, facilities: true } satisfies Prisma.ClassroomInclude;

@Injectable()
export class ClassroomsService {
  constructor(private prisma: PrismaService) {}

  private baseWhere(q: ClassroomQueryDto): Prisma.ClassroomWhereInput {
    return {
      ...(q.buildingId && { buildingId: q.buildingId }),
      ...(q.floor !== undefined && { floor: q.floor }),
      ...(q.minCapacity && { capacity: { gte: q.minCapacity } }),
      // room must have ALL requested facilities
      ...(q.facilityIds?.length && {
        AND: q.facilityIds.map((id) => ({ facilities: { some: { id } } })),
      }),
    };
  }

  findAll(q: ClassroomQueryDto) {
    return this.prisma.classroom.findMany({
      where: this.baseWhere(q),
      include: INCLUDE,
      orderBy: [{ building: { name: 'asc' } }, { floor: 'asc' }, { name: 'asc' }],
    });
  }

  async findOne(id: string) {
    const room = await this.prisma.classroom.findUnique({
      where: { id },
      include: {
        ...INCLUDE,
        bookings: {
          where: { status: 'CONFIRMED', date: campusNow().date },
          include: { classGroup: true },
          orderBy: { startAt: 'asc' },
        },
      },
    });
    if (!room) throw new NotFoundException('Classroom not found');
    return room;
  }

  /**
   * Rooms that are free for the whole [startTime, endTime] window.
   * Sorted smallest-sufficient-capacity first, so a class of 40 isn't given a 200 seater.
   */
  async findAvailable(q: AvailabilityQueryDto) {
    const date = q.date ?? campusNow().date;
    const parsedDate = new Date(`${date}T00:00:00.000Z`);
    if (!Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
      throw new BadRequestException('date must be a valid calendar date in YYYY-MM-DD format');
    }
    if (date < campusNow().date) throw new BadRequestException('Past dates cannot be searched for bookings');

    const startAt = toInstant(date, q.startTime);
    const endAt = toInstant(date, q.endTime);
    if (endAt <= startAt) throw new BadRequestException('endTime must be after startTime');
    const weekday = parsedDate.getUTCDay() || 7;

    return this.prisma.classroom.findMany({
      where: {
        ...this.baseWhere(q),
        status: 'AVAILABLE',
        bookings: {
          none: { status: 'CONFIRMED', startAt: { lt: endAt }, endAt: { gt: startAt } },
        },
        timetableEntries: {
          none: {
            dayOfWeek: weekday,
            startTime: { lt: q.endTime },
            endTime: { gt: q.startTime },
          },
        },
      },
      include: INCLUDE,
      orderBy: [{ capacity: 'asc' }, { floor: 'asc' }, { name: 'asc' }],
    });
  }
}
