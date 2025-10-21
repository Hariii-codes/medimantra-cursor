import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        patient: true,
        doctor: true,
        admin: true,
        insurer: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findByEmail(email: string): Promise<any> {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        patient: true,
        doctor: true,
        admin: true,
        insurer: true,
      },
    });
  }

  async updateProfile(id: string, data: any): Promise<any> {
    return this.prisma.user.update({
      where: { id },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        avatar: data.avatar,
      },
      include: {
        patient: true,
        doctor: true,
        admin: true,
        insurer: true,
      },
    });
  }
}
