import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class AppointmentsService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.appointment.create({ data });
  }

  async findAll(): Promise<any[]> {
    return this.prisma.appointment.findMany({
      include: {
        patient: {
          include: { user: true }
        },
        doctor: {
          include: { user: true }
        },
        hospital: true,
      },
    });
  }

  async findOne(id: string): Promise<any> {
    return this.prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: {
          include: { user: true }
        },
        doctor: {
          include: { user: true }
        },
        hospital: true,
      },
    });
  }

  async update(id: string, data: any) {
    return this.prisma.appointment.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.appointment.delete({
      where: { id },
    });
  }
}
