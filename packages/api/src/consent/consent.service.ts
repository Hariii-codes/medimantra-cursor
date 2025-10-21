import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class ConsentService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.consent.create({ data });
  }

  async findAll() {
    return this.prisma.consent.findMany();
  }

  async findOne(id: string) {
    return this.prisma.consent.findUnique({ where: { id } });
  }
}
