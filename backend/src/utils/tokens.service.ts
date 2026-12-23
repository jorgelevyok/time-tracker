/**
 * Servicio para firmar y verificar JWT.
 */
import { Injectable } from '@nestjs/common';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';

@Injectable()
export class TokensService {
    constructor(private readonly jwtService: JwtService) {}

    /** Genera un token. Si se pasa expiresIn, pisa la expiración por defecto. */
    encode(payload: Record<string, any>, expiresIn?: number): string {
        const options: JwtSignOptions = {};

        if (expiresIn) {
            options.expiresIn = expiresIn;
        }

        return this.jwtService.sign(payload, options);
    }

    /** Verifica el token y devuelve el payload. Lanza error si es inválido o expiró. */
    async decode<T extends object = any>(token: string): Promise<T> {
        return this.jwtService.verifyAsync<T>(token);
    }
}
