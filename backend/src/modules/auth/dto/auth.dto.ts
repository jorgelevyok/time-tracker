/**
 * DTOs de autenticación.
 * Validan el body de registro y de inicio de sesión.
 */
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

/** Datos para crear una cuenta. La contraseña debe tener al menos 8 caracteres. */
export class PostRegisterBodyDTO {
    @IsEmail()
    user_email: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    @MaxLength(255)
    user_password: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(60)
    user_display_name: string;
}

/** Datos para iniciar sesión. */
export class PostSignInBodyDTO {
    @IsEmail()
    user_email: string;

    @IsString()
    @IsNotEmpty()
    user_password: string;
}
