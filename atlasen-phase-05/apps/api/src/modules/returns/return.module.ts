import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';
import { AdminReturnController } from './admin-return.controller';
import { ReturnController } from './return.controller';
import { ReturnService } from './return.service';

@Module({ imports: [AuthModule, AdminAuthModule], controllers: [ReturnController, AdminReturnController], providers: [ReturnService] })
export class ReturnModule {}
