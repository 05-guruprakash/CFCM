import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { NotificationType, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface NotifyPayload {
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private prisma: PrismaService) {}

  /** Notify every active user holding one of the given roles. */
  async notifyRoles(roles: Role[], payload: NotifyPayload, excludeUserId?: string) {
    const users = await this.prisma.user.findMany({
      where: { role: { in: roles }, isActive: true, ...(excludeUserId && { id: { not: excludeUserId } }) },
      select: { id: true, deviceToken: true },
    });
    return this.notifyUsers(users.map((u) => u.id), payload);
  }

  async notifyUsers(userIds: string[], payload: NotifyPayload) {
    if (!userIds.length) return;
    await this.prisma.notification.createMany({
      data: userIds.map((userId) => ({
        userId,
        type: payload.type,
        title: payload.title,
        body: payload.body,
        data: payload.data ?? undefined,
      })),
    });
    await this.push(userIds, payload);
  }

  /**
   * Push hook for the mobile app. Notifications are already persisted (the app can poll
   * GET /notifications). Plug FCM / Expo here later, e.g. firebase-admin's sendEachForMulticast().
   */
  private async push(userIds: string[], payload: NotifyPayload) {
    const tokens = await this.prisma.user.findMany({
      where: { id: { in: userIds }, deviceToken: { not: null } },
      select: { deviceToken: true },
    });
    if (tokens.length) {
      this.logger.debug(`[push stub] "${payload.title}" -> ${tokens.length} device(s)`);
    }
  }

  list(userId: string, opts: { unreadOnly?: boolean; take?: number; cursor?: string }) {
    return this.prisma.notification.findMany({
      where: { userId, ...(opts.unreadOnly && { readAt: null }) },
      orderBy: { createdAt: 'desc' },
      take: Math.min(opts.take ?? 30, 100),
      ...(opts.cursor && { cursor: { id: opts.cursor }, skip: 1 }),
    });
  }

  async unreadCount(userId: string) {
    return { count: await this.prisma.notification.count({ where: { userId, readAt: null } }) };
  }

  async markRead(userId: string, id: string) {
    const res = await this.prisma.notification.updateMany({
      where: { id, userId, readAt: null },
      data: { readAt: new Date() },
    });
    if (res.count === 0 && !(await this.prisma.notification.findFirst({ where: { id, userId } }))) {
      throw new NotFoundException('Notification not found');
    }
    return { success: true };
  }

  async markAllRead(userId: string) {
    const res = await this.prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { updated: res.count };
  }
}
