import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';

@Injectable()
export class PatientsService {
  constructor(private prisma: PrismaService) {}

  async create(createPatientDto: CreatePatientDto, userId: string): Promise<any> {
    const patientId = `patient-${Date.now()}`;
    
    return this.prisma.patient.create({
      data: {
        userId,
        patientId,
        ...createPatientDto,
      },
      include: {
        user: true,
        insurance: true,
        medicalRecords: true,
        appointments: {
          include: {
            doctor: {
              include: { user: true }
            },
            hospital: true,
          },
        },
        carePlans: {
          include: {
            doctor: {
              include: { user: true }
            },
            tasks: true,
          },
        },
        healthQuest: true,
        consents: true,
        documents: true,
      },
    });
  }

  async findAll(userId: string, userRole: string): Promise<any> {
    // Only admins and doctors can see all patients
    if (!['GLOBAL_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR'].includes(userRole)) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return this.prisma.patient.findMany({
      include: {
        user: true,
        insurance: true,
        medicalRecords: true,
        appointments: {
          include: {
            doctor: {
              include: { user: true }
            },
            hospital: true,
          },
        },
        carePlans: {
          include: {
            doctor: {
              include: { user: true }
            },
            tasks: true,
          },
        },
        healthQuest: true,
        consents: true,
        documents: true,
      },
    });
  }

  async findOne(id: string, userId: string, userRole: string): Promise<any> {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
      include: {
        user: true,
        insurance: true,
        medicalRecords: true,
        appointments: {
          include: {
            doctor: {
              include: { user: true }
            },
            hospital: true,
          },
        },
        carePlans: {
          include: {
            doctor: {
              include: { user: true }
            },
            tasks: true,
          },
        },
        healthQuest: true,
        consents: true,
        documents: true,
      },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    // Patients can only see their own data, admins and doctors can see all
    if (patient.userId !== userId && !['GLOBAL_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR'].includes(userRole)) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return patient;
  }

  async update(id: string, updatePatientDto: UpdatePatientDto, userId: string, userRole: string): Promise<any> {
    const patient = await this.findOne(id, userId, userRole);
    
    return this.prisma.patient.update({
      where: { id },
      data: updatePatientDto,
      include: {
        user: true,
        insurance: true,
        medicalRecords: true,
        appointments: {
          include: {
            doctor: {
              include: { user: true }
            },
            hospital: true,
          },
        },
        carePlans: {
          include: {
            doctor: {
              include: { user: true }
            },
            tasks: true,
          },
        },
        healthQuest: true,
        consents: true,
        documents: true,
      },
    });
  }

  async getMedicalSummary(patientId: string, userId: string, userRole: string): Promise<any> {
    const patient = await this.findOne(patientId, userId, userRole);
    
    // Get recent observations
    const recentObservations = await this.prisma.observation.findMany({
      where: { patientId },
      orderBy: { effectiveDateTime: 'desc' },
      take: 10,
    });

    // Get active medications
    const activeMedications = await this.prisma.medication.findMany({
      where: { 
        patientId,
        status: 'active'
      },
    });

    // Get recent appointments
    const recentAppointments = await this.prisma.appointment.findMany({
      where: { patientId },
      orderBy: { startTime: 'desc' },
      take: 5,
      include: {
        doctor: {
          include: { user: true }
        },
        hospital: true,
      },
    });

    // Get active care plans
    const activeCarePlans = await this.prisma.carePlan.findMany({
      where: { 
        patientId,
        status: 'active'
      },
      include: {
        doctor: {
          include: { user: true }
        },
        tasks: true,
      },
    });

    return {
      patient: {
        id: patient.id,
        patientId: patient.patientId,
        name: `${patient.user.firstName} ${patient.user.lastName}`,
        dateOfBirth: patient.dateOfBirth,
        gender: patient.gender,
      },
      recentObservations,
      activeMedications,
      recentAppointments,
      activeCarePlans,
    };
  }

  async getFhirBundle(patientId: string, userId: string, userRole: string): Promise<any> {
    const patient = await this.findOne(patientId, userId, userRole);
    
    // Get all FHIR resources for this patient
    const medicalRecords = await this.prisma.medicalRecord.findMany({
      where: { patientId },
    });

    // Convert to FHIR Bundle format
    const bundle = {
      resourceType: 'Bundle',
      type: 'collection',
      total: medicalRecords.length,
      entry: medicalRecords.map(record => ({
        resource: record.resource,
      })),
    };

    return bundle;
  }
}
