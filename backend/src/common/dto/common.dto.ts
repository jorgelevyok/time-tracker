/**
 * Datos del usuario autenticado que viajan en el JWT y en el contexto del request.
 */
export class AuthUserDTO {
    user_id: number;
    user_id_public: string;
    user_email: string;
    user_display_name: string;
}
