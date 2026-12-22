import { IsBoolean, IsEmail, IsString, IsUUID } from 'class-validator';
import { Column, CreateDateColumn, DeleteDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    user_id: number;

    @Column({ type: 'uuid', unique: true, default: () => 'uuid_generate_v4()' })
    @IsUUID()
    user_id_public: string;

    @Column({ type: 'varchar', length: 320, unique: true })
    @IsEmail()
    user_email: string;

    @Column({ type: 'varchar', length: 255, select: false })
    @IsString()
    user_password_hash: string;

    @Column({ type: 'varchar', length: 60 })
    @IsString()
    user_display_name: string;

    @Column({ type: 'boolean', default: true })
    @IsBoolean()
    user_is_active: boolean;

    @Column({ type: 'timestamptz', nullable: true })
    user_last_login_at: Date | null;

    @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    user_created_at: Date;

    @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    user_updated_at: Date;

    @DeleteDateColumn({ type: 'timestamptz', nullable: true })
    user_deleted_at: Date | null;
}
