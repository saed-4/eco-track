import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateRecyclingCentreDto } from './dto/create-recycling-centre.dto.js';
import { UpdateRecyclingCentreDto } from './dto/update-recycling-centre.dto.js';

@Injectable()
export class RecyclingCentresService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateRecyclingCentreDto) {
    return this.prisma.recyclingCentre.create({
      data: dto,
    });
  }

  async findAll() {
    return this.prisma.recyclingCentre.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number) {
    const centre = await this.prisma.recyclingCentre.findUnique({
      where: { id },
    });

    if (!centre) {
      throw new NotFoundException('Recycling centre not found');
    }

    return centre;
  }

  async update(id: number, dto: UpdateRecyclingCentreDto) {
    await this.findOne(id);

    return this.prisma.recyclingCentre.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.recyclingCentre.delete({
      where: { id },
    });
  }
}