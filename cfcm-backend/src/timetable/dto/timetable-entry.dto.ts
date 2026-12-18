import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Matches, Max, Min } from 'class-validator';
import { HHMM_REGEX } from '../../common/utils/time.util';

export class CreateTimetableEntryDto {
  /** 1 = Monday ... 7 = Sunday */
  @Type(() => Number) @IsInt() @Min(1) @Max(7)
  dayOfWeek: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(20)
  periodNumber?: number;

  @Matches(HHMM_REGEX, { message: 'startTime must be HH:mm (24h)' })
  startTime: string;

  @Matches(HHMM_REGEX, { message: 'endTime must be HH:mm (24h)' })
  endTime: string;

  @IsString()
  subject: string;

  @IsOptional() @IsString()
  faculty?: string;

  /** Number of students expected; used to check room capacity when booking */
  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  expectedStrength?: number;
}

export class UpdateTimetableEntryDto extends PartialType(CreateTimetableEntryDto) {}
