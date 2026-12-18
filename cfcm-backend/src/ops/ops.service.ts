// cfcm-backend/src/ops/ops.service.ts
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus, ClassroomStatus, IssueStatus, NotificationType, Role } from '@prisma/client';
import { AuthUser } from '../common/types/auth-user';
import { PrismaService } from '../prisma/prisma.service';

const STAFF_ISSUE_INCLUDE = {
  classroom: { include: { building: true } },
  reportedBy: { select: { id: true, name: true } },
} as const;

@Injectable()
export class OpsService {
  constructor(private prisma: PrismaService) {}

  private notify(userId: string, type: NotificationType, title: string, body: string, data?: object) {
    return this.prisma.notification.create({ data: { userId, type, title, body, data } });
  }

  async staffList() {
    const staff = await this.prisma.user.findMany({
      where: { role: Role.STAFF, isActive: true },
      select: {
        id: true,
        name: true,
        email: true,
        _count: {
          select: {
            assignedIssues: { where: { status: { in: [IssueStatus.ASSIGNED, IssueStatus.IN_PROGRESS] } } },
          },
        },
      },
    });
    return staff.map((s) => ({ id: s.id, name: s.name, email: s.email, activeTasks: s._count.assignedIssues }));
  }

  async assign(issueId: string, staffId: string) {
    const issue = await this.prisma.maintenanceIssue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');
    if (issue.status !== IssueStatus.REPORTED && issue.status !== IssueStatus.ASSIGNED) {
      throw new BadRequestException(`Cannot assign an issue that is ${issue.status}`);
    }
    const staff = await this.prisma.user.findFirst({ where: { id: staffId, role: Role.STAFF, isActive: true } });
    if (!staff) throw new NotFoundException('Staff member not found');

    const updated = await this.prisma.maintenanceIssue.update({
      where: { id: issueId },
      data: { assignedToId: staff.id, status: IssueStatus.ASSIGNED },
    });
    await this.notify(staff.id, NotificationType.ISSUE_UPDATED, 'New task assigned', issue.title, { issueId });
    await this.notify(issue.reportedById, NotificationType.ISSUE_UPDATED, 'Your issue was assigned', issue.title, { issueId });
    return updated;
  }

  async verify(issueId: string) {
    const issue = await this.prisma.maintenanceIssue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');
    if (issue.status !== IssueStatus.RESOLVED) throw new BadRequestException('Only resolved issues can be verified');
    const updated = await this.prisma.maintenanceIssue.update({
      where: { id: issueId },
      data: { status: IssueStatus.VERIFIED },
    });
    await this.notify(issue.reportedById, NotificationType.ISSUE_UPDATED, 'Issue verified and closed', issue.title, { issueId });
    return updated;
  }

  async setRoomStatus(id: string, status: ClassroomStatus) {
    const room = await this.prisma.classroom.findUnique({ where: { id } });
    if (!room) throw new NotFoundException('Classroom not found');
    return this.prisma.classroom.update({ where: { id }, data: { status } });
  }

  async adminCancelBooking(id: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id }, include: { classroom: true } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status === BookingStatus.CANCELLED) throw new BadRequestException('Already cancelled');
    const updated = await this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED, cancelledAt: new Date() },
    });
    await this.notify(
      booking.requestedById,
      NotificationType.BOOKING_CANCELLED,
      'Booking cancelled by admin',
      `${booking.classroom.name} on ${booking.date}`,
      { bookingId: id },
    );
    return updated;
  }

  staffTasks(user: AuthUser, history: boolean) {
    return this.prisma.maintenanceIssue.findMany({
      where: {
        assignedToId: user.id,
        status: history
          ? { in: [IssueStatus.RESOLVED, IssueStatus.VERIFIED, IssueStatus.REJECTED] }
          : { in: [IssueStatus.ASSIGNED, IssueStatus.IN_PROGRESS] },
      },
      include: STAFF_ISSUE_INCLUDE,
      orderBy: { updatedAt: 'desc' },
    });
  }

  async staffTaskDetail(user: AuthUser, id: string) {
    const issue = await this.prisma.maintenanceIssue.findFirst({
      where: { id, assignedToId: user.id },
      include: STAFF_ISSUE_INCLUDE,
    });
    if (!issue) throw new NotFoundException('Task not found');
    return issue;
  }

  /** ASSIGNED -> IN_PROGRESS only. RESOLVED must go through resolveTask(). */
  async staffUpdate(user: AuthUser, id: string, status: IssueStatus) {
    const issue = await this.prisma.maintenanceIssue.findUnique({ where: { id } });
    if (!issue) throw new NotFoundException('Task not found');
    if (issue.assignedToId !== user.id) throw new ForbiddenException('This task is not assigned to you');
    if (issue.status !== IssueStatus.ASSIGNED || status !== IssueStatus.IN_PROGRESS) {
      throw new BadRequestException(`Cannot move from ${issue.status} to ${status}`);
    }

    const updated = await this.prisma.maintenanceIssue.update({ where: { id }, data: { status } });
    await this.notify(issue.reportedById, NotificationType.ISSUE_UPDATED, 'Issue update', `${issue.title} is now ${status}`, { issueId: id });
    return updated;
  }

  /** IN_PROGRESS -> RESOLVED. Requires a description of the fix and at least one photo. */
  async resolveTask(user: AuthUser, id: string, notes: string, files: Express.Multer.File[] = []) {
    if (!files.length) throw new BadRequestException('Attach at least one photo of the completed work');

    const issue = await this.prisma.maintenanceIssue.findUnique({ where: { id } });
    if (!issue) throw new NotFoundException('Task not found');
    if (issue.assignedToId !== user.id) throw new ForbiddenException('This task is not assigned to you');
    if (issue.status !== IssueStatus.IN_PROGRESS) {
      throw new BadRequestException(`Cannot resolve an issue that is ${issue.status}. Mark it In Progress first.`);
    }

    const updated = await this.prisma.maintenanceIssue.update({
      where: { id },
      data: {
        status: IssueStatus.RESOLVED,
        resolutionNotes: notes,
        resolutionImageUrls: files.map((f) => `/uploads/resolutions/${f.filename}`),
        resolvedAt: new Date(),
      },
    });

    await this.notify(
      issue.reportedById,
      NotificationType.ISSUE_UPDATED,
      'Issue resolved',
      `${issue.title} has been fixed and is pending verification`,
      { issueId: id },
    );
    return updated;
  }
}