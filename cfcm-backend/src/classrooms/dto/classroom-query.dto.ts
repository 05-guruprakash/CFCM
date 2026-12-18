import { Transform, Type } from 'class-transformer';
import { IsArray, IsInt, IsOptional, IsString, Matches, Min } from 'class-validator';
import { HHMM_REGEX } from '../../common/utils/time.util';

const csvToArray = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.split(',').filter(Boolean) : value;

export class ClassroomQueryDto {
  @IsOptional() @IsString() buildingId?: string;

  @IsOptional() @Type(() => Number) @IsInt() floor?: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) minCapacity?: number;

  /** comma separated facility ids: ?facilityIds=a,b */
  @IsOptional() @Transform(csvToArray) @IsArray() @IsString({ each: true })
  facilityIds?: string[];
}

export class AvailabilityQueryDto extends ClassroomQueryDto {
  /** YYYY-MM-DD, defaults to today (campus time) */
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) date?: string;

  @Matches(HHMM_REGEX, { message: 'startTime must be HH:mm' }) startTime: string;

  @Matches(HHMM_REGEX, { message: 'endTime must be HH:mm' }) endTime: string;
}
