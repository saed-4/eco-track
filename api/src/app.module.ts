
import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { WasteReportsModule } from './waste-reports/waste-reports.module.js';
import { CollectionRequestsModule } from './collection-requests/collection-requests.module.js';
import { RecyclingCentresModule } from './recycling-centres/recycling-centres.module.js';
import { GreenImpactModule } from './green-impact/green-impact.module.js';
import { UsersController } from './users/users.controller.js';
import { UsersService } from './users/users.service.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    PrismaModule,
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'api',
    }),
    AuthModule,
    WasteReportsModule,
    CollectionRequestsModule,
    RecyclingCentresModule,
    GreenImpactModule,
  ],
  controllers: [AppController, UsersController],
  providers: [AppService, UsersService],
})
export class AppModule {}
