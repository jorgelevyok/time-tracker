/**
 * Migración: agrega el dueño opcional de un proyecto (project_user_id).
 * Si queda en null, el proyecto es compartido.
 */
import { MigrationInterface, QueryRunner, TableColumn, TableForeignKey, TableIndex } from 'typeorm';

export class AddProjectUser1788000005000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumn(
            'projects',
            new TableColumn({
                name: 'project_user_id',
                type: 'int',
                isNullable: true,
            }),
        );

        await queryRunner.createForeignKey(
            'projects',
            new TableForeignKey({
                name: 'FK_projects_project_user_id',
                columnNames: ['project_user_id'],
                referencedTableName: 'users',
                referencedColumnNames: ['user_id'],
                onDelete: 'RESTRICT',
                onUpdate: 'NO ACTION',
            }),
        );

        await queryRunner.createIndex(
            'projects',
            new TableIndex({
                name: 'IDX_projects_project_user_id',
                columnNames: ['project_user_id'],
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        const table = await queryRunner.getTable('projects');
        const foreignKey = table?.foreignKeys.find((fk) => fk.columnNames.includes('project_user_id'));

        if (foreignKey) {
            await queryRunner.dropForeignKey('projects', foreignKey);
        }

        await queryRunner.dropIndex('projects', 'IDX_projects_project_user_id');
        await queryRunner.dropColumn('projects', 'project_user_id');
    }
}
