/**
 * Tests unitarios de ProjectsService.
 * Cubren listado, alta, duplicados y visibilidad de proyectos ajenos.
 */
import { describe, expect, it, vi } from 'vitest';
import { AuthUserDTO } from '../../common/dto/common.dto.js';
import { RESPONSES } from '../../config/constants.js';
import { Project } from '../../datasources/time_tracker/entities/project.entity.js';
import { ServiceError } from '../../utils/service.error.js';
import { ProjectsService } from './projects.service.js';

const user: AuthUserDTO = {
    user_id: 7,
    user_id_public: '8d5c2b10-1a2b-4c3d-9e4f-112233445566',
    user_email: 'jorge@email.com',
    user_display_name: 'Jorge Levy',
};

/** Arma un proyecto de prueba. */
function buildProject(overrides: Partial<Project> = {}): Project {
    return {
        project_id: 2,
        project_id_public: '9a1e7c33-2b84-4f06-9d58-7e3a1c6b0d19',
        project_name: 'Backend',
        project_description: 'API y lógica de negocio del registro de horas.',
        project_sort: 2,
        user: null,
        project_created_at: new Date('2026-12-16T12:00:00.000Z'),
        project_updated_at: new Date('2026-12-16T12:00:00.000Z'),
        project_deleted_at: null,
        ...overrides,
    };
}

/** Crea el servicio con el repositorio simulado. */
function createService() {
    const projectQueryBuilder = {
        leftJoin: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        andWhere: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockReturnThis(),
        addOrderBy: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockResolvedValue([buildProject()]),
        getOne: vi.fn().mockResolvedValue(null),
    };
    const projectRepository = {
        find: vi.fn().mockResolvedValue([buildProject()]),
        findOne: vi.fn(),
        create: vi.fn((data: Partial<Project>) => data),
        save: vi.fn(async (project: Partial<Project>) =>
            buildProject({
                ...project,
                project_id_public: '2c9a1d70-4b55-4e18-9f01-77aa88bbccdd',
            }),
        ),
        createQueryBuilder: vi.fn(() => projectQueryBuilder),
    };

    const service = new ProjectsService(projectRepository as never);
    return { service, projectRepository, projectQueryBuilder };
}

describe('ProjectsService', () => {
    it('lists shared and owned projects', async () => {
        const { service, projectQueryBuilder } = createService();

        const projects = await service.list(user);

        expect(projectQueryBuilder.where).toHaveBeenCalledWith('(owner.user_id IS NULL OR owner.user_id = :userId)', {
            userId: 7,
        });
        expect(projects).toEqual([
            {
                project_id_public: '9a1e7c33-2b84-4f06-9d58-7e3a1c6b0d19',
                project_name: 'Backend',
                project_description: 'API y lógica de negocio del registro de horas.',
            },
        ]);
    });

    it('creates a project for the authenticated user', async () => {
        const { service, projectRepository, projectQueryBuilder } = createService();
        projectQueryBuilder.getOne.mockResolvedValueOnce(null).mockResolvedValueOnce(buildProject());

        const project = await service.create(user, {
            project_name: '  Cliente Norte  ',
            project_description: '  Sitio institucional.  ',
        });

        expect(projectRepository.create).toHaveBeenCalledWith(
            expect.objectContaining({
                project_name: 'Cliente Norte',
                project_description: 'Sitio institucional.',
                project_sort: 3,
            }),
        );
        expect(project.project_name).toBe('Cliente Norte');
    });

    it('rejects a duplicate project name', async () => {
        const { service, projectQueryBuilder } = createService();
        projectQueryBuilder.getOne.mockResolvedValue(buildProject());

        await expect(service.create(user, { project_name: 'Backend' })).rejects.toEqual(
            new ServiceError(RESPONSES.DUPLICATE_PROJECT),
        );
    });

    it('rejects an unknown project', async () => {
        const { service, projectRepository } = createService();
        projectRepository.findOne.mockResolvedValue(null);

        await expect(service.findVisible(user, '4f8c2a10-6d3b-4e91-8a27-1b6c9d0e5f42')).rejects.toEqual(
            new ServiceError(RESPONSES.PROJECT_NOT_FOUND),
        );
    });

    it('rejects another user project', async () => {
        const { service, projectRepository } = createService();
        projectRepository.findOne.mockResolvedValue(
            buildProject({
                user: { user_id: 99 } as Project['user'],
            }),
        );

        await expect(service.findVisible(user, '9a1e7c33-2b84-4f06-9d58-7e3a1c6b0d19')).rejects.toEqual(
            new ServiceError(RESPONSES.PROJECT_NOT_FOUND),
        );
    });
});
