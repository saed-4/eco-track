
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateWasteReportDto } from './dto/create-waste-report.dto.js';
import { UpdateWasteReportDto } from './dto/update-waste-report.dto.js';

@Injectable()
export class WasteReportsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateWasteReportDto, residentId: number) {
    return this.prisma.wasteReport.create({
      data: {
        ...dto,
        residentId,
      },
    });
  }

  async findAll() {
    return this.prisma.wasteReport.findMany({
      include: {
        resident: {
          select: { id: true, name: true },
        },
        assignedCollector: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findMyReports(residentId: number) {
    return this.prisma.wasteReport.findMany({
      where: { residentId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const report = await this.prisma.wasteReport.findUnique({
      where: { id },
      include: { resident: true, assignedCollector: true },
    });

    if (!report) {
      throw new NotFoundException('Waste report not found');
    }

    return report;
  }

  async update(
    id: number,
    dto: UpdateWasteReportDto,
    userId: number,
    role: string,
  ) {
    const report = await this.findOne(id);

    if (report.residentId !== userId && role !== 'ADMIN') {
      throw new ForbiddenException('You cannot update this report');
    }

    if (dto.status !== undefined && role !== 'ADMIN') {
      throw new ForbiddenException(
        'Only administrators can change report status',
      );
    }

    return this.prisma.wasteReport.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: number, userId: number, role: string) {
    const report = await this.findOne(id);

    if (report.residentId !== userId && role !== 'ADMIN') {
      throw new ForbiddenException('You cannot delete this report');
    }

    return this.prisma.wasteReport.delete({
      where: { id },
    });
  }
}
