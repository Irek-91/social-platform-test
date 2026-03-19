import type { Post } from '../../../domain/post/post';
import type { PostRepositoryPort } from '../../ports/post-repository.port';
import { USER_ROLE, type UserRole } from '../../../domain/user/user-role';
import { ForbiddenError, NotFoundError } from '../../../shared/errors/app-error';

export interface UpdatePostCommand {
  postId: string;
  actorUserId: string;
  actorUserRole: UserRole;
  title?: string;
  content?: string;
}

export class UpdatePostUseCase {
  public constructor(private readonly postRepository: PostRepositoryPort) {}

  public async execute(command: UpdatePostCommand): Promise<Post> {
    const normalizedTitle = command.title?.trim();
    const normalizedContent = command.content?.trim();

    const post = await this.postRepository.findById(command.postId);
    if (!post) {
      throw new NotFoundError('Post not found');
    }

    if (command.actorUserRole !== USER_ROLE.ADMIN && post.authorId !== command.actorUserId) {
      throw new ForbiddenError('You can update only your own posts');
    }

    return this.postRepository.update({
      id: command.postId,
      title: normalizedTitle,
      content: normalizedContent
    });
  }
}
