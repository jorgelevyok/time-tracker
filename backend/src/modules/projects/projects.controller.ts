/**
 * Endpoints de proyectos.
 * Todas las rutas requieren autenticación.
 */
import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { User } from '../../common/decorators/controllers.decorators.js';
import { AuthUserDTO } from '../../common/dto/common.dto.js';
import { PostProjectBodyDTO } from './dto/project.dto.js';
import { ProjectsService } from './projects.service.js';

@ApiTags('Projects')
@ApiBearerAuth()
@Controller('projects')
export class ProjectsController {
    constructor(private readonly projectsService: ProjectsService) {}

    /** Lista los proyectos del usuario y los compartidos. */
    @Get()
    list(@User() user: AuthUserDTO) {
        return this.projectsService.list(user);
    }

    /** Crea un proyecto para el usuario autenticado. */
    @Post()
    create(@User() user: AuthUserDTO, @Body() body: PostProjectBodyDTO) {
        return this.projectsService.create(user, body);
    }
}
