/**
 * Entidad de registros de tiempo.
 * Cada fila es una tarea con duración, fecha, estado, usuario y proyecto.
 */
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { EntryStatus } from '../../../config/constants.js';
import { Project } from './project.entity.js';
import { User } from './user.entity.js';

@Entity('time_entries')
export class TimeEntry {
    @PrimaryGeneratedColumn()
    entry_id: number;

    /** UUID público que usa el frontend en editar y eliminar. */
    @Column({ type: 'uuid', unique: true, default: () => 'uuid_generate_v4()' })
    entry_id_public: string;

    /** Usuario dueño del registro. */
    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: 'entry_user_id' })
    user: User;

    /** Proyecto al que se imputa el tiempo. */
    @ManyToOne(() => Project, { nullable: false })
    @JoinColumn({ name: 'entry_project_id' })
    project: Project;

    @Column({ type: 'varchar', length: 120 })
    entry_title: string;

    @Column({ type: 'varchar', length: 500, nullable: true })
    entry_description: string | null;

    /** Duración en minutos. El máximo de negocio es 1440 (un día). */
    @Column({ type: 'int', default: 0 })
    entry_duration_minutes: number;

    /** Fecha del registro en formato YYYY-MM-DD. */
    @Column({ type: 'date' })
    entry_date: string;

    /** DONE, PENDING o NOT_DONE. */
    @Column({ type: 'varchar', length: 20, default: EntryStatus.PENDING })
    entry_status: EntryStatus;

    @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    entry_created_at: Date;

    @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    entry_updated_at: Date;

    @DeleteDateColumn({ type: 'timestamptz', nullable: true })
    entry_deleted_at: Date | null;
}
