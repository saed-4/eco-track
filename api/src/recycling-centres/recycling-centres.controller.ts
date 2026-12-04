import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';

import { RecyclingCentresService } from './recycling-centres.service.js';
import { CreateRecyclingCentreDto } from './dto/create-recycling-centre.dto.js';
import { UpdateRecyclingCentreDto } from './dto/update-recycling-centre.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@Controller('recycling-centres')
export class RecyclingCentresController {
  constructor(
    private readonly recyclingCentresService: RecyclingCentresService,
  ) {}

  @Get()
  findAll() {
    return this.recyclingCentresService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.recyclingCentresService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post()
  create(@Body() dto: CreateRecyclingCentreDto) {
    return this.recyclingCentresService.create(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRecyclingCentreDto,
  ) {
    return this.recyclingCentresService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.recyclingCentresService.remove(id);
  }
}