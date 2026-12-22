import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { User } from '../../common/decorators/controllers.decorators.js';
import { AuthUserDTO } from '../../common/dto/common.dto.js';
import { CardsService } from './cards.service.js';
import { PostProjectBodyDTO } from './dto/project.dto.js';

@ApiTags('Projects')
@ApiBearerAuth()
@Controller('projects')
export class ProjectsController {
    constructor(private readonly cardsService: CardsService) {}

    @Get()
    list(@User() user: AuthUserDTO) {
        return this.cardsService.listProjects(user);
    }

    @Post()
    create(@User() user: AuthUserDTO, @Body() body: PostProjectBodyDTO) {
        return this.cardsService.createProject(user, body);
    }
}
