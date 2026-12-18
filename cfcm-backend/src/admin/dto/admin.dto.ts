// cfcm-backend/src/admin/dto/admin.dto.ts
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateDepartmentDto {
  @IsString() name: string;
  @IsString() code: string;
}

export class UpdateDepartmentDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() code?: string;
}

export class CreateClassGroupDto {
  @IsString() name: string;
  @Type(() => Number) @IsInt() @Min(1) year: number;
  @IsString() section: string;
  @IsString() departmentId: string;
}

export class UpdateClassGroupDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) year?: number;
  @IsOptional() @IsString() section?: string;
}

export class CreateBuildingDto {
  @IsString() name: string;
  @IsString() code: string;
}

export class UpdateBuildingDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() code?: string;
}

export class CreateFacilityDto {
  @IsString() name: string;
}

export class CreateClassroomDto {
  @IsString() name: string;
  @Type(() => Number) @IsInt() @Min(0) floor: number;
  @Type(() => Number) @IsInt() @Min(1) capacity: number;
  @IsString() buildingId: string;
  @IsOptional() facilityIds?: string[];
}

export class UpdateClassroomDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) floor?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) capacity?: number;
  @IsOptional() facilityIds?: string[];
}

export class SetUserActiveDto {
  @IsBoolean() isActive: boolean;
}

export class AdminUpdateUserDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() classGroupId?: string;
}

export class AdminResetPasswordDto {
  @IsString() @MinLength(8) password: string;
}

export class AdminCreateUserDto {
  @IsString() name: string;
  @IsEmail() email: string;
  @IsString() @MinLength(8) password: string;
  @IsString() role: string; // validated against Role enum in service
  @IsOptional() @IsString() classGroupId?: string;
}