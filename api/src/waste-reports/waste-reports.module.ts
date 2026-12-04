import { Module } from '@nestjs/common';
import { WasteReportsController } from './waste-reports.controller.js';
import { WasteReportsService } from './waste-reports.service.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule],
  controllers: [WasteReportsController],
  providers: [WasteReportsService],
})
export class WasteReportsModule {}