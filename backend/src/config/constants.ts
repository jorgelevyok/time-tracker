/**
 * Constantes compartidas de la API: estados de un registro y mensajes de error bilingües.
 */

/** Estados posibles de un registro de tiempo. */
export enum EntryStatus {
    DONE = 'DONE',
    PENDING = 'PENDING',
    NOT_DONE = 'NOT_DONE',
}

/** Catálogo de respuestas de error. Cada una tiene código HTTP y mensaje en español e inglés. */
export const RESPONSES = {
    INTERNAL_SERVER_ERROR: {
        statusCode: 500,
        message: {
            es: 'Error del servidor',
            en: 'Internal server error',
        },
    },
    UNAUTHORIZED: {
        statusCode: 401,
        message: {
            es: 'No autorizado',
            en: 'Unauthorized',
        },
    },
    NOT_FOUND: {
        statusCode: 404,
        message: {
            es: 'No se encontró ningún resultado',
            en: 'No results were found',
        },
    },
    EMAIL_NOT_REGISTERED: {
        statusCode: 404,
        message: {
            es: 'El email no se encuentra registrado',
            en: 'Email is not registered',
        },
    },
    INCORRECT_PASSWORD: {
        statusCode: 401,
        message: {
            es: 'Contraseña incorrecta',
            en: 'Incorrect password',
        },
    },
    BAD_REQUEST: {
        statusCode: 400,
        message: {
            es: 'La solicitud es incorrecta o no válida',
            en: 'The request is incorrect or invalid',
        },
    },
    ACCOUNT_DEACTIVATED: {
        statusCode: 401,
        message: {
            es: 'Cuenta desactivada',
            en: 'Account deactivated',
        },
    },
    DUPLICATE_EMAIL: {
        statusCode: 400,
        message: {
            es: 'El correo ya está registrado',
            en: 'Email already registered',
        },
    },
    PROJECT_NOT_FOUND: {
        statusCode: 404,
        message: {
            es: 'No se encontró el proyecto',
            en: 'Project was not found',
        },
    },
    DUPLICATE_PROJECT: {
        statusCode: 400,
        message: {
            es: 'Ya existe un proyecto con ese nombre',
            en: 'A project with that name already exists',
        },
    },
    CARD_NOT_FOUND: {
        statusCode: 404,
        message: {
            es: 'No se encontró el registro',
            en: 'Time entry was not found',
        },
    },
} as const;
