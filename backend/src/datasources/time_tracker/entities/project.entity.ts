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

    @Column({ type: 'uuid', unique: true, default: () => 'uuid_generate_v4()' })
    project_id_public: string;

    @ManyToOne(() => User, { nullable: true })
    @JoinColumn({ name: 'project_user_id' })
    user: User | null;

    @Column({ type: 'varchar', length: 80 })
    project_name: string;

    @Column({ type: 'varchar', length: 255, nullable: true })
    project_description: string | null;

    @Column({ type: 'int', default: 0 })
    project_sort: number;

    @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    project_created_at: Date;

    @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    project_updated_at: Date;

    @DeleteDateColumn({ type: 'timestamptz', nullable: true })
    project_deleted_at: Date | null;
}
