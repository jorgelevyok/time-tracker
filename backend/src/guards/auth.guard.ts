/**
 * Guard global de autenticación.
 * Exige un Bearer token válido, salvo en rutas marcadas con @Public().
 */
import { CanActivate, ExecutionContext, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { ClsService } from 'nestjs-cls';
import { RESPONSES } from '../config/constants.js';
import { ServiceError } from '../utils/service.error.js';
import { TokensService } from '../utils/tokens.service.js';

/** Clave de metadata para marcar un endpoint como público. */
export const IS_PUBLIC_KEY = 'isPublic';

/** Decorador para saltar la autenticación en login, registro u otras rutas abiertas. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        private readonly tokensService: TokensService,
        private readonly reflector: Reflector,
        private readonly cls: ClsService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        // Mira si el handler o el controller están marcados como públicos.
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        const request: Request = context.switchToHttp().getRequest();
        const token = this.extractTokenFromHeader(request);

        if (isPublic) {
            // En rutas públicas, si llega un token válido igual se guarda el usuario.
            if (token) {
                try {
                    const payload = await this.tokensService.decode(token);
                    this.cls.set('authUser', payload);
                } catch {
                    // Public endpoint: ignore invalid/missing auth.
                }
            }
            return true;
        }

        if (!token) {
            throw new ServiceError(RESPONSES.UNAUTHORIZED);
        }

        try {
            // Decodifica el JWT y deja el usuario disponible para @User().
            const payload = await this.tokensService.decode(token);
            this.cls.set('authUser', payload);
        } catch {
            throw new ServiceError(RESPONSES.UNAUTHORIZED);
        }

        return true;
    }

    /** Extrae el token del header Authorization: Bearer <token>. */
    private extractTokenFromHeader(request: Request): string | undefined {
        const [type, token] = request.headers.authorization?.split(' ') ?? [];
        return type === 'Bearer' ? token : undefined;
    }
}
