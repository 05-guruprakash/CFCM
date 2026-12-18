// cfcm-backend/src/auth/dto/register-student.dto.ts
import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterStudentDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  /** The batch (ClassGroup) id, picked from GET /auth/classgroups */
  @IsString()
  classGroupId: string;
}