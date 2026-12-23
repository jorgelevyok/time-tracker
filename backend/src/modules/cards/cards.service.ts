/**
 * Lógica de registros de tiempo.
 * Cada registro pertenece a un usuario y a un proyecto visible para ese usuario.
 */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUserDTO } from '../../common/dto/common.dto.js';
import { EntryStatus, RESPONSES } from '../../config/constants.js';
import { TimeEntry } from '../../datasources/time_tracker/entities/time_entry.entity.js';
import { User } from '../../datasources/time_tracker/entities/user.entity.js';
import { ServiceError } from '../../utils/service.error.js';
import { ProjectsService } from '../projects/projects.service.js';
import { GetCardsQueryDTO, PatchCardBodyDTO, PostCardBodyDTO } from './dto/card.dto.js';

@Injectable()
export class CardsService {
    constructor(
        @InjectRepository(TimeEntry, 'TIME_TRACKER')
        private readonly entryRepository: Repository<TimeEntry>,
        private readonly projectsService: ProjectsService,
    ) {}

    /** Lista los registros del usuario, con filtros opcionales. */
    async list(user: AuthUserDTO, query: GetCardsQueryDTO) {
        const entries = this.entryRepository
            .createQueryBuilder('entry')
            .innerJoinAndSelect('entry.project', 'project')
            .innerJoin('entry.user', 'user')
            .where('user.user_id = :userId', { userId: user.user_id })
            .orderBy('entry.entry_date', 'DESC')
            .addOrderBy('entry.entry_created_at', 'DESC');

        if (query.project_id_public) {
            entries.andWhere('project.project_id_public = :projectId', { projectId: query.project_id_public });
        }

        if (query.entry_status) {
            entries.andWhere('entry.entry_status = :status', { status: query.entry_status });
        }

        // Busca el texto en título o descripción, sin distinguir mayúsculas.
        const search = query.search?.trim();
        if (search) {
            entries.andWhere('(entry.entry_title ILIKE :search OR entry.entry_description ILIKE :search)', {
                search: `%${search}%`,
            });
        }

        const result = await entries.getMany();
        return result.map((entry) => this.toCard(entry));
    }

    /** Crea un registro. Si no vienen fecha o estado, usa hoy y PENDING. */
    async create(user: AuthUserDTO, body: PostCardBodyDTO) {
        const project = await this.projectsService.findVisible(user, body.project_id_public);
        const title = body.entry_title.trim();

        if (!title) {
            throw new ServiceError(RESPONSES.BAD_REQUEST);
        }

        const entry = await this.entryRepository.save(
            this.entryRepository.create({
                user: { user_id: user.user_id } as User,
                project,
                entry_title: title,
                entry_description: this.cleanDescription(body.entry_description),
                entry_duration_minutes: body.entry_duration_minutes ?? 0,
                entry_date: body.entry_date ?? new Date().toISOString().slice(0, 10),
                entry_status: body.entry_status ?? EntryStatus.PENDING,
            }),
        );

        entry.project = project;
        return this.toCard(entry);
    }

    /** Actualiza solo los campos enviados. */
    async update(user: AuthUserDTO, entryIdPublic: string, body: PatchCardBodyDTO) {
        const entry = await this.findOwnedEntry(user, entryIdPublic);

        if (body.project_id_public) {
            entry.project = await this.projectsService.findVisible(user, body.project_id_public);
        }

        if (body.entry_title !== undefined) {
            const title = body.entry_title.trim();
            if (!title) {
                throw new ServiceError(RESPONSES.BAD_REQUEST);
            }
            entry.entry_title = title;
        }

        if (body.entry_description !== undefined) {
            entry.entry_description = this.cleanDescription(body.entry_description);
        }

        if (body.entry_duration_minutes !== undefined) {
            entry.entry_duration_minutes = body.entry_duration_minutes;
        }

        if (body.entry_date !== undefined) {
            entry.entry_date = body.entry_date;
        }

        if (body.entry_status !== undefined) {
            entry.entry_status = body.entry_status;
        }

        const saved = await this.entryRepository.save(entry);
        saved.project = entry.project;
        return this.toCard(saved);
    }

    /** Marca el registro como eliminado sin borrarlo físicamente. */
    async remove(user: AuthUserDTO, entryIdPublic: string) {
        const entry = await this.findOwnedEntry(user, entryIdPublic);
        await this.entryRepository.softRemove(entry);
        return { entry_id_public: entry.entry_id_public };
    }

    /** Busca un registro que pertenezca al usuario. */
    private async findOwnedEntry(user: AuthUserDTO, entryIdPublic: string) {
        const entry = await this.entryRepository.findOne({
            where: {
                entry_id_public: entryIdPublic,
                user: { user_id: user.user_id },
            },
            relations: { project: true },
        });

        if (!entry) {
            throw new ServiceError(RESPONSES.CARD_NOT_FOUND);
        }

        return entry;
    }

    /** Convierte una descripción vacía en null. */
    private cleanDescription(description?: string) {
        const value = description?.trim();
        return value ? value : null;
    }

    /** Forma pública del registro que consume el frontend. */
    private toCard(entry: TimeEntry) {
        return {
            entry_id_public: entry.entry_id_public,
            entry_title: entry.entry_title,
            entry_description: entry.entry_description,
            entry_duration_minutes: entry.entry_duration_minutes,
            entry_date: this.formatDate(entry.entry_date),
            entry_status: entry.entry_status,
            entry_created_at: entry.entry_created_at,
            entry_updated_at: entry.entry_updated_at,
            project: {
                project_id_public: entry.project.project_id_public,
                project_name: entry.project.project_name,
                project_description: entry.project.project_description,
            },
        };
    }

    /** Normaliza la fecha a YYYY-MM-DD. */
    private formatDate(value: string | Date) {
        if (value instanceof Date) {
            return value.toISOString().slice(0, 10);
        }
        return String(value).slice(0, 10);
    }
}
