import type { User } from '../../domain/user/user';
import type { UserRole } from '../../domain/user/user-role';

export interface CreateUserPayload {
  email: string;
  role: UserRole;
  passwordHash: string;
}

export interface UserRepositoryPort {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(payload: CreateUserPayload): Promise<User>;
}
