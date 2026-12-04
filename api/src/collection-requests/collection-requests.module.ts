import { Module } from '@nestjs/common';
import { CollectionRequestsController } from './collection-requests.controller.js';
import { CollectionRequestsService } from './collection-requests.service.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule],
  controllers: [CollectionRequestsController],
  providers: [CollectionRequestsService],
})
export class CollectionRequestsModule {}