/**
 * Módulo de proyectos.
 * Lista y crea los proyectos visibles para el usuario autenticado.
 */
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project } from '../../datasources/time_tracker/entities/project.entity.js';
import { ProjectsController } from './projects.controller.js';
import { ProjectsService } from './projects.service.js';

@Module({
    imports: [TypeOrmModule.forFeature([Project], 'TIME_TRACKER')],
    controllers: [ProjectsController],
    providers: [ProjectsService],
    exports: [ProjectsService],
})
export class ProjectsModule {}
