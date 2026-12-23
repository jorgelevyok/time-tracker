/**
 * Interceptor que da un formato uniforme a las respuestas exitosas.
 * Si el handler usa @SkipResponseFormat(), deja pasar el valor original.
 */
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { SKIP_RESPONSE_FORMAT_KEY } from '../common/decorators/skip.response.format.decorator.js';

@Injectable()
export class ResponseFormatInterceptor implements NestInterceptor {
    constructor(private readonly reflector: Reflector) {}

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const skip =
            this.reflector.get<boolean>(SKIP_RESPONSE_FORMAT_KEY, context.getHandler()) ??
            this.reflector.get<boolean>(SKIP_RESPONSE_FORMAT_KEY, context.getClass());

        if (skip) {
            return next.handle();
        }

        // El frontend lee body.data cuando success es true.
        return next.handle().pipe(
            map((data: any) => ({
                success: true,
                status: true,
                error: false,
                data,
            })),
        );
    }
}
