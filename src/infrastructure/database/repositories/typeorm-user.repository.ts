import type {
  UserRepositoryPort,
  CreateUserPayload
} from '../../../application/ports/user-repository.port';
import type { User } from '../../../domain/user/user';
import { QueryFailedError } from 'typeorm';
import type { Repository } from 'typeorm';
import type { UserOrmEntity } from '../entities/user.orm-entity';
import { ConflictError } from '../../../shared/errors/app-error';

const mapUser = (entity: UserOrmEntity): User => ({
  id: entity.id,
  email: entity.email,
  role: entity.role,
  passwordHash: entity.passwordHash,
  createdAt: entity.createdAt,
  updatedAt: entity.updatedAt
});

export class TypeOrmUserRepository implements UserRepositoryPort {
  public constructor(private readonly repository: Repository<UserOrmEntity>) {}

  public async findByEmail(email: string): Promise<User | null> {
    const user = await this.repository.findOne({
      where: { email },
      select: {
        id: true,
        email: true,
        role: true,
        passwordHash: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return user ? mapUser(user) : null;
  }

  public async findById(id: string): Promise<User | null> {
    const user = await this.repository.findOne({
      where: { id },
      select: {
        id: true,
        email: true,
        role: true,
        passwordHash: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return user ? mapUser(user) : null;
  }

  public async create(payload: CreateUserPayload): Promise<User> {
    const entity = this.repository.create({
      email: payload.email,
      role: payload.role,
      passwordHash: payload.passwordHash
    });

    try {
      const created = await this.repository.save(entity);
      return mapUser(created);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        typeof error.driverError === 'object' &&
        error.driverError !== null &&
        'code' in error.driverError &&
        error.driverError.code === 'ER_DUP_ENTRY'
      ) {
        throw new ConflictError('User already exists', { field: 'email' });
      }

      throw error;
    }
  }
}
