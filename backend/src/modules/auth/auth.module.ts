/**
 * Módulo de autenticación.
 * Expone registro, login y consulta del usuario actual.
 */
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../../datasources/time_tracker/entities/user.entity.js';
import { UtilsModule } from '../../utils/utils.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

@Module({
    imports: [TypeOrmModule.forFeature([User], 'TIME_TRACKER'), UtilsModule],
    controllers: [AuthController],
    providers: [AuthService],
    exports: [AuthService],
})
export class AuthModule {}
