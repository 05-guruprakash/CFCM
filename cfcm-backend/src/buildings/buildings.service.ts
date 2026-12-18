import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BuildingsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.building.findMany({ include: { _count: { select: { classrooms: true } } }, orderBy: { name: 'asc' } });
  }
}
