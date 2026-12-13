import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CustomerSessionGuard } from '../auth/customer-session.guard';
import { SameOriginMutationGuard } from '../auth/origin.guard';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { CreateProductReviewDto } from './review.dto';
import { ReviewService } from './review.service';

@ApiTags('product-reviews')
@Controller('products')
export class ProductReviewController {
  constructor(private readonly reviews: ReviewService) {}

  @Get(':productId/reviews')
  @ApiOperation({ summary: 'List approved verified-purchase reviews for a published product' })
  list(
    @Param('productId', new ParseUUIDPipe()) productId: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.reviews.listPublished(productId, page, pageSize);
  }
}

@ApiTags('customer-reviews')
@Controller('customers/me/reviews')
@UseGuards(CustomerSessionGuard)
@ApiCookieAuth('atlasen_session')
export class CustomerReviewController {
  constructor(private readonly reviews: ReviewService) {}

  @Get()
  @ApiOperation({ summary: 'List reviews belonging to the authenticated customer' })
  list(@Req() request: AuthenticatedRequest) {
    return this.reviews.listMine(request.auth!.customerId);
  }

  @Post()
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Create a verified-purchase review for a delivered order item' })
  create(@Req() request: AuthenticatedRequest, @Body() input: CreateProductReviewDto) {
    return this.reviews.create(request.auth!.customerId, request.auth!.userId, input);
  }
}
