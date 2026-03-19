import type { PasswordHasherPort } from '../../ports/password-hasher.port';
import type { TokenServicePort } from '../../ports/token-service.port';
import type { UserRepositoryPort } from '../../ports/user-repository.port';
import { ConflictError } from '../../../shared/errors/app-error';
import { USER_ROLE, type UserRole } from '../../../domain/user/user-role';

export interface RegisterCommand {
  email: string;
  password: string;
}

export interface AuthResult {
  accessToken: string;
  user: {
    id: string;
    email: string;
    role: UserRole;
  };
}

export class RegisterUseCase {
  public constructor(
    private readonly userRepository: UserRepositoryPort,
    private readonly passwordHasher: PasswordHasherPort,
    private readonly tokenService: TokenServicePort
  ) {}

  public async execute(command: RegisterCommand): Promise<AuthResult> {
    const existing = await this.userRepository.findByEmail(command.email);
    if (existing) {
      throw new ConflictError('User already exists', { field: 'email' });
    }

    const passwordHash = await this.passwordHasher.hash(command.password);
    const user = await this.userRepository.create({
      email: command.email,
      role: USER_ROLE.USER,
      passwordHash
    });
    const accessToken = this.tokenService.signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    };
  }
}
