import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCollectionRequestDto } from './dto/create-collection-request.dto.js';
import { UpdateCollectionRequestDto } from './dto/update-collection-request.dto.js';

@Injectable()
export class CollectionRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCollectionRequestDto, residentId: number) {
    return this.prisma.collectionRequest.create({
      data: {
        ...dto,
        scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
        residentId,
      },
    });
  }

  async findAll() {
    return this.prisma.collectionRequest.findMany({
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

  async findMyRequests(residentId: number) {
    return this.prisma.collectionRequest.findMany({
      where: { residentId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const request = await this.prisma.collectionRequest.findUnique({
      where: { id },
      include: { resident: true, assignedCollector: true },
    });

    if (!request) {
      throw new NotFoundException('Collection request not found');
    }

    return request;
  }

  async update(
    id: number,
    dto: UpdateCollectionRequestDto,
    userId: number,
    role: string,
  ) {
    const request = await this.findOne(id);

    if (request.residentId !== userId && role !== 'ADMIN' && role !== 'COLLECTOR') {
      throw new ForbiddenException('You cannot update this request');
    }

    return this.prisma.collectionRequest.update({
      where: { id },
      data: {
        ...dto,
        scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
      },
    });
  }

  async remove(id: number, userId: number, role: string) {
    const request = await this.findOne(id);

    if (request.residentId !== userId && role !== 'ADMIN') {
      throw new ForbiddenException('You cannot delete this request');
    }

    return this.prisma.collectionRequest.delete({
      where: { id },
    });
  }
}