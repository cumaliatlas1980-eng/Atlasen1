import { Body, Controller, Get, Put, Req, Res, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { SameOriginMutationGuard } from '../auth/origin.guard';
import { ensureConsentSubject, setConsentNoStore } from './consent-cookie';
import { UpdateConsentDto } from './consent.dto';
import { ConsentService } from './consent.service';

@ApiTags('consent')
@Controller('consent')
export class ConsentController {
  constructor(private readonly consent: ConsentService) {}

  @Get()
  @ApiOperation({ summary: 'Read cookie preferences for the current pseudonymous browser subject' })
  get(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const subjectId = ensureConsentSubject(request, response);
    setConsentNoStore(response);
    return this.consent.get(subjectId);
  }

  @Put()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Record optional analytics, personalization and marketing choices' })
  update(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() input: UpdateConsentDto,
  ) {
    const subjectId = ensureConsentSubject(request, response);
    setConsentNoStore(response);
    return this.consent.update(subjectId, {
      analytics: input.analytics,
      personalization: input.personalization,
      marketing: input.marketing,
    });
  }
}
