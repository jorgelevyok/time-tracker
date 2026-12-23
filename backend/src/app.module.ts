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
import { ProjectsModule } from './modules/projects/projects.module.js';
import { UtilsModule } from './utils/utils.module.js';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            load: [configuration],
            envFilePath: ['.env'],
        }),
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
    ],
    providers: [ConfigService, { provide: APP_GUARD, useClass: AuthGuard }],
    exports: [ConfigService],
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer.apply(LoggingMiddleware).forRoutes('{*path}');
    }
}
