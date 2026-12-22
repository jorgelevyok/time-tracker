import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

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

export class PostSignInBodyDTO {
    @IsEmail()
    user_email: string;

    @IsString()
    @IsNotEmpty()
    user_password: string;
}
