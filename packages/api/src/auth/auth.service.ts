import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../database/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { UserRole } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        patient: true,
        doctor: true,
        admin: true,
        insurer: true,
      },
    });

    if (user && user.password && await bcrypt.compare(password, user.password)) {
      const { password: _, ...result } = user;
      return result;
    }
    return null;
  }

  async login(loginDto: LoginDto): Promise<any> {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);

    // Create session
    await this.prisma.session.create({
      data: {
        userId: user.id,
        token: accessToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    return {
      access_token: accessToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        patient: user.patient,
        doctor: user.doctor,
        admin: user.admin,
        insurer: user.insurer,
      },
    };
  }

  async register(createUserDto: CreateUserDto): Promise<any> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 12);

    const user = await this.prisma.user.create({
      data: {
        email: createUserDto.email,
        password: hashedPassword,
        firstName: createUserDto.firstName,
        lastName: createUserDto.lastName,
        phone: createUserDto.phone,
        role: createUserDto.role || UserRole.PATIENT,
      },
    });

    // Create role-specific profile
    if (createUserDto.role === UserRole.PATIENT) {
      await this.createPatientProfile(user.id, createUserDto);
    } else if (createUserDto.role === UserRole.DOCTOR) {
      await this.createDoctorProfile(user.id, createUserDto);
    }

    const { password: _, ...result } = user;
    return result;
  }

  private async createPatientProfile(userId: string, createUserDto: CreateUserDto): Promise<any> {
    const patientId = `patient-${Date.now()}`;
    
    await this.prisma.patient.create({
      data: {
        userId,
        patientId,
        dateOfBirth: createUserDto.dateOfBirth,
        gender: createUserDto.gender,
        address: createUserDto.address,
        emergencyContact: createUserDto.emergencyContact,
      },
    });
  }

  private async createDoctorProfile(userId: string, createUserDto: CreateUserDto): Promise<any> {
    const doctorId = `doctor-${Date.now()}`;
    
    await this.prisma.doctor.create({
      data: {
        userId,
        doctorId,
        licenseNumber: createUserDto.licenseNumber,
        specialization: createUserDto.specialization,
        hospitalId: createUserDto.hospitalId,
      },
    });
  }

  async logout(token: string): Promise<any> {
    await this.prisma.session.deleteMany({
      where: { token },
    });
  }

  async validateToken(token: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(token);
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        include: {
          patient: true,
          doctor: true,
          admin: true,
          insurer: true,
        },
      });

      if (!user || !user.isActive) {
        return null;
      }

      return user;
    } catch {
      return null;
    }
  }
}
