// cfcm-backend/src/students/students.service.ts
import { ForbiddenException, Injectable } from '@nestjs/common';
import { AuthUser } from '../common/types/auth-user';
import { campusNow } from '../common/utils/time.util';
import { PrismaService } from '../prisma/prisma.service';

const FACULTY_SELECT = { select: { id: true, name: true } } as const;

@Injectable()
export class StudentsService {
  constructor(private prisma: PrismaService) {}

  private requireClassGroup(user: AuthUser): string {
    if (!user.classGroupId) throw new ForbiddenException('Your account is not linked to a batch');
    return user.classGroupId;
  }

  /** The student's batch + department, for a dashboard header */
  async profile(user: AuthUser) {
    const cg = this.requireClassGroup(user);
    return this.prisma.classGroup.findUnique({
      where: { id: cg },
      include: { department: true },
    });
  }

  /** Today's periods for the student's batch, with whichever classroom the rep booked (if any). Read-only. */
  async today(user: AuthUser) {
    const cg = this.requireClassGroup(user);
    const now = campusNow();
    const entries = await this.prisma.timetableEntry.findMany({
      where: { classGroupId: cg, dayOfWeek: now.dayOfWeek },
      include: { facultyUser: FACULTY_SELECT },
      orderBy: { startTime: 'asc' },
    });
    const bookings = await this.prisma.booking.findMany({
      where: { date: now.date, status: 'CONFIRMED', timetableEntryId: { in: entries.map((e) => e.id) } },
      include: { classroom: { include: { building: true } } },
    });
    const byEntry = new Map(bookings.map((b) => [b.timetableEntryId, b]));
    return {
      date: now.date,
      dayOfWeek: now.dayOfWeek,
      entries: entries.map((e) => ({ ...e, booking: byEntry.get(e.id) ?? null })),
    };
  }

  /** Full week's timetable for the batch, read-only */
  week(user: AuthUser) {
    const cg = this.requireClassGroup(user);
    return this.prisma.timetableEntry.findMany({
      where: { classGroupId: cg },
      include: { facultyUser: FACULTY_SELECT },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
  }
}