import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DesignerController } from './designer.controller';
import { DesignerService } from './designer.service';

@Module({
  imports: [AuthModule],
  controllers: [DesignerController],
  providers: [DesignerService],
})
export class DesignerModule {}
