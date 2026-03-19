import { GetMeUseCase } from '../../src/application/use-cases/auth/get-me.use-case';
import { LoginUseCase } from '../../src/application/use-cases/auth/login.use-case';
import { RegisterUseCase } from '../../src/application/use-cases/auth/register.use-case';
import type { PasswordHasherPort } from '../../src/application/ports/password-hasher.port';
import type { TokenServicePort } from '../../src/application/ports/token-service.port';
import type {
  CreateUserPayload,
  UserRepositoryPort
} from '../../src/application/ports/user-repository.port';
import type { User } from '../../src/domain/user/user';
import { ConflictError, UnauthorizedError } from '../../src/shared/errors/app-error';

class InMemoryUserRepository implements UserRepositoryPort {
  public users = new Map<string, User>();

  public async findByEmail(email: string): Promise<User | null> {
    for (const user of this.users.values()) {
      if (user.email === email) {
        return user;
      }
    }
    return null;
  }

  public async findById(id: string): Promise<User | null> {
    return this.users.get(id) ?? null;
  }

  public async create(payload: CreateUserPayload): Promise<User> {
    const user: User = {
      id: String(this.users.size + 1),
      email: payload.email,
      role: payload.role,
      passwordHash: payload.passwordHash,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.set(user.id, user);
    return user;
  }
}

class StubPasswordHasher implements PasswordHasherPort {
  public async hash(password: string): Promise<string> {
    return `hashed_${password}`;
  }

  public async compare(password: string, hash: string): Promise<boolean> {
    return hash === `hashed_${password}`;
  }
}

class StubTokenService implements TokenServicePort {
  public signAccessToken(payload: {
    userId: string;
    email: string;
    role: 'USER' | 'ADMIN';
  }): string {
    return `${payload.userId}:${payload.email}:${payload.role}`;
  }

  public verifyAccessToken(token: string): {
    userId: string;
    email: string;
    role: 'USER' | 'ADMIN';
  } {
    const [userId, email, role] = token.split(':');
    return { userId, email, role: role as 'USER' | 'ADMIN' };
  }
}

describe('Auth use cases', () => {
  it('registers a new user', async () => {
    const repository = new InMemoryUserRepository();
    const useCase = new RegisterUseCase(
      repository,
      new StubPasswordHasher(),
      new StubTokenService()
    );

    const result = await useCase.execute({ email: 'a@test.com', password: '12345678' });

    expect(result.user.email).toBe('a@test.com');
    expect(result.user.role).toBe('USER');
    expect(result.accessToken).toContain(result.user.id);
  });

  it('throws conflict when email is already in use', async () => {
    const repository = new InMemoryUserRepository();
    const register = new RegisterUseCase(
      repository,
      new StubPasswordHasher(),
      new StubTokenService()
    );
    await register.execute({ email: 'dup@test.com', password: '12345678' });

    await expect(
      register.execute({ email: 'dup@test.com', password: '12345678' })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it('logs in existing user', async () => {
    const repository = new InMemoryUserRepository();
    const register = new RegisterUseCase(
      repository,
      new StubPasswordHasher(),
      new StubTokenService()
    );
    await register.execute({ email: 'u@test.com', password: '12345678' });

    const login = new LoginUseCase(repository, new StubPasswordHasher(), new StubTokenService());
    const result = await login.execute({ email: 'u@test.com', password: '12345678' });

    expect(result.user.email).toBe('u@test.com');
  });

  it('throws unauthorized for wrong password', async () => {
    const repository = new InMemoryUserRepository();
    const register = new RegisterUseCase(
      repository,
      new StubPasswordHasher(),
      new StubTokenService()
    );
    await register.execute({ email: 'u@test.com', password: '12345678' });

    const login = new LoginUseCase(repository, new StubPasswordHasher(), new StubTokenService());
    await expect(
      login.execute({ email: 'u@test.com', password: 'wrong-pass' })
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('returns current user profile', async () => {
    const repository = new InMemoryUserRepository();
    const register = new RegisterUseCase(
      repository,
      new StubPasswordHasher(),
      new StubTokenService()
    );
    const registered = await register.execute({ email: 'me@test.com', password: '12345678' });

    const me = new GetMeUseCase(repository);
    const profile = await me.execute(registered.user.id);

    expect(profile.email).toBe('me@test.com');
    expect(profile.role).toBe('USER');
  });
});
