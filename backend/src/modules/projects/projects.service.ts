/**
 * Lógica de proyectos.
 * Un usuario ve sus proyectos y los que no tienen dueño (compartidos).
 */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUserDTO } from '../../common/dto/common.dto.js';
import { RESPONSES } from '../../config/constants.js';
import { Project } from '../../datasources/time_tracker/entities/project.entity.js';
import { User } from '../../datasources/time_tracker/entities/user.entity.js';
import { ServiceError } from '../../utils/service.error.js';
import { PostProjectBodyDTO } from './dto/project.dto.js';

@Injectable()
export class ProjectsService {
    constructor(
        @InjectRepository(Project, 'TIME_TRACKER')
        private readonly projectRepository: Repository<Project>,
    ) {}

    /** Devuelve los proyectos visibles, ordenados por sort y nombre. */
    async list(user: AuthUserDTO) {
        const projects = await this.visibleProjectsQuery(user)
            .orderBy('project.project_sort', 'ASC')
            .addOrderBy('project.project_name', 'ASC')
            .getMany();

        return projects.map((project) => this.toProject(project));
    }

    /** Crea un proyecto propio. Rechaza nombres duplicados (sin distinguir mayúsculas). */
    async create(user: AuthUserDTO, body: PostProjectBodyDTO) {
        const name = body.project_name.trim();

        if (!name) {
            throw new ServiceError(RESPONSES.BAD_REQUEST);
        }

        const duplicate = await this.visibleProjectsQuery(user)
            .andWhere('LOWER(project.project_name) = LOWER(:name)', { name })
            .getOne();

        if (duplicate) {
            throw new ServiceError(RESPONSES.DUPLICATE_PROJECT);
        }

        // El nuevo proyecto queda al final de la lista.
        const lastProject = await this.visibleProjectsQuery(user)
            .orderBy('project.project_sort', 'DESC')
            .getOne();

        const project = await this.projectRepository.save(
            this.projectRepository.create({
                user: { user_id: user.user_id } as User,
                project_name: name,
                project_description: this.cleanDescription(body.project_description),
                project_sort: (lastProject?.project_sort ?? 0) + 1,
            }),
        );

        return this.toProject(project);
    }

    /**
     * Busca un proyecto que el usuario pueda usar.
     * Sirve para asociar registros de tiempo. Falla si no existe o es de otra persona.
     */
    async findVisible(user: AuthUserDTO, projectIdPublic: string) {
        const project = await this.projectRepository.findOne({
            where: { project_id_public: projectIdPublic },
            relations: { user: true },
        });

        if (!project || (project.user && project.user.user_id !== user.user_id)) {
            throw new ServiceError(RESPONSES.PROJECT_NOT_FOUND);
        }

        return project;
    }

    /** Query base: proyectos sin dueño o del usuario autenticado. */
    private visibleProjectsQuery(user: AuthUserDTO) {
        return this.projectRepository
            .createQueryBuilder('project')
            .leftJoin('project.user', 'owner')
            .where('(owner.user_id IS NULL OR owner.user_id = :userId)', { userId: user.user_id });
    }

    /** Forma pública del proyecto que consume el frontend. */
    private toProject(project: Project) {
        return {
            project_id_public: project.project_id_public,
            project_name: project.project_name,
            project_description: project.project_description,
        };
    }

    /** Convierte una descripción vacía en null. */
    private cleanDescription(description?: string) {
        const value = description?.trim();
        return value ? value : null;
    }
}
