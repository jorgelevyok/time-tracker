/**
 * Módulo de registros de tiempo (cards).
 * El frontend consume estos endpoints como /cards.
 */
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TimeEntry } from '../../datasources/time_tracker/entities/time_entry.entity.js';
import { ProjectsModule } from '../projects/projects.module.js';
import { CardsController } from './cards.controller.js';
import { CardsService } from './cards.service.js';

@Module({
    imports: [TypeOrmModule.forFeature([TimeEntry], 'TIME_TRACKER'), ProjectsModule],
    controllers: [CardsController],
    providers: [CardsService],
    exports: [CardsService],
})
export class CardsModule {}
