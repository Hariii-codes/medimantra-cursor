import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboard() {
    return {
      totalPatients: await this.prisma.patient.count(),
      totalDoctors: await this.prisma.doctor.count(),
      totalAppointments: await this.prisma.appointment.count(),
      totalHospitals: await this.prisma.hospital.count(),
    };
  }
}
