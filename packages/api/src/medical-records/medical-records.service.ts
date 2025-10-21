import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class MedicalRecordsService {
  constructor(private prisma: PrismaService) {}

  async create(data: any): Promise<any> {
    return this.prisma.medicalRecord.create({ data });
  }

  async findAll(): Promise<any> {
    return this.prisma.medicalRecord.findMany();
  }

  async findOne(id: string): Promise<any> {
    return this.prisma.medicalRecord.findUnique({ where: { id } });
  }
}
