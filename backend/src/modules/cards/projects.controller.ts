import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CardsService } from './cards.service.js';

@ApiTags('Projects')
@ApiBearerAuth()
@Controller('projects')
export class ProjectsController {
    constructor(private readonly cardsService: CardsService) {}

    @Get()
    list() {
        return this.cardsService.listProjects();
    }
}
