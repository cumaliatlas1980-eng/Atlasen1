import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CustomerReviewController, ProductReviewController } from './review.controller';
import { ReviewService } from './review.service';

@Module({ imports: [AuthModule], controllers: [ProductReviewController, CustomerReviewController], providers: [ReviewService] })
export class ReviewModule {}
