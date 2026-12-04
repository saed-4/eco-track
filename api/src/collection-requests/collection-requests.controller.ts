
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
  Request,
} from '@nestjs/common';

import { CollectionRequestsService } from './collection-requests.service.js';
import { CreateCollectionRequestDto } from './dto/create-collection-request.dto.js';
import { UpdateCollectionRequestDto } from './dto/update-collection-request.dto.js';
import { AssignCollectionDto } from './dto/assign-collection.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@Controller('collection-requests')
@UseGuards(JwtAuthGuard)
export class CollectionRequestsController {
  constructor(
    private readonly collectionRequestsService: CollectionRequestsService,
  ) {}

  @Post()
  create(
    @Body() dto: CreateCollectionRequestDto,
    @Request() req: { user: { id: number } },
  ) {
    return this.collectionRequestsService.create(dto, req.user.id);
  }

  @Get('my-requests')
  findMyRequests(@Request() req: { user: { id: number } }) {
    return this.collectionRequestsService.findMyRequests(req.user.id);
  }

  @Get('assigned-to-me')
  @UseGuards(RolesGuard)
  @Roles('COLLECTOR')
  findAssignedToMe(@Request() req: { user: { id: number } }) {
    return this.collectionRequestsService.findAssignedToCollector(
      req.user.id,
    );
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  findAll() {
    return this.collectionRequestsService.findAll();
  }

  @Patch(':id/assign')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  assignCollector(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignCollectionDto,
  ) {
    return this.collectionRequestsService.assignCollector(
      id,
      dto.collectorId,
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.collectionRequestsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCollectionRequestDto,
    @Request() req: { user: { id: number; role: string } },
  ) {
    return this.collectionRequestsService.update(
      id,
      dto,
      req.user.id,
      req.user.role,
    );
  }

  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user: { id: number; role: string } },
  ) {
    return this.collectionRequestsService.remove(
      id,
      req.user.id,
      req.user.role,
    );
  }
}
