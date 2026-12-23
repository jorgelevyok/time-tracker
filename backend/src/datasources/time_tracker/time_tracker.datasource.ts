/**
 * Datasource de Time Tracker.
 * Conecta TypeORM a PostgreSQL, crea la base si no existe y corre las migraciones al arrancar.
 */
import { Global, Logger, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource, DataSourceOptions, MigrationExecutor } from 'typeorm';
import { Project } from './entities/project.entity.js';
import { TimeEntry } from './entities/time_entry.entity.js';
import { User } from './entities/user.entity.js';
import { CreateExtensionUuidOssp1788000001000 } from './migrations/1788000001000.create.extension.uuid.ossp.js';
import { CreateTableProjects1788000003000 } from './migrations/1788000003000.create.table.projects.js';
import { CreateTableTimeEntries1788000004000 } from './migrations/1788000004000.create.table.time.entries.js';
import { AddProjectUser1788000005000 } from './migrations/1788000005000.add.project.user.js';
import { CreateTableUsers1788000002000 } from './migrations/1788000002000.create.table.users.js';

const dataSourceName = 'TIME_TRACKER';

@Global()
@Module({
    imports: [
        ConfigModule,
        TypeOrmModule.forRootAsync({
            name: dataSourceName,
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService): DataSourceOptions => {
                const databaseName = configService.get<string>('databases.time_tracker.name');

                // Evita interpolar un nombre de base inseguro en SQL.
                if (!databaseName || !/^[A-Za-z0-9_]+$/.test(databaseName)) {
                    throw new Error('Invalid TIME_TRACKER_DATABASE_NAME');
                }

                return {
                    type: 'postgres',
                    host: configService.get<string>('databases.time_tracker.host'),
                    port: configService.get<number>('databases.time_tracker.port'),
                    username: configService.get<string>('databases.time_tracker.username'),
                    password: configService.get<string>('databases.time_tracker.password'),
                    database: databaseName,
                    schema: 'public',
                    // El esquema lo manejan las migraciones, no synchronize.
                    synchronize: false,
                    logging: configService.get<boolean>('debug', false),
                    entities: [User, Project, TimeEntry],
                    migrations: [
                        CreateExtensionUuidOssp1788000001000,
                        CreateTableUsers1788000002000,
                        CreateTableProjects1788000003000,
                        CreateTableTimeEntries1788000004000,
                        AddProjectUser1788000005000,
                    ],
                };
            },
            dataSourceFactory: async (options?: DataSourceOptions) => {
                if (!options || options.type !== 'postgres') {
                    throw new Error('Postgres options are required');
                }

                const logger = new Logger(dataSourceName);
                const databaseName = options.database;

                if (typeof databaseName !== 'string' || !/^[A-Za-z0-9_]+$/.test(databaseName)) {
                    throw new Error('Invalid database name');
                }

                // Se conecta a la base postgres para poder crear time_tracker si falta.
                const admin = new DataSource({
                    type: 'postgres',
                    host: options.host,
                    port: options.port,
                    username: options.username,
                    password: options.password,
                    database: 'postgres',
                });

                try {
                    await admin.initialize();
                    const result: unknown[] = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1;', [
                        databaseName,
                    ]);

                    if (result.length < 1) {
                        await admin.query(`CREATE DATABASE "${databaseName}";`);
                    }
                    await admin.destroy();
                } catch (error) {
                    logger.error('Error connecting to the default database', error);
                    throw error;
                }

                const dataSource = new DataSource(options);

                try {
                    await dataSource.initialize();
                    logger.log('Database connected successfully');

                    await dataSource.query('CREATE SCHEMA IF NOT EXISTS public');
                    await dataSource.query('GRANT ALL ON SCHEMA public TO public');
                    await dataSource.query('GRANT ALL ON SCHEMA public TO postgres');

                    // Aplica solo las migraciones que todavía no corrieron.
                    const migrationExecutor = new MigrationExecutor(dataSource);
                    await migrationExecutor.executePendingMigrations();

                    logger.log('Migrations executed successfully');
                    return dataSource;
                } catch (error) {
                    logger.error('Error during database initialization', error);
                    throw error;
                }
            },
        }),
    ],
    exports: [TypeOrmModule],
})
export class TimeTrackerDataSource {}
