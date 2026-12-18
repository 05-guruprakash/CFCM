// cfcm-backend/src/ops/ops.dto.ts
import { ClassroomStatus, IssueStatus } from '@prisma/client';
import { IsEnum, IsIn, IsString, MaxLength, MinLength } from 'class-validator';

export class AssignDto {
  @IsString()
  staffId: string;
}

export class RoomStatusDto {
  @IsEnum(ClassroomStatus)
  status: ClassroomStatus;
}

/** Only for the ASSIGNED -> IN_PROGRESS move; resolving goes through ResolveIssueDto + photo upload */
export class TaskStatusDto {
  @IsIn([IssueStatus.IN_PROGRESS])
  status: IssueStatus;
}

export class ResolveIssueDto {
  /** What was actually fixed/changed */
  @IsString() @MinLength(5) @MaxLength(1000)
  notes: string;
}