/**
 * DTO para crear un proyecto.
 */
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class PostProjectBodyDTO {
    @IsString()
    @IsNotEmpty()
    @MaxLength(80)
    project_name: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    project_description?: string;
}
