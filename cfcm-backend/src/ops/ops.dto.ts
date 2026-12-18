import { ClassroomStatus, IssueStatus } from '@prisma/client';
import { IsEnum, IsIn, IsString } from 'class-validator';

export class AssignDto {
  @IsString()
  staffId: string;
}

export class RoomStatusDto {
  @IsEnum(ClassroomStatus)
  status: ClassroomStatus;
}

export class TaskStatusDto {
  @IsIn([IssueStatus.IN_PROGRESS, IssueStatus.RESOLVED])
  status: IssueStatus;
}