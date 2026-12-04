import { Module } from '@nestjs/common';
import { GreenImpactController } from './green-impact.controller.js';
import { GreenImpactService } from './green-impact.service.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule],
  controllers: [GreenImpactController],
  providers: [GreenImpactService],
})
export class GreenImpactModule {}