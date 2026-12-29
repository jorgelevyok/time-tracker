/**
 * Endpoint público de Health Check.
 * Terminus responde 200 si todo está bien, o 503 si alguna verificación falla.
 */
import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckResult } from '@nestjs/terminus';
import { ApiTags } from '@nestjs/swagger';
import { SkipResponseFormat } from '../../common/decorators/skip.response.format.decorator.js';
import { Public } from '../../guards/auth.guard.js';
import { HealthService } from './health.service.js';

@ApiTags('Health')
@Public()
@SkipResponseFormat()
@Controller('health')
export class HealthController {
    constructor(private readonly healthService: HealthService) {}

    /** Consulta el estado de la API y de PostgreSQL sin autenticación. */
    @Get()
    @HealthCheck()
    check(): Promise<HealthCheckResult> {
        return this.healthService.check();
    }
}
