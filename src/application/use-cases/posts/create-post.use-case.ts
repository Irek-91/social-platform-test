import type { Post } from '../../../domain/post/post';
import type { PostRepositoryPort } from '../../ports/post-repository.port';
export interface CreatePostCommand {
  authorId: string;
  title: string;
  content: string;
}

export class CreatePostUseCase {
  public constructor(private readonly postRepository: PostRepositoryPort) {}

  public async execute(command: CreatePostCommand): Promise<Post> {
    return this.postRepository.create({
      authorId: command.authorId,
      title: command.title.trim(),
      content: command.content.trim()
    });
  }
}
