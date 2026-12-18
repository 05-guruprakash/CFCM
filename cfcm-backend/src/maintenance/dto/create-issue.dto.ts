import { IssueCategory, IssuePriority } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateIssueDto {
  @IsString()
  classroomId: string;

  @IsString() @MinLength(3) @MaxLength(120)
  title: string;

  @IsString() @MinLength(5) @MaxLength(1000)
  description: string;

  @IsEnum(IssueCategory)
  category: IssueCategory;

  /** How urgent the rep thinks it is. Admin can change it later. Defaults to MEDIUM. */
  @IsOptional() @IsEnum(IssuePriority)
  priority?: IssuePriority;
}
