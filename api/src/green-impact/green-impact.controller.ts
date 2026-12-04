import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  Request,
  UseGuards,
} from '@nestjs/common';

import { GreenImpactService } from './green-impact.service.js';
import { CreateActivityDto } from './dto/create-activity.dto.js';
import { ReviewActivityDto } from './dto/review-activity.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@Controller('green-impact')
export class GreenImpactController {
  constructor(
    private readonly greenImpactService: GreenImpactService,
  ) {}

  @Get('leaderboard')
  getLeaderboard() {
    return this.greenImpactService.getLeaderboard();
  }

  @Get('achievements')
  getAchievements() {
    return this.greenImpactService.getAchievements();
  }

  @UseGuards(JwtAuthGuard)
  @Post('activities')
  create(
    @Body() dto: CreateActivityDto,
    @Request() req: { user: { id: number } },
  ) {
    return this.greenImpactService.create(dto, req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-activities')
  findMyActivities(
    @Request() req: { user: { id: number } },
  ) {
    return this.greenImpactService.findMyActivities(req.user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('activities')
  findAll() {
    return this.greenImpactService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch('activities/:id/review')
  review(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReviewActivityDto,
    @Request() req: { user: { id: number } },
  ) {
    return this.greenImpactService.review(
      id,
      dto,
      req.user.id,
    );
  }
}