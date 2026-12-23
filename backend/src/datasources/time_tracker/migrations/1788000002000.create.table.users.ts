/**
 * Migración: crea la tabla users.
 */
import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateTableUsers1788000002000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: 'users',
                columns: [
                    {
                        name: 'user_id',
                        type: 'int',
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: 'increment',
                    },
                    {
                        name: 'user_id_public',
                        type: 'uuid',
                        isUnique: true,
                        default: 'uuid_generate_v4()',
                    },
                    {
                        name: 'user_email',
                        type: 'varchar',
                        length: '320',
                        isUnique: true,
                    },
                    {
                        name: 'user_password_hash',
                        type: 'varchar',
                        length: '255',
                    },
                    {
                        name: 'user_display_name',
                        type: 'varchar',
                        length: '60',
                    },
                    {
                        name: 'user_is_active',
                        type: 'boolean',
                        default: true,
                    },
                    {
                        name: 'user_last_login_at',
                        type: 'timestamptz',
                        isNullable: true,
                    },
                    {
                        name: 'user_created_at',
                        type: 'timestamptz',
                        default: 'CURRENT_TIMESTAMP',
                    },
                    {
                        name: 'user_updated_at',
                        type: 'timestamptz',
                        default: 'CURRENT_TIMESTAMP',
                    },
                    {
                        name: 'user_deleted_at',
                        type: 'timestamptz',
                        isNullable: true,
                    },
                ],
            }),
            true,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('users');
    }
}
