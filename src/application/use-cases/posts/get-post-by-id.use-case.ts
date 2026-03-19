import type { PostWithAuthorPreview } from '../../../domain/post/post';
import type { PostRepositoryPort } from '../../ports/post-repository.port';
import { NotFoundError } from '../../../shared/errors/app-error';

export class GetPostByIdUseCase {
  public constructor(private readonly postRepository: PostRepositoryPort) {}

  public async execute(postId: string): Promise<PostWithAuthorPreview> {
    const post = await this.postRepository.findPreviewById(postId);
    if (!post) {
      throw new NotFoundError('Post not found');
    }

    return post;
  }
}
