import { IsString } from 'class-validator';

export class CreateBookingDto {
  /** The timetable period (today) the rep is booking a room for */
  @IsString()
  timetableEntryId: string;

  @IsString()
  classroomId: string;
}
