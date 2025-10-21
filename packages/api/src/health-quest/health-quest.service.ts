import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class HealthQuestService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.healthQuest.create({ data });
  }

  async findAll() {
    return this.prisma.healthQuest.findMany();
  }

  async findOne(id: string) {
    return this.prisma.healthQuest.findUnique({ where: { id } });
  }
}
