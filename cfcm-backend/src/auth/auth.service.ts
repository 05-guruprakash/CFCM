import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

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

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email } })) {
      throw new ConflictException('Email already registered');
    }
    if (dto.role === Role.REPRESENTATIVE && !dto.classGroupId) {
      throw new BadRequestException('Pick your class to register as a representative');
    }
    if (dto.classGroupId && !(await this.prisma.classGroup.findUnique({ where: { id: dto.classGroupId } }))) {
      throw new NotFoundException('Class not found');
    }
    await this.prisma.user.create({
      data: {
        name: dto.name.trim(),
        email,
        role: dto.role,
        classGroupId: dto.classGroupId,
        passwordHash: await bcrypt.hash(dto.password, 10),
      },
    });
    return this.login({ email, password: dto.password });
  }

  /** Public list used by the register form */
  classGroups() {
    return this.prisma.classGroup.findMany({
      select: { id: true, name: true, department: { select: { name: true } } },
      orderBy: [{ departmentId: 'asc' }, { year: 'asc' }, { section: 'asc' }],
    });
  }
}