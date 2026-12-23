/**
 * Lógica de autenticación.
 * Registra usuarios, valida credenciales y emite un JWT de sesión.
 */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RESPONSES } from '../../config/constants.js';
import { User } from '../../datasources/time_tracker/entities/user.entity.js';
import { HashService } from '../../utils/hash.service.js';
import { ServiceError } from '../../utils/service.error.js';
import { TokensService } from '../../utils/tokens.service.js';
import { PostRegisterBodyDTO, PostSignInBodyDTO } from './dto/auth.dto.js';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User, 'TIME_TRACKER')
        private readonly userRepository: Repository<User>,
        private readonly tokensService: TokensService,
        private readonly hashService: HashService,
    ) {}

    /** Crea la cuenta si el email no existe y abre una sesión. */
    async register(body: PostRegisterBodyDTO) {
        const email = body.user_email.toLowerCase().trim();
        const existingEmail = await this.userRepository.findOne({
            where: { user_email: email },
            select: { user_id: true },
        });

        if (existingEmail) {
            throw new ServiceError(RESPONSES.DUPLICATE_EMAIL);
        }

        const user = await this.userRepository.save(
            this.userRepository.create({
                user_email: email,
                user_password_hash: this.hashService.bcrypt(body.user_password),
                user_display_name: body.user_display_name.trim(),
                user_is_active: true,
            }),
        );

        return this.issueSession(user);
    }

    /** Valida email, estado de la cuenta y contraseña, y abre una sesión. */
    async login(body: PostSignInBodyDTO) {
        const email = body.user_email.toLowerCase().trim();
        const user = await this.findUserByEmail(email);

        if (!user) {
            throw new ServiceError(RESPONSES.EMAIL_NOT_REGISTERED);
        }

        if (!user.user_is_active) {
            throw new ServiceError(RESPONSES.ACCOUNT_DEACTIVATED);
        }

        if (!this.hashService.verify(body.user_password, user.user_password_hash)) {
            throw new ServiceError(RESPONSES.INCORRECT_PASSWORD);
        }

        return this.issueSession(user);
    }

    /** Devuelve el usuario activo asociado al token. */
    async me(userId: number) {
        const user = await this.userRepository.findOne({
            where: { user_id: userId, user_is_active: true },
        });

        if (!user) {
            throw new ServiceError(RESPONSES.UNAUTHORIZED);
        }

        return this.toPublicUser(user);
    }

    /** Busca por email e incluye el hash, que por defecto no se selecciona. */
    private findUserByEmail(email: string) {
        return this.userRepository
            .createQueryBuilder('user')
            .addSelect('user.user_password_hash')
            .where('user.user_email = :email', { email })
            .getOne();
    }

    /** Actualiza el último login y genera el token de sesión. */
    private async issueSession(user: User) {
        user.user_last_login_at = new Date();
        const savedUser = await this.userRepository.save(user);
        const token = this.tokensService.encode({
            user_id: savedUser.user_id,
            user_id_public: savedUser.user_id_public,
            user_email: savedUser.user_email,
            user_display_name: savedUser.user_display_name,
        });

        return {
            token,
            user: this.toPublicUser(savedUser),
        };
    }

    /** Quita el hash y otros datos internos antes de responder al cliente. */
    private toPublicUser(user: User) {
        return {
            user_id: user.user_id,
            user_id_public: user.user_id_public,
            user_email: user.user_email,
            user_display_name: user.user_display_name,
            user_is_active: user.user_is_active,
            user_last_login_at: user.user_last_login_at,
            user_created_at: user.user_created_at,
            user_updated_at: user.user_updated_at,
        };
    }
}
