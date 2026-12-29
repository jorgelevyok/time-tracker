/**
 * Endpoint público de Health Check.
 * Devuelve 200 si backend y base están bien, o 503 si PostgreSQL falla.
 */
import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { SkipResponseFormat } from '../../common/decorators/skip.response.format.decorator.js';
import { Public } from '../../guards/auth.guard.js';
import { HealthCheckResult, HealthService } from './health.service.js';

@ApiTags('Health')
@Public()
@SkipResponseFormat()
@Controller('health')
export class HealthController {
    constructor(private readonly healthService: HealthService) {}

    /** Consulta el estado del backend y de PostgreSQL sin autenticación. */
    @Get()
    async check(@Res({ passthrough: true }) response: Response): Promise<HealthCheckResult> {
        const result = await this.healthService.check();
        response.status(result.status === 'ok' ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE);
        return result;
    }
}
