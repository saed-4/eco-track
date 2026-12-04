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

import { WasteReportsService } from './waste-reports.service.js';
import { CreateWasteReportDto } from './dto/create-waste-report.dto.js';
import { UpdateWasteReportDto } from './dto/update-waste-report.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@Controller('waste-reports')
@UseGuards(JwtAuthGuard)
export class WasteReportsController {
  constructor(private readonly wasteReportsService: WasteReportsService) {}

  @Post()
  create(
    @Body() dto: CreateWasteReportDto,
    @Request() req: { user: { id: number } },
  ) {
    return this.wasteReportsService.create(dto, req.user.id);
  }

  @Get('my-reports')
  findMyReports(@Request() req: { user: { id: number } }) {
    return this.wasteReportsService.findMyReports(req.user.id);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'COLLECTOR')
  findAll() {
    return this.wasteReportsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.wasteReportsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateWasteReportDto,
    @Request() req: { user: { id: number; role: string } },
  ) {
    return this.wasteReportsService.update(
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
    return this.wasteReportsService.remove(
      id,
      req.user.id,
      req.user.role,
    );
  }
}