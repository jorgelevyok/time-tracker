/**
 * Convierte los errores de class-validator en un BadRequestException
 * con la lista de mensajes, incluyendo errores anidados.
 */
import { BadRequestException } from '@nestjs/common';
import { ValidationError } from 'class-validator';

/** Aplana el árbol de errores de validación. */
const flattenValidationErrors = (errors: ValidationError[]): ValidationError[] => {
    const result: ValidationError[] = [];
    for (const error of errors) {
        if (error.constraints) {
            result.push(error);
        }
        if (error.children?.length) {
            result.push(...flattenValidationErrors(error.children));
        }
    }
    return result;
};

export const validationExceptionFactory = (errors: ValidationError[]) => {
    const flatErrors = flattenValidationErrors(errors);
    const messages = flatErrors.flatMap((error) => (error.constraints ? Object.values(error.constraints) : []));

    return new BadRequestException(messages);
};
