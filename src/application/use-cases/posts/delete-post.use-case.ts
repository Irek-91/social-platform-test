import type { PostRepositoryPort } from '../../ports/post-repository.port';
import { USER_ROLE, type UserRole } from '../../../domain/user/user-role';
import { ForbiddenError, NotFoundError } from '../../../shared/errors/app-error';

export interface DeletePostCommand {
  postId: string;
  actorUserId: string;
  actorUserRole: UserRole;
}

export class DeletePostUseCase {
  public constructor(private readonly postRepository: PostRepositoryPort) {}

  public async execute(command: DeletePostCommand): Promise<void> {
    const post = await this.postRepository.findById(command.postId);
    if (!post) {
      throw new NotFoundError('Post not found');
    }

    if (command.actorUserRole !== USER_ROLE.ADMIN && post.authorId !== command.actorUserId) {
      throw new ForbiddenError('You can delete only your own posts');
    }

    await this.postRepository.delete(command.postId);
  }
}
