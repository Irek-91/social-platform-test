import type { UserRepositoryPort } from '../../ports/user-repository.port';
import { NotFoundError } from '../../../shared/errors/app-error';
import type { UserRole } from '../../../domain/user/user-role';

export interface MeResult {
  id: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export class GetMeUseCase {
  public constructor(private readonly userRepository: UserRepositoryPort) {}

  public async execute(userId: string): Promise<MeResult> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }
}
