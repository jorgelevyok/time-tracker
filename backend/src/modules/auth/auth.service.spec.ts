/**
 * Tests unitarios de AuthService.
 * Cubren registro, login y los rechazos por email, cuenta o contraseña.
 */
import { describe, expect, it, vi } from 'vitest';
import { RESPONSES } from '../../config/constants.js';
import { User } from '../../datasources/time_tracker/entities/user.entity.js';
import { ServiceError } from '../../utils/service.error.js';
import { AuthService } from './auth.service.js';

/** Arma un usuario de prueba. */
function buildUser(overrides: Partial<User> = {}): User {
    return {
        user_id: 1,
        user_id_public: '8d5c2b10-1a2b-4c3d-9e4f-112233445566',
        user_email: 'jorge@email.com',
        user_password_hash: 'hashed:secret123',
        user_display_name: 'Jorge Levy',
        user_is_active: true,
        user_last_login_at: null,
        user_created_at: new Date('2026-12-16T12:00:00.000Z'),
        user_updated_at: new Date('2026-12-16T12:00:00.000Z'),
        user_deleted_at: null,
        ...overrides,
    };
}

/** Crea el servicio con repositorio, tokens y hash simulados. */
function createService() {
    const queryBuilder = {
        addSelect: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        getOne: vi.fn(),
    };
    const userRepository = {
        findOne: vi.fn(),
        create: vi.fn((data: Partial<User>) => data),
        save: vi.fn(async (user: User) => user),
        createQueryBuilder: vi.fn(() => queryBuilder),
    };
    const tokensService = { encode: vi.fn().mockReturnValue('token') };
    const hashService = {
        bcrypt: vi.fn((value: string) => `hashed:${value}`),
        verify: vi.fn((value: string, hash: string) => hash === `hashed:${value}`),
    };

    const service = new AuthService(userRepository as never, tokensService as never, hashService as never);
    return { service, userRepository, queryBuilder, tokensService, hashService };
}

describe('AuthService', () => {
    it('registers a new account and returns a session', async () => {
        const { service, userRepository, tokensService } = createService();
        userRepository.findOne.mockResolvedValue(null);
        userRepository.save.mockImplementation(async (user: User) => buildUser(user));

        const result = await service.register({
            user_email: ' Jorge@Email.com ',
            user_password: 'secret123',
            user_display_name: ' Jorge Levy ',
        });

        expect(userRepository.create).toHaveBeenCalledWith(
            expect.objectContaining({
                user_email: 'jorge@email.com',
                user_password_hash: 'hashed:secret123',
                user_display_name: 'Jorge Levy',
            }),
        );
        expect(tokensService.encode).toHaveBeenCalledWith(
            expect.objectContaining({ user_email: 'jorge@email.com', user_display_name: 'Jorge Levy' }),
        );
        expect(result.token).toBe('token');
        expect(result.user).not.toHaveProperty('user_password_hash');
    });

    it('rejects a duplicated email', async () => {
        const { service, userRepository } = createService();
        userRepository.findOne.mockResolvedValue(buildUser());

        await expect(
            service.register({
                user_email: 'jorge@email.com',
                user_password: 'secret123',
                user_display_name: 'Jorge',
            }),
        ).rejects.toEqual(new ServiceError(RESPONSES.DUPLICATE_EMAIL));
    });

    it('logs in with a valid password', async () => {
        const { service, queryBuilder } = createService();
        queryBuilder.getOne.mockResolvedValue(buildUser());

        const result = await service.login({
            user_email: 'jorge@email.com',
            user_password: 'secret123',
        });

        expect(result.token).toBe('token');
        expect(result.user.user_email).toBe('jorge@email.com');
    });

    it('rejects an unknown email', async () => {
        const { service, queryBuilder } = createService();
        queryBuilder.getOne.mockResolvedValue(null);

        await expect(service.login({ user_email: 'missing@email.com', user_password: 'secret123' })).rejects.toEqual(
            new ServiceError(RESPONSES.EMAIL_NOT_REGISTERED),
        );
    });

    it('rejects a deactivated account', async () => {
        const { service, queryBuilder } = createService();
        queryBuilder.getOne.mockResolvedValue(buildUser({ user_is_active: false }));

        await expect(service.login({ user_email: 'jorge@email.com', user_password: 'secret123' })).rejects.toEqual(
            new ServiceError(RESPONSES.ACCOUNT_DEACTIVATED),
        );
    });

    it('rejects an incorrect password', async () => {
        const { service, queryBuilder } = createService();
        queryBuilder.getOne.mockResolvedValue(buildUser());

        await expect(service.login({ user_email: 'jorge@email.com', user_password: 'wrong-pass' })).rejects.toEqual(
            new ServiceError(RESPONSES.INCORRECT_PASSWORD),
        );
    });
});
