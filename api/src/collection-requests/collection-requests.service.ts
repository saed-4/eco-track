
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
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
        scheduledAt: dto.scheduledAt
          ? new Date(dto.scheduledAt)
          : undefined,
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

  async findAssignedToCollector(collectorId: number) {
    return this.prisma.collectionRequest.findMany({
      where: { assignedCollectorId: collectorId },
      include: {
        resident: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const request = await this.prisma.collectionRequest.findUnique({
      where: { id },
      include: {
        resident: true,
        assignedCollector: true,
      },
    });

    if (!request) {
      throw new NotFoundException('Collection request not found');
    }

    return request;
  }

  async assignCollector(id: number, collectorId: number) {
    const request = await this.findOne(id);

    const collector = await this.prisma.user.findUnique({
      where: { id: collectorId },
    });

    if (!collector || collector.role !== 'COLLECTOR') {
      throw new BadRequestException(
        'The selected user is not a valid collector',
      );
    }

    if (
      request.status === 'COMPLETED' ||
      request.status === 'CANCELLED'
    ) {
      throw new BadRequestException(
        'This collection cannot be assigned',
      );
    }

    return this.prisma.collectionRequest.update({
      where: { id },
      data: {
        assignedCollectorId: collectorId,
        status: 'ASSIGNED',
      },
      include: {
        resident: {
          select: { id: true, name: true },
        },
        assignedCollector: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async update(
    id: number,
    dto: UpdateCollectionRequestDto,
    userId: number,
    role: string,
  ) {
    const request = await this.findOne(id);

    // Admin can update collection requests.
    if (role === 'ADMIN') {
      return this.prisma.collectionRequest.update({
        where: { id },
        data: {
          ...dto,
          scheduledAt: dto.scheduledAt
            ? new Date(dto.scheduledAt)
            : undefined,
        },
      });
    }

    // Collectors can only update their assigned collection status.
    if (role === 'COLLECTOR') {
      if (request.assignedCollectorId !== userId) {
        throw new ForbiddenException(
          'You can only update collections assigned to you',
        );
      }

      if (
        !dto.status ||
        dto.wasteType !== undefined ||
        dto.description !== undefined ||
        dto.address !== undefined ||
        dto.latitude !== undefined ||
        dto.longitude !== undefined ||
        dto.scheduledAt !== undefined
      ) {
        throw new BadRequestException(
          'Collectors can only update collection status',
        );
      }

      const validTransition =
        (request.status === 'ASSIGNED' &&
          dto.status === 'IN_PROGRESS') ||
        (request.status === 'IN_PROGRESS' &&
          dto.status === 'COMPLETED');

      if (!validTransition) {
        throw new BadRequestException(
          'Invalid collection status transition',
        );
      }

      return this.prisma.collectionRequest.update({
        where: { id },
        data: { status: dto.status },
      });
    }

    // Residents can only edit their own pending requests.
    if (request.residentId !== userId) {
      throw new ForbiddenException(
        'You cannot update this request',
      );
    }

    if (request.status !== 'PENDING') {
      throw new ForbiddenException(
        'You can only edit requests that are still pending',
      );
    }

    if (dto.status) {
      throw new ForbiddenException(
        'Residents cannot change collection status',
      );
    }

    return this.prisma.collectionRequest.update({
      where: { id },
      data: {
        wasteType: dto.wasteType,
        description: dto.description,
        address: dto.address,
        latitude: dto.latitude,
        longitude: dto.longitude,
        scheduledAt: dto.scheduledAt
          ? new Date(dto.scheduledAt)
          : undefined,
      },
    });
  }

  async remove(id: number, userId: number, role: string) {
    const request = await this.findOne(id);

    if (request.residentId !== userId && role !== 'ADMIN') {
      throw new ForbiddenException(
        'You cannot delete this request',
      );
    }

    if (role !== 'ADMIN' && request.status !== 'PENDING') {
      throw new ForbiddenException(
        'You can only delete requests that are still pending',
      );
    }

    return this.prisma.collectionRequest.delete({
      where: { id },
    });
  }
}
