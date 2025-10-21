import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class InsuranceService {
  constructor(private prisma: PrismaService) {}

  async create(data: any): Promise<any> {
    return this.prisma.insurance.create({ data });
  }

  async findAll(): Promise<any> {
    return this.prisma.insurance.findMany();
  }

  async findOne(id: string): Promise<any> {
    return this.prisma.insurance.findUnique({ where: { id } });
  }
}
