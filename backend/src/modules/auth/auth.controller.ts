/**
 * Endpoints de autenticación.
 * register y login son públicos; me requiere un token válido.
 */
import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthUserDTO } from '../../common/dto/common.dto.js';
import { User } from '../../common/decorators/controllers.decorators.js';
import { Public } from '../../guards/auth.guard.js';
import { AuthService } from './auth.service.js';
import { PostRegisterBodyDTO, PostSignInBodyDTO } from './dto/auth.dto.js';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    /** Crea una cuenta y devuelve token + usuario. */
    @Public()
    @Post('register')
    register(@Body() body: PostRegisterBodyDTO) {
        return this.authService.register(body);
    }

    /** Inicia sesión con email y contraseña. */
    @Public()
    @Post('login')
    login(@Body() body: PostSignInBodyDTO) {
        return this.authService.login(body);
    }

    /** Devuelve el perfil del usuario autenticado. */
    @ApiBearerAuth()
    @Get('me')
    me(@User() user: AuthUserDTO) {
        return this.authService.me(user.user_id);
    }
}
