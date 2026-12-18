import { Injectable, NotFoundException } from '@nestjs/common';
import { IssueStatus, Prisma, Role } from '@prisma/client';
import { AuthUser } from '../common/types/auth-user';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateIssueDto } from './dto/create-issue.dto';

const ISSUE_INCLUDE = {
  classroom: { include: { building: true } },
  reportedBy: { select: { id: true, name: true } },
  assignedTo: { select: { id: true, name: true } },
} satisfies Prisma.MaintenanceIssueInclude;

@Injectable()
export class MaintenanceService {
  constructor(private prisma: PrismaService, private notifications: NotificationsService) {}

  async create(user: AuthUser, dto: CreateIssueDto, files: Express.Multer.File[] = []) {
    const classroom = await this.prisma.classroom.findUnique({
      where: { id: dto.classroomId },
      include: { building: true },
    });
    if (!classroom) throw new NotFoundException('Classroom not found');

    const issue = await this.prisma.maintenanceIssue.create({
      data: {
        classroomId: dto.classroomId,
        reportedById: user.id,
        title: dto.title,
        description: dto.description,
        category: dto.category,
        priority: dto.priority ?? 'MEDIUM',
        imageUrls: files.map((f) => `/uploads/issues/${f.filename}`),
      },
      include: ISSUE_INCLUDE,
    });

    // Shows up on the admin dashboard (GET /admin/issues) + admin notification
    await this.notifications.notifyRoles([Role.ADMIN], {
      type: 'ISSUE_REPORTED',
      title: `New issue: ${issue.title}`,
      body: `${issue.category} · ${classroom.building.name} ${classroom.name} · ${issue.priority} · by ${user.name}`,
      data: { issueId: issue.id, classroomId: classroom.id },
    });

    return issue;
  }

  mine(user: AuthUser, status?: IssueStatus) {
    return this.prisma.maintenanceIssue.findMany({
      where: { reportedById: user.id, ...(status && { status }) },
      include: ISSUE_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findMine(user: AuthUser, id: string) {
    const issue = await this.prisma.maintenanceIssue.findFirst({
      where: { id, reportedById: user.id },
      include: ISSUE_INCLUDE,
    });
    if (!issue) throw new NotFoundException('Issue not found');
    return issue;
  }
}
