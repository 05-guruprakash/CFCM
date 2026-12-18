// cfcm-backend/src/auth/auth.service.ts
import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterStudentDto } from './dto/register-student.dto';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
      include: { classGroup: true },
    });
    if (!user || !user.isActive || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const accessToken = await this.jwt.signAsync({ sub: user.id, role: user.role });
    const { passwordHash, ...safeUser } = user;
    return { accessToken, user: safeUser };
  }

  /**
   * Public self-registration — STUDENT only. Reps/Staff/Faculty/Admin are still
   * created by an admin (POST /users), unchanged.
   */
  async registerStudent(dto: RegisterStudentDto) {
    const classGroup = await this.prisma.classGroup.findUnique({
      where: { id: dto.classGroupId },
      include: { department: true },
    });
    if (!classGroup) throw new NotFoundException('Selected batch not found');

    const email = dto.email.toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email } })) {
      throw new ConflictException('Email already registered');
    }

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email,
        role: Role.STUDENT,
        classGroupId: classGroup.id,
        passwordHash: await bcrypt.hash(dto.password, 10),
      },
      include: { classGroup: { include: { department: true } } },
    });

    const accessToken = await this.jwt.signAsync({ sub: user.id, role: user.role });
    const { passwordHash, ...safeUser } = user;
    return { accessToken, user: safeUser };
  }

  /** Public: departments list for the registration batch picker */
  publicDepartments() {
    return this.prisma.department.findMany({
      select: { id: true, name: true, code: true },
      orderBy: { name: 'asc' },
    });
  }

  /** Public: batches (class groups), optionally narrowed by department */
  publicClassGroups(departmentId?: string) {
    return this.prisma.classGroup.findMany({
      where: departmentId ? { departmentId } : undefined,
      select: {
        id: true,
        name: true,
        year: true,
        section: true,
        department: { select: { id: true, name: true, code: true } },
      },
      orderBy: [{ department: { name: 'asc' } }, { year: 'asc' }, { section: 'asc' }],
    });
  }
}