import type { PasswordHasherPort } from '../../ports/password-hasher.port';
import type { TokenServicePort } from '../../ports/token-service.port';
import type { UserRepositoryPort } from '../../ports/user-repository.port';
import { UnauthorizedError } from '../../../shared/errors/app-error';
import type { AuthResult } from './register.use-case';

export interface LoginCommand {
  email: string;
  password: string;
}

export class LoginUseCase {
  public constructor(
    private readonly userRepository: UserRepositoryPort,
    private readonly passwordHasher: PasswordHasherPort,
    private readonly tokenService: TokenServicePort
  ) {}

  public async execute(command: LoginCommand): Promise<AuthResult> {
    const user = await this.userRepository.findByEmail(command.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isValidPassword = await this.passwordHasher.compare(command.password, user.passwordHash);
    if (!isValidPassword) {
      throw new UnauthorizedError('Invalid email or password');
    }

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
