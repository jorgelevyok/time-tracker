/**
 * Filtro global de excepciones.
 * Convierte cualquier error en una respuesta JSON con success: false y un mensaje.
 */
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request, Response } from 'express';
import { RESPONSES } from '../config/constants.js';
import { ServiceError } from '../utils/service.error.js';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger('HttpException');

    constructor(private readonly config: ConfigService) {}

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const { params, query, body } = ctx.getRequest<Request>();

        let messages: any = RESPONSES.INTERNAL_SERVER_ERROR.message;
        let status = 500;

        // Errores de negocio lanzados por los servicios.
        if (exception instanceof ServiceError) {
            status = exception.getStatus();
            messages = exception.getResponse();
        } else if (exception instanceof HttpException) {
            // Errores HTTP de Nest (validación, 404, etc.).
            const errorResponse = exception.getResponse() as any;
            status = exception.getStatus();

            // Terminus responde 503 con { status, info, error, details }.
            // El filtro no debe reescribir ese cuerpo ni cambiar el código HTTP.
            if (isTerminusHealthCheckResponse(errorResponse)) {
                response.status(status).json(errorResponse);
                return;
            }

            const nestedMessage = errorResponse?.message;
            if (
                typeof errorResponse === 'object' &&
                errorResponse !== null &&
                typeof nestedMessage === 'object' &&
                nestedMessage !== null &&
                'es' in nestedMessage &&
                'en' in nestedMessage
            ) {
                messages = errorResponse;
            } else {
                messages = errorResponse['message'] ?? messages;
            }
        }

        if (status === 500) {
            this.logger.error(exception instanceof Error ? exception.stack : exception);
        }

        const isProduction = this.config.get<boolean>('isProduction');
        // Fuera de producción se incluye el request para facilitar el debug.
        const includeRequestData = !isProduction || this.config.get<boolean>('debug');
        const responseData: Record<string, any> = {
            success: false,
            message: messages,
            data: includeRequestData ? { params, query, body } : undefined,
        };

        if (status === 500 && !this.config.get<boolean>('isProduction') && exception instanceof Error) {
            responseData['stack'] = exception.stack;
        }

        response.status(status).json(responseData);
    }
}

/** Detecta el formato nativo de un Health Check de Terminus. */
function isTerminusHealthCheckResponse(value: unknown): value is Record<string, unknown> {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const body = value as Record<string, unknown>;
    return (
        (body.status === 'ok' ||
            body.status === 'error' ||
            body.status === 'degraded' ||
            body.status === 'shutting_down') &&
        'details' in body
    );
}
