import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class DoctorsService {
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<any> {
    return this.prisma.doctor.findMany({
      include: {
        user: true,
        hospital: true,
        appointments: true,
        carePlans: true,
      },
    });
  }

  async findOne(id: string): Promise<any> {
    return this.prisma.doctor.findUnique({
      where: { id },
      include: {
        user: true,
        hospital: true,
        appointments: {
          include: {
            patient: {
              include: { user: true }
            },
            hospital: true,
          },
        },
        carePlans: {
          include: {
            patient: {
              include: { user: true }
            },
            tasks: true,
          },
        },
      },
    });
  }
}
