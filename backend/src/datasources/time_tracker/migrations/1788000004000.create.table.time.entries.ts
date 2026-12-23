/**
 * Migración: crea la tabla time_entries con claves foráneas, índice y checks de duración y estado.
 */
import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateTableTimeEntries1788000004000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: 'time_entries',
                columns: [
                    {
                        name: 'entry_id',
                        type: 'int',
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: 'increment',
                    },
                    {
                        name: 'entry_id_public',
                        type: 'uuid',
                        isUnique: true,
                        default: 'uuid_generate_v4()',
                    },
                    {
                        name: 'entry_user_id',
                        type: 'int',
                    },
                    {
                        name: 'entry_project_id',
                        type: 'int',
                    },
                    {
                        name: 'entry_title',
                        type: 'varchar',
                        length: '120',
                    },
                    {
                        name: 'entry_description',
                        type: 'varchar',
                        length: '500',
                        isNullable: true,
                    },
                    {
                        name: 'entry_duration_minutes',
                        type: 'int',
                        default: 0,
                    },
                    {
                        name: 'entry_date',
                        type: 'date',
                    },
                    {
                        name: 'entry_status',
                        type: 'varchar',
                        length: '20',
                        default: "'PENDING'",
                    },
                    {
                        name: 'entry_created_at',
                        type: 'timestamptz',
                        default: 'CURRENT_TIMESTAMP',
                    },
                    {
                        name: 'entry_updated_at',
                        type: 'timestamptz',
                        default: 'CURRENT_TIMESTAMP',
                    },
                    {
                        name: 'entry_deleted_at',
                        type: 'timestamptz',
                        isNullable: true,
                    },
                ],
                foreignKeys: [
                    {
                        name: 'FK_time_entries_entry_user_id',
                        columnNames: ['entry_user_id'],
                        referencedTableName: 'users',
                        referencedColumnNames: ['user_id'],
                        onDelete: 'CASCADE',
                        onUpdate: 'NO ACTION',
                    },
                    {
                        name: 'FK_time_entries_entry_project_id',
                        columnNames: ['entry_project_id'],
                        referencedTableName: 'projects',
                        referencedColumnNames: ['project_id'],
                        onDelete: 'RESTRICT',
                        onUpdate: 'NO ACTION',
                    },
                ],
                indices: [
                    {
                        name: 'IDX_time_entries_entry_user_id',
                        columnNames: ['entry_user_id'],
                    },
                ],
                checks: [
                    {
                        name: 'CHK_time_entries_duration_non_negative',
                        expression: '"entry_duration_minutes" >= 0',
                    },
                    {
                        name: 'CHK_time_entries_status',
                        expression: `"entry_status" IN ('DONE', 'PENDING', 'NOT_DONE')`,
                    },
                ],
            }),
            true,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('time_entries');
    }
}
