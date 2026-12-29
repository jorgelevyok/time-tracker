/**
 * Tests HTTP de HealthController.
 * Verifican 200/503, el formato nativo de Terminus y el acceso sin autenticación.
 */
import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD, Reflector } from '@nestjs/core';
import { getDataSourceToken } from '@nestjs/typeorm';
import { Test } from '@nestjs/testing';
import { TerminusModule } from '@nestjs/terminus';
import { ClsModule } from 'nestjs-cls';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpExceptionFilter } from '../../filters/http.exception.filter.js';
import { AuthGuard } from '../../guards/auth.guard.js';
import { ResponseFormatInterceptor } from '../../interceptors/response.formatter.interceptor.js';
import { TokensService } from '../../utils/tokens.service.js';
import { HealthController } from './health.controller.js';
import { HealthService } from './health.service.js';

interface TerminusBody {
    status: string;
    info: Record<string, { status: string }>;
    error: Record<string, { status: string }>;
    details: Record<string, { status: string }>;
}

describe('HealthController', () => {
    let app: INestApplication;
    const dataSource = {
        options: { type: 'postgres' },
        query: vi.fn(),
    };

    beforeAll(async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [
                TerminusModule,
                ClsModule.forRoot({
                    global: true,
                    middleware: {
                        mount: true,
                    },
                }),
            ],
            controllers: [HealthController],
            providers: [
                HealthService,
                { provide: getDataSourceToken('TIME_TRACKER'), useValue: dataSource as unknown as DataSource },
                { provide: APP_GUARD, useClass: AuthGuard },
                { provide: TokensService, useValue: { decode: vi.fn() } },
            ],
        }).compile();

        app = moduleRef.createNestApplication();
        app.useGlobalFilters(
            new HttpExceptionFilter({
                get: (key: string) => (key === 'isProduction' ? true : false),
            } as unknown as ConfigService),
        );
        app.useGlobalInterceptors(new ResponseFormatInterceptor(app.get(Reflector)));
        await app.init();
    });

    beforeEach(() => {
        dataSource.query.mockReset();
    });

    afterAll(async () => {
        await app.close();
    });

    it('returns 200 without authentication when PostgreSQL is available', async () => {
        dataSource.query.mockResolvedValue([{ '?column?': 1 }]);

        const response = await request(app.getHttpServer()).get('/health');
        const body = response.body as TerminusBody;

        expect(response.status).toBe(200);
        expect(dataSource.query).toHaveBeenCalledWith('SELECT 1');
        expect(body.status).toBe('ok');
        expect(body.info.database.status).toBe('up');
        expect(body.error).toEqual({});
        expect(body.details.database.status).toBe('up');
        expect(body).not.toHaveProperty('success');
    });

    it('returns 503 without authentication when PostgreSQL is unavailable', async () => {
        dataSource.query.mockRejectedValue(new Error('connection refused'));

        const response = await request(app.getHttpServer()).get('/health');
        const body = response.body as TerminusBody;

        expect(response.status).toBe(503);
        expect(body.status).toBe('error');
        expect(body.info).toEqual({});
        expect(body.error.database.status).toBe('down');
        expect(body.details.database.status).toBe('down');
        expect(body).not.toHaveProperty('success');
        expect(JSON.stringify(body)).not.toMatch(/password|TIME_TRACKER_DATABASE|stack/i);
    });
});
