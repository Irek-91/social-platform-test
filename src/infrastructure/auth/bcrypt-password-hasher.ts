import bcrypt from 'bcryptjs';
import type { PasswordHasherPort } from '../../application/ports/password-hasher.port';

const SALT_ROUNDS = 10;

export class BcryptPasswordHasher implements PasswordHasherPort {
  public async hash(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

  public async compare(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
}
