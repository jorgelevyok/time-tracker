/**
 * Módulo de utilidades compartidas.
 * Configura JWT y exporta los servicios de hash y tokens.
 */
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { HashService } from './hash.service.js';
import { TokensService } from './tokens.service.js';

@Module({
    imports: [
        ConfigModule,
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
                const secret = configService.get<string>('jwt.secret');

                // Sin secreto no se pueden firmar ni verificar tokens.
                if (!secret) {
                    throw new Error('JWT_SECRET is not configured!');
                }

                return {
                    secret,
                    // La sesión dura 7 días.
                    signOptions: { expiresIn: '7d' as const },
                };
            },
        }),
    ],
    providers: [TokensService, HashService],
    exports: [TokensService, HashService],
})
export class UtilsModule {}
