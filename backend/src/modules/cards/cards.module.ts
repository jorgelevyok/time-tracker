import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project } from '../../datasources/time_tracker/entities/project.entity.js';
import { TimeEntry } from '../../datasources/time_tracker/entities/time_entry.entity.js';
import { CardsController } from './cards.controller.js';
import { CardsService } from './cards.service.js';
import { ProjectsController } from './projects.controller.js';

@Module({
    imports: [TypeOrmModule.forFeature([TimeEntry, Project], 'TIME_TRACKER')],
    controllers: [CardsController, ProjectsController],
    providers: [CardsService],
    exports: [CardsService],
})
export class CardsModule {}
