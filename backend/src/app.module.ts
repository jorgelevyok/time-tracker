/**
 * Módulo raíz de la API.
 * Conecta configuración, base de datos, autenticación, proyectos y registros de tiempo.
 */
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ClsModule } from 'nestjs-cls';
import configuration from './config/configuration.js';
import { TimeTrackerDataSource } from './datasources/time_tracker/time_tracker.datasource.js';
import { AuthGuard } from './guards/auth.guard.js';
import { LoggingMiddleware } from './middlewares/logging.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { CardsModule } from './modules/cards/cards.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { ProjectsModule } from './modules/projects/projects.module.js';
import { UtilsModule } from './utils/utils.module.js';

@Module({
    imports: [
        // Carga .env y expone la configuración a toda la app.
        ConfigModule.forRoot({
            isGlobal: true,
            load: [configuration],
            envFilePath: ['.env'],
        }),
        // Guarda datos del request (por ejemplo el usuario autenticado) en un contexto local.
        ClsModule.forRoot({
            global: true,
            middleware: {
                mount: true,
            },
        }),
        TimeTrackerDataSource,
        UtilsModule,
        AuthModule,
        ProjectsModule,
        CardsModule,
        HealthModule,
    ],
    providers: [
        ConfigService,
        // Todas las rutas piden JWT, salvo las marcadas como públicas.
        { provide: APP_GUARD, useClass: AuthGuard },
    ],
    exports: [ConfigService],
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        // Registra cada request HTTP que entra a la API.
        consumer.apply(LoggingMiddleware).forRoutes('{*path}');
    }
}
