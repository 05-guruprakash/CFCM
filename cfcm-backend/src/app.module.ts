// cfcm-backend/src/app.module.ts
import { Module } from '@nestjs/common';
import { OpsModule } from './ops/ops.module';
import { ConfigModule } from '@nestjs/config';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { BookingsModule } from './bookings/bookings.module';
import { BuildingsModule } from './buildings/buildings.module';
import { ClassroomsModule } from './classrooms/classrooms.module';
import { DepartmentsModule } from './departments/departments.module';
import { FacilitiesModule } from './facilities/facilities.module';
import { MaintenanceModule } from './maintenance/maintenance.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PrismaModule } from './prisma/prisma.module';
import { StudentsModule } from './students/students.module';
import { TimetableModule } from './timetable/timetable.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    NotificationsModule,
    AuthModule,
    UsersModule,
    DepartmentsModule,
    BuildingsModule,
    FacilitiesModule,
    ClassroomsModule,
    TimetableModule,
    BookingsModule,
    MaintenanceModule,
    AdminModule,
    OpsModule,
    StudentsModule,
  ],
})
export class AppModule {}