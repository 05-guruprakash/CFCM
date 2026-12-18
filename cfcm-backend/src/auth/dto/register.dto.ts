import { Role } from '@prisma/client';
import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString() @MinLength(2) @MaxLength(80)
  name: string;

  @IsEmail()
  email: string;

  @IsString() @MinLength(8) @MaxLength(72)
  password: string;

  /** Public signup can never create ADMIN or STAFF */
  @IsIn([Role.STUDENT, Role.REPRESENTATIVE, Role.FACULTY])
  role: Role;

  @IsOptional() @IsString()
  classGroupId?: string;
}