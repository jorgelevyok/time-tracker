/**
 * Entidad de proyectos.
 * Un proyecto puede ser compartido (sin dueño) o pertenecer a un usuario.
 */
import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity.js';

@Entity('projects')
export class Project {
    @PrimaryGeneratedColumn()
    project_id: number;

    /** UUID público que usa el frontend. */
    @Column({ type: 'uuid', unique: true, default: () => 'uuid_generate_v4()' })
    project_id_public: string;

    /** Dueño del proyecto. null significa que es un proyecto compartido. */
    @ManyToOne(() => User, { nullable: true })
    @JoinColumn({ name: 'project_user_id' })
    user: User | null;

    @Column({ type: 'varchar', length: 80 })
    project_name: string;

    @Column({ type: 'varchar', length: 255, nullable: true })
    project_description: string | null;

    /** Orden de aparición en el listado. */
    @Column({ type: 'int', default: 0 })
    project_sort: number;

    @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    project_created_at: Date;

    @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    project_updated_at: Date;

    @DeleteDateColumn({ type: 'timestamptz', nullable: true })
    project_deleted_at: Date | null;
}
