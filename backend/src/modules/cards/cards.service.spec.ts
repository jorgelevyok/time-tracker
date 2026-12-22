import { describe, expect, it, vi } from 'vitest';
import { AuthUserDTO } from '../../common/dto/common.dto.js';
import { EntryStatus, RESPONSES } from '../../config/constants.js';
import { Project } from '../../datasources/time_tracker/entities/project.entity.js';
import { TimeEntry } from '../../datasources/time_tracker/entities/time_entry.entity.js';
import { ServiceError } from '../../utils/service.error.js';
import { CardsService } from './cards.service.js';

const user: AuthUserDTO = {
    user_id: 7,
    user_id_public: '8d5c2b10-1a2b-4c3d-9e4f-112233445566',
    user_email: 'jorge@email.com',
    user_display_name: 'Jorge Levy',
};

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

function buildEntry(overrides: Partial<TimeEntry> = {}): TimeEntry {
    return {
        entry_id: 10,
        entry_id_public: '1f6a0c2e-8b14-4d77-9a31-0c5e7b2d4a18',
        user: { user_id: user.user_id } as TimeEntry['user'],
        project: buildProject(),
        entry_title: 'Implementación de API REST',
        entry_description: 'Desarrollo de endpoints y validaciones.',
        entry_duration_minutes: 240,
        entry_date: '2026-12-15',
        entry_status: EntryStatus.PENDING,
        entry_created_at: new Date('2026-12-15T15:20:00.000Z'),
        entry_updated_at: new Date('2026-12-15T15:20:00.000Z'),
        entry_deleted_at: null,
        ...overrides,
    };
}

function createService() {
    const queryBuilder = {
        innerJoinAndSelect: vi.fn().mockReturnThis(),
        innerJoin: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        andWhere: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockReturnThis(),
        addOrderBy: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockResolvedValue([]),
    };
    const entryRepository = {
        create: vi.fn((data: Partial<TimeEntry>) => data),
        save: vi.fn(async (entry: Partial<TimeEntry>) => buildEntry(entry)),
        findOne: vi.fn(),
        softRemove: vi.fn(async (entry: TimeEntry) => entry),
        createQueryBuilder: vi.fn(() => queryBuilder),
    };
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

    const service = new CardsService(entryRepository as never, projectRepository as never);
    return { service, entryRepository, projectRepository, queryBuilder, projectQueryBuilder };
}

describe('CardsService', () => {
    it('creates a dashboard card for an existing project', async () => {
        const { service, projectRepository, entryRepository } = createService();
        projectRepository.findOne.mockResolvedValue(buildProject());

        const card = await service.create(user, {
            project_id_public: '9a1e7c33-2b84-4f06-9d58-7e3a1c6b0d19',
            entry_title: '  Implementación de API REST  ',
            entry_description: ' Desarrollo de endpoints. ',
            entry_duration_minutes: 240,
            entry_date: '2026-12-15',
            entry_status: EntryStatus.PENDING,
        });

        expect(entryRepository.create).toHaveBeenCalledWith(
            expect.objectContaining({
                entry_title: 'Implementación de API REST',
                entry_description: 'Desarrollo de endpoints.',
                entry_duration_minutes: 240,
            }),
        );
        expect(card.project.project_name).toBe('Backend');
        expect(card.entry_status).toBe(EntryStatus.PENDING);
    });

    it('rejects a card for an unknown project', async () => {
        const { service, projectRepository } = createService();
        projectRepository.findOne.mockResolvedValue(null);

        await expect(
            service.create(user, {
                project_id_public: '4f8c2a10-6d3b-4e91-8a27-1b6c9d0e5f42',
                entry_title: 'Login',
            }),
        ).rejects.toEqual(new ServiceError(RESPONSES.PROJECT_NOT_FOUND));
    });

    it('rejects a card for another user project', async () => {
        const { service, projectRepository } = createService();
        projectRepository.findOne.mockResolvedValue(
            buildProject({
                user: { user_id: 99 } as Project['user'],
            }),
        );

        await expect(
            service.create(user, {
                project_id_public: '9a1e7c33-2b84-4f06-9d58-7e3a1c6b0d19',
                entry_title: 'Login',
            }),
        ).rejects.toEqual(new ServiceError(RESPONSES.PROJECT_NOT_FOUND));
    });

    it('lists shared and owned projects', async () => {
        const { service, projectQueryBuilder } = createService();

        const projects = await service.listProjects(user);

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

        const project = await service.createProject(user, {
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

        await expect(service.createProject(user, { project_name: 'Backend' })).rejects.toEqual(
            new ServiceError(RESPONSES.DUPLICATE_PROJECT),
        );
    });

    it('lists only the authenticated user cards', async () => {
        const { service, queryBuilder } = createService();
        queryBuilder.getMany.mockResolvedValue([buildEntry()]);

        const cards = await service.list(user, { search: 'api', entry_status: EntryStatus.PENDING });

        expect(queryBuilder.where).toHaveBeenCalledWith('user.user_id = :userId', { userId: 7 });
        expect(queryBuilder.andWhere).toHaveBeenCalledWith('entry.entry_status = :status', {
            status: EntryStatus.PENDING,
        });
        expect(cards).toHaveLength(1);
        expect(cards[0].entry_date).toBe('2026-12-15');
    });

    it('rejects updates for a card the user does not own', async () => {
        const { service, entryRepository } = createService();
        entryRepository.findOne.mockResolvedValue(null);

        await expect(
            service.update(user, '1f6a0c2e-8b14-4d77-9a31-0c5e7b2d4a18', { entry_status: EntryStatus.DONE }),
        ).rejects.toEqual(new ServiceError(RESPONSES.CARD_NOT_FOUND));
    });

    it('soft deletes an owned card', async () => {
        const { service, entryRepository } = createService();
        const entry = buildEntry();
        entryRepository.findOne.mockResolvedValue(entry);

        const result = await service.remove(user, entry.entry_id_public);

        expect(entryRepository.softRemove).toHaveBeenCalledWith(entry);
        expect(result).toEqual({ entry_id_public: entry.entry_id_public });
    });
});
