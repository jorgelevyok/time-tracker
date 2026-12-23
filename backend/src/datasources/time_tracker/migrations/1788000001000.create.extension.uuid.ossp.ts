/**
 * Migración: habilita uuid-ossp para generar UUID en PostgreSQL.
 */
import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateExtensionUuidOssp1788000001000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('DROP EXTENSION IF EXISTS "uuid-ossp";');
    }
}
