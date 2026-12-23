/**
 * Migración: crea la tabla projects e inserta los proyectos compartidos iniciales.
 */
import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateTableProjects1788000003000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: 'projects',
                columns: [
                    {
                        name: 'project_id',
                        type: 'int',
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: 'increment',
                    },
                    {
                        name: 'project_id_public',
                        type: 'uuid',
                        isUnique: true,
                        default: 'uuid_generate_v4()',
                    },
                    {
                        name: 'project_name',
                        type: 'varchar',
                        length: '80',
                    },
                    {
                        name: 'project_description',
                        type: 'varchar',
                        length: '255',
                        isNullable: true,
                    },
                    {
                        name: 'project_sort',
                        type: 'int',
                        default: 0,
                    },
                    {
                        name: 'project_created_at',
                        type: 'timestamptz',
                        default: 'CURRENT_TIMESTAMP',
                    },
                    {
                        name: 'project_updated_at',
                        type: 'timestamptz',
                        default: 'CURRENT_TIMESTAMP',
                    },
                    {
                        name: 'project_deleted_at',
                        type: 'timestamptz',
                        isNullable: true,
                    },
                ],
            }),
            true,
        );

        // Proyectos de ejemplo visibles para todos los usuarios (sin dueño).
        await queryRunner.query(
            `INSERT INTO "projects" ("project_id_public", "project_name", "project_description", "project_sort")
             VALUES ($1, $2, $3, $4), ($5, $6, $7, $8), ($9, $10, $11, $12)`,
            [
                '4f8c2a10-6d3b-4e91-8a27-1b6c9d0e5f42',
                'Frontend',
                'Interfaz y experiencia de Time Tracker.',
                1,
                '9a1e7c33-2b84-4f06-9d58-7e3a1c6b0d19',
                'Backend',
                'API y lógica de negocio del registro de horas.',
                2,
                'c5d0e8a2-71f4-4b3c-a6e9-2f8b4d1a7c60',
                'DevOps',
                'Infraestructura, contenedores y despliegue.',
                3,
            ],
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('projects');
    }
}
