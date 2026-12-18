import { Injectable } from '@nestjs/common';
import { IssueStatus } from '@prisma/client';
import { campusNow } from '../common/utils/time.util';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async overview() {
    const today = campusNow().date;
    const [rooms, underMaintenance, bookingsToday, openIssues] = await Promise.all([
      this.prisma.classroom.count(),
      this.prisma.classroom.count({ where: { status: 'UNDER_MAINTENANCE' } }),
      this.prisma.booking.count({ where: { date: today, status: 'CONFIRMED' } }),
      this.prisma.maintenanceIssue.count({ where: { status: { in: ['REPORTED', 'ASSIGNED', 'IN_PROGRESS'] } } }),
    ]);
    return { date: today, rooms, underMaintenance, bookingsToday, openIssues };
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
}
