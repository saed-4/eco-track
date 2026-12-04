import { Module } from '@nestjs/common';
import { RecyclingCentresController } from './recycling-centres.controller.js';
import { RecyclingCentresService } from './recycling-centres.service.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule],
  controllers: [RecyclingCentresController],
  providers: [RecyclingCentresService],
})
export class RecyclingCentresModule {}