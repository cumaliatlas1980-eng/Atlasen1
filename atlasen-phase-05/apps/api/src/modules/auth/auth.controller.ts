import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Post, Req, Res, UseGuards, NotFoundException } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { clearSessionCookie, setSessionCookie } from './auth.cookies';
import { LoginDto, PasswordResetDto, PasswordResetRequestDto, RegisterCustomerDto, ResendVerificationDto, VerifyEmailDto } from './auth.dto';
import { AuthService } from './auth.service';
import { CustomerSessionGuard } from './customer-session.guard';
import { SameOriginMutationGuard } from './origin.guard';
import type { AuthenticatedRequest } from './auth.types';

@ApiTags('authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  @HttpCode(202)
  @Throttle({ default: { limit: 3, ttl: 15 * 60_000 } })
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Create a pending customer account and send a single-use email verification link' })
  register(@Body() input: RegisterCustomerDto) {
    return this.auth.register(input);
  }

  @Post('password-reset-request')
  @HttpCode(202)
  @Throttle({ default: { limit: 3, ttl: 15 * 60_000 } })
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Request a single-use password reset link without revealing whether a customer account exists' })
  requestPasswordReset(@Body() input: PasswordResetRequestDto) {
    return this.auth.requestPasswordReset(input.email);
  }

  @Post('password-reset')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 15 * 60_000 } })
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Reset a customer password with a single-use token and revoke all existing sessions' })
  resetPassword(@Body() input: PasswordResetDto) {
    return this.auth.resetPassword(input);
  }

  @Post('verify-email')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 15 * 60_000 } })
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Verify a customer email using a single-use, hashed, expiring token' })
  verifyEmail(@Body() input: VerifyEmailDto) {
    return this.auth.verifyEmail(input.token);
  }

  @Post('resend-verification')
  @HttpCode(202)
  @Throttle({ default: { limit: 3, ttl: 15 * 60_000 } })
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Resend a pending customer email verification link without revealing account existence' })
  resendVerification(@Body() input: ResendVerificationDto) {
    return this.auth.resendVerification(input.email);
  }

  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Sign in a verified customer account using an Argon2id password hash' })
  async login(@Body() input: LoginDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.login(input, request);
    setSessionCookie(response, result.token);
    return {
      user: {
        id: result.actor.userId,
        customerId: result.actor.customerId,
        email: result.actor.email,
        firstName: result.actor.firstName,
        lastName: result.actor.lastName,
      },
    };
  }

  @Get('me')
  @UseGuards(CustomerSessionGuard)
  @ApiCookieAuth('atlasen_session')
  @ApiOperation({ summary: 'Return the current verified customer session' })
  me(@Req() request: AuthenticatedRequest) {
    const actor = request.auth!;
    return {
      user: {
        id: actor.userId,
        customerId: actor.customerId,
        email: actor.email,
        firstName: actor.firstName,
        lastName: actor.lastName,
      },
    };
  }

  @Get('sessions')
  @UseGuards(CustomerSessionGuard)
  @ApiCookieAuth('atlasen_session')
  @ApiOperation({ summary: 'List active sessions owned by the authenticated customer' })
  sessions(@Req() request: AuthenticatedRequest) {
    return this.auth.listSessions(request.auth!.userId, request.auth!.sessionId);
  }

  @Delete('sessions/:sessionId')
  @UseGuards(SameOriginMutationGuard, CustomerSessionGuard)
  @ApiCookieAuth('atlasen_session')
  @ApiOperation({ summary: 'Revoke one session belonging to the authenticated customer' })
  async revokeOwnedSession(
    @Req() request: AuthenticatedRequest,
    @Param('sessionId', new ParseUUIDPipe()) sessionId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    const revoked = await this.auth.revokeOwnedSession(request.auth!.userId, sessionId);
    if (!revoked) throw new NotFoundException('Active session not found');
    if (sessionId === request.auth!.sessionId) clearSessionCookie(response);
  }

  @Post('logout')
  @HttpCode(204)
  @UseGuards(SameOriginMutationGuard, CustomerSessionGuard)
  @ApiCookieAuth('atlasen_session')
  @ApiOperation({ summary: 'Revoke the current customer session' })
  async logout(@Req() request: AuthenticatedRequest, @Res({ passthrough: true }) response: Response): Promise<void> {
    await this.auth.revokeSession(request.auth!.sessionId);
    clearSessionCookie(response);
  }

  @Post('logout-all')
  @HttpCode(204)
  @UseGuards(SameOriginMutationGuard, CustomerSessionGuard)
  @ApiCookieAuth('atlasen_session')
  @ApiOperation({ summary: 'Revoke every active session for the current customer account' })
  async logoutAll(@Req() request: AuthenticatedRequest, @Res({ passthrough: true }) response: Response): Promise<void> {
    await this.auth.revokeAllSessions(request.auth!.userId);
    clearSessionCookie(response);
  }
}
