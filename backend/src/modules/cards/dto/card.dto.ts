/**
 * DTOs de registros de tiempo.
 * Validan alta, edición, filtros y el parámetro de ruta.
 */
import { EntryStatus } from '../../../config/constants.js';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, IsUUID, Matches, Max, MaxLength, Min } from 'class-validator';

/** Body para crear un registro. El proyecto y el título son obligatorios. */
export class PostCardBodyDTO {
    @IsUUID()
    project_id_public: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(120)
    entry_title: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    entry_description?: string;

    @IsOptional()
    @IsInt()
    @Min(0)
    @Max(1440)
    entry_duration_minutes?: number;

    @IsOptional()
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    entry_date?: string;

    @IsOptional()
    @IsEnum(EntryStatus)
    entry_status?: EntryStatus;
}

/** Body para editar un registro. Todos los campos son opcionales. */
export class PatchCardBodyDTO {
    @IsOptional()
    @IsUUID()
    project_id_public?: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(120)
    entry_title?: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    entry_description?: string;

    @IsOptional()
    @IsInt()
    @Min(0)
    @Max(1440)
    entry_duration_minutes?: number;

    @IsOptional()
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    entry_date?: string;

    @IsOptional()
    @IsEnum(EntryStatus)
    entry_status?: EntryStatus;
}

/** Filtros opcionales del listado. */
export class GetCardsQueryDTO {
    @IsOptional()
    @IsUUID()
    project_id_public?: string;

    @IsOptional()
    @IsEnum(EntryStatus)
    entry_status?: EntryStatus;

    @IsOptional()
    @IsString()
    @MaxLength(120)
    search?: string;
}

/** UUID público del registro en la URL. */
export class CardParamDTO {
    @IsUUID()
    entry_id_public: string;
}
