import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Role } from '@prisma/client';
import { parse } from 'csv-parse/sync';
import { AuthUser } from '../common/types/auth-user';
import { bookingWindow, campusNow, HHMM_REGEX, toMinutes } from '../common/utils/time.util';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTimetableEntryDto, UpdateTimetableEntryDto } from './dto/timetable-entry.dto';

const DAYS: Record<string, number> = {
  MON: 1, MONDAY: 1, TUE: 2, TUESDAY: 2, WED: 3, WEDNESDAY: 3, THU: 4, THURSDAY: 4,
  FRI: 5, FRIDAY: 5, SAT: 6, SATURDAY: 6, SUN: 7, SUNDAY: 7,
};

const FACULTY_SELECT = { select: { id: true, name: true } };

@Injectable()
export class TimetableService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
    private config: ConfigService,
  ) {}

  /** Reps always act on their own class. Admins must say which class via ?classGroupId= */
  private resolveClassGroupId(user: AuthUser, provided?: string): string {
    if (user.role === Role.ADMIN) {
      if (!provided) throw new BadRequestException('classGroupId is required for admin');
      return provided;
    }
    if (!user.classGroupId) throw new ForbiddenException('Your account is not linked to a class group');
    return user.classGroupId;
  }

  private assertTimes(start: string, end: string) {
    if (toMinutes(end) <= toMinutes(start)) throw new BadRequestException('endTime must be after startTime');
  }

  async week(user: AuthUser, classGroupId?: string) {
    const cg = this.resolveClassGroupId(user, classGroupId);
    return this.prisma.timetableEntry.findMany({
      where: { classGroupId: cg },
      include: { facultyUser: FACULTY_SELECT },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
  }

  /** Today's periods + whether each already has a room booked. This powers the rep's home screen. */
  async today(user: AuthUser, classGroupId?: string) {
    const cg = this.resolveClassGroupId(user, classGroupId);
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
      bookingWindow: bookingWindow(
        this.config.get('BOOKING_WINDOW_START') ?? '07:30',
        this.config.get('BOOKING_WINDOW_END') ?? '18:00',
      ),
      entries: entries.map((e) => ({ ...e, booking: byEntry.get(e.id) ?? null })),
    };
  }

  /** Faculty home screen: the periods they teach today and where each class is sitting. */
  async facultyToday(user: AuthUser) {
    const now = campusNow();
    const entries = await this.prisma.timetableEntry.findMany({
      where: { facultyId: user.id, dayOfWeek: now.dayOfWeek },
      include: { classGroup: true },
      orderBy: { startTime: 'asc' },
    });
    const bookings = await this.prisma.booking.findMany({
      where: { date: now.date, status: 'CONFIRMED', timetableEntryId: { in: entries.map((e) => e.id) } },
      include: { classroom: { include: { building: true } } },
    });
    const byEntry = new Map(bookings.map((b) => [b.timetableEntryId, b]));
    return {
      date: now.date,
      entries: entries.map((e) => ({ ...e, booking: byEntry.get(e.id) ?? null })),
    };
  }

  async create(user: AuthUser, dto: CreateTimetableEntryDto, classGroupId?: string) {
    const cg = this.resolveClassGroupId(user, classGroupId);
    this.assertTimes(dto.startTime, dto.endTime);
    const entry = await this.prisma.timetableEntry.create({ data: { ...dto, classGroupId: cg } });
    await this.notifyChange(cg, 'Timetable entry added');
    return entry;
  }

  async update(user: AuthUser, id: string, dto: UpdateTimetableEntryDto, classGroupId?: string) {
    const cg = this.resolveClassGroupId(user, classGroupId);
    const existing = await this.prisma.timetableEntry.findFirst({ where: { id, classGroupId: cg } });
    if (!existing) throw new NotFoundException('Timetable entry not found');
    this.assertTimes(dto.startTime ?? existing.startTime, dto.endTime ?? existing.endTime);
    const entry = await this.prisma.timetableEntry.update({ where: { id }, data: dto });
    await this.notifyChange(cg, 'Timetable entry edited');
    return entry;
  }

  async remove(user: AuthUser, id: string, classGroupId?: string) {
    const cg = this.resolveClassGroupId(user, classGroupId);
    const existing = await this.prisma.timetableEntry.findFirst({ where: { id, classGroupId: cg } });
    if (!existing) throw new NotFoundException('Timetable entry not found');
    await this.prisma.timetableEntry.delete({ where: { id } }); // bookings keep history (FK set null)
    await this.notifyChange(cg, 'Timetable entry removed');
    return { success: true };
  }

  /**
   * CSV upload — REPLACES the class's whole timetable (all-or-nothing).
   * Columns: day, period, startTime, endTime, subject, faculty, strength
   * day = MON..SUN or 1..7. Headers are case-insensitive. period/faculty/strength are optional.
   * The faculty name is linked to a FACULTY user when the names match (case-insensitive).
   */
  async uploadCsv(user: AuthUser, file: Express.Multer.File | undefined, classGroupId?: string) {
    if (!file) throw new BadRequestException('Attach a CSV file in the "file" field');
    const cg = this.resolveClassGroupId(user, classGroupId);

    let records: Record<string, string>[];
    try {
      records = parse(file.buffer, { columns: true, skip_empty_lines: true, trim: true, bom: true });
    } catch (e) {
      throw new BadRequestException(`Could not read CSV: ${(e as Error).message}`);
    }
    if (!records.length) throw new BadRequestException('CSV has no rows');

    const facultyUsers = await this.prisma.user.findMany({
      where: { role: Role.FACULTY, isActive: true },
      select: { id: true, name: true },
    });
    const facultyByName = new Map(facultyUsers.map((f) => [f.name.trim().toLowerCase(), f.id]));
    const unlinkedFaculty = new Set<string>();

    const errors: string[] = [];
    const rows = records.map((raw, i) => {
      const r = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k.trim().toLowerCase(), (v ?? '').trim()]));
      const line = i + 2; // header is line 1
      const dayRaw = (r['day'] ?? '').toUpperCase();
      const dayOfWeek = DAYS[dayRaw] ?? (Number.isInteger(Number(dayRaw)) ? Number(dayRaw) : 0);
      const startTime = this.normTime(r['starttime']);
      const endTime = this.normTime(r['endtime']);
      if (dayOfWeek < 1 || dayOfWeek > 7) errors.push(`Line ${line}: invalid day "${r['day']}"`);
      if (!startTime) errors.push(`Line ${line}: invalid startTime "${r['starttime']}" (use HH:mm)`);
      if (!endTime) errors.push(`Line ${line}: invalid endTime "${r['endtime']}" (use HH:mm)`);
      if (startTime && endTime && toMinutes(endTime) <= toMinutes(startTime)) {
        errors.push(`Line ${line}: endTime must be after startTime`);
      }
      if (!r['subject']) errors.push(`Line ${line}: subject is required`);

      const facultyName = r['faculty'] || null;
      const facultyId = facultyName ? facultyByName.get(facultyName.toLowerCase()) ?? null : null;
      if (facultyName && !facultyId) unlinkedFaculty.add(facultyName);

      return {
        classGroupId: cg,
        dayOfWeek,
        startTime: startTime ?? '',
        endTime: endTime ?? '',
        subject: r['subject'],
        faculty: facultyName,
        facultyId,
        periodNumber: r['period'] ? Number(r['period']) || null : null,
        expectedStrength: r['strength'] ? Number(r['strength']) || null : null,
      };
    });
    if (errors.length) throw new BadRequestException({ message: 'Timetable CSV has errors', errors });

    await this.prisma.$transaction([
      this.prisma.timetableEntry.deleteMany({ where: { classGroupId: cg } }),
      this.prisma.timetableEntry.createMany({ data: rows }),
    ]);
    await this.notifyChange(cg, `Timetable uploaded (${rows.length} periods)`);
    return { imported: rows.length, unlinkedFaculty: [...unlinkedFaculty] };
  }

  private normTime(v?: string): string | null {
    const m = /^(\d{1,2}):(\d{2})$/.exec((v ?? '').trim());
    if (!m) return null;
    const t = `${m[1].padStart(2, '0')}:${m[2]}`;
    return HHMM_REGEX.test(t) ? t : null;
  }

  private async notifyChange(classGroupId: string, title: string) {
    const cg = await this.prisma.classGroup.findUnique({ where: { id: classGroupId } });
    await this.notifications.notifyRoles([Role.ADMIN], {
      type: 'TIMETABLE_UPDATED',
      title,
      body: `${cg?.name ?? 'A class'} timetable was changed`,
      data: { classGroupId },
    });
  }
}