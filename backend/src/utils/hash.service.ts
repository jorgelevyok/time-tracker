/**
 * Servicio de hash.
 * Protege contraseñas con bcrypt y genera UUID cuando hace falta.
 */
import { Injectable } from '@nestjs/common';
import { compareSync, genSaltSync, hashSync } from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class HashService {
    private readonly SALT_ROUNDS = 10;

    /** Hashea un texto (por ejemplo una contraseña) para guardarlo en la base. */
    bcrypt(value: string): string {
        const salt = genSaltSync(this.SALT_ROUNDS);
        return hashSync(value, salt);
    }

    /** Compara un texto plano con el hash guardado. */
    verify(value: string, hash: string): boolean {
        return compareSync(value, hash);
    }

    /** Genera un UUID v4. */
    generateUUID(): string {
        return uuidv4();
    }
}
