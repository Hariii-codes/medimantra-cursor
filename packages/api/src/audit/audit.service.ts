import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(userId: string, action: string, resource: string, resourceId: string, details: any): Promise<any> {
    return this.prisma.auditLog.create({
      data: { userId, action, resource, resourceId, details },
    });
  }

  async findAll(): Promise<any> {
    return this.prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }
}
