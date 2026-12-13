import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CustomerSessionGuard } from '../auth/customer-session.guard';
import { SameOriginMutationGuard } from '../auth/origin.guard';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { CreateCustomerAddressDto, ReturnEligibleOrdersQueryDto, UpdateCustomerAddressDto } from './customer.dto';
import { CustomerService } from './customer.service';

@ApiTags('customer-account')
@Controller('customers/me')
@UseGuards(CustomerSessionGuard)
@ApiCookieAuth('atlasen_session')
export class CustomerController {
  constructor(private readonly customers: CustomerService) {}

  @Get()
  @ApiOperation({ summary: 'Read the authenticated customer profile' })
  profile(@Req() request: AuthenticatedRequest) {
    return this.customers.getProfile(request.auth!.customerId);
  }

  @Get('addresses')
  @ApiOperation({ summary: 'List addresses owned by the authenticated customer' })
  addresses(@Req() request: AuthenticatedRequest) {
    return this.customers.listAddresses(request.auth!.customerId);
  }

  @Post('addresses')
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Create an address for the authenticated customer' })
  createAddress(@Req() request: AuthenticatedRequest, @Body() input: CreateCustomerAddressDto) {
    return this.customers.createAddress(request.auth!.customerId, request.auth!.userId, input);
  }

  @Patch('addresses/:addressId')
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Update an address belonging to the authenticated customer' })
  updateAddress(
    @Req() request: AuthenticatedRequest,
    @Param('addressId', new ParseUUIDPipe()) addressId: string,
    @Body() input: UpdateCustomerAddressDto,
  ) {
    return this.customers.updateAddress(request.auth!.customerId, request.auth!.userId, addressId, input);
  }

  @Delete('addresses/:addressId')
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Delete an address belonging to the authenticated customer' })
  deleteAddress(@Req() request: AuthenticatedRequest, @Param('addressId', new ParseUUIDPipe()) addressId: string) {
    return this.customers.deleteAddress(request.auth!.customerId, request.auth!.userId, addressId);
  }

  @Get('membership')
  @ApiOperation({ summary: 'Read the active membership and sanitized tier benefits of the authenticated customer' })
  membership(@Req() request: AuthenticatedRequest) {
    return this.customers.getMembership(request.auth!.customerId);
  }

  @Get('orders')
  @ApiOperation({ summary: 'List the authenticated customer order history' })
  orders(@Req() request: AuthenticatedRequest) {
    return this.customers.listOrders(request.auth!.customerId);
  }


  @Get('return-eligible-orders')
  @ApiOperation({ summary: 'List customer-owned delivered order lines eligible for return selection, with cursor pagination' })
  returnEligibleOrders(@Req() request: AuthenticatedRequest, @Query() query: ReturnEligibleOrdersQueryDto) {
    return this.customers.listReturnEligibleOrders(request.auth!.customerId, query.cursor);
  }

  @Get('orders/:orderId')
  @ApiOperation({ summary: 'Read an order only when owned by the authenticated customer' })
  order(@Req() request: AuthenticatedRequest, @Param('orderId', new ParseUUIDPipe()) orderId: string) {
    return this.customers.getOrder(request.auth!.customerId, orderId);
  }
}
