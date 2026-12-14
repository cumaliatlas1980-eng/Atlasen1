import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';
import { AdminDesignerController } from './admin-designer.controller';
import { DesignerController } from './designer.controller';
import { DesignerService } from './designer.service';
import { DesignerAssetService } from './designer-asset.service';

@Module({
  imports: [AuthModule, AdminAuthModule],
  controllers: [DesignerController, AdminDesignerController],
  providers: [DesignerService, DesignerAssetService],
})
export class DesignerModule {}
