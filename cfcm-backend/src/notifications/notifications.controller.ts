import { Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { Auth } from '../common/decorators/auth.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@Auth()
export class NotificationsController {
  constructor(private notifications: NotificationsService) {}

  /** GET /notifications?unread=true&take=30&cursor=<lastId> */
  @Get()
  list(
    @CurrentUser() user: AuthUser,
    @Query('unread') unread?: string,
    @Query('take') take?: string,
    @Query('cursor') cursor?: string,
  ) {
    return this.notifications.list(user.id, {
      unreadOnly: unread === 'true',
      take: take ? Number(take) : undefined,
      cursor,
    });
  }

  @Get('unread-count')
  unreadCount(@CurrentUser() user: AuthUser) {
    return this.notifications.unreadCount(user.id);
  }

  @Patch('read-all')
  readAll(@CurrentUser() user: AuthUser) {
    return this.notifications.markAllRead(user.id);
  }

  @Patch(':id/read')
  markRead(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.notifications.markRead(user.id, id);
  }
}
