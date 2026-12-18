import { Module } from '@nestjs/common';
import { FacultyController } from './faculty.controller';
import { TimetableController } from './timetable.controller';
import { TimetableService } from './timetable.service';

@Module({
  controllers: [TimetableController, FacultyController],
  providers: [TimetableService],
  exports: [TimetableService],
})
export class TimetableModule {}