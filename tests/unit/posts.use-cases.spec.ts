import { CreatePostUseCase } from '../../src/application/use-cases/posts/create-post.use-case';
import { DeletePostUseCase } from '../../src/application/use-cases/posts/delete-post.use-case';
import { GetPostByIdUseCase } from '../../src/application/use-cases/posts/get-post-by-id.use-case';
import { ListPostsUseCase } from '../../src/application/use-cases/posts/list-posts.use-case';
import { UpdatePostUseCase } from '../../src/application/use-cases/posts/update-post.use-case';
import type {
  CreatePostPayload,
  ListPostsQuery,
  PaginatedPosts,
  PostRepositoryPort,
  UpdatePostPayload
} from '../../src/application/ports/post-repository.port';
import type { Post, PostWithAuthorPreview } from '../../src/domain/post/post';
import { ForbiddenError, ValidationError } from '../../src/shared/errors/app-error';

class InMemoryPostRepository implements PostRepositoryPort {
  public posts = new Map<string, Post>();

  public async create(payload: CreatePostPayload): Promise<Post> {
    const post: Post = {
      id: String(this.posts.size + 1),
      authorId: payload.authorId,
      title: payload.title,
      content: payload.content,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.posts.set(post.id, post);
    return post;
  }

  public async findById(id: string): Promise<Post | null> {
    return this.posts.get(id) ?? null;
  }

  public async findPreviewById(id: string): Promise<PostWithAuthorPreview | null> {
    const post = this.posts.get(id);
    if (!post) {
      return null;
    }
    return {
      id: post.id,
      title: post.title,
      content: post.content,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
      author: { id: post.authorId, email: `${post.authorId}@test.com` }
    };
  }

  public async update(payload: UpdatePostPayload): Promise<Post> {
    const current = this.posts.get(payload.id);
    if (!current) {
      throw new Error('Not found');
    }
    const updated: Post = {
      ...current,
      title: payload.title ?? current.title,
      content: payload.content ?? current.content,
      updatedAt: new Date()
    };
    this.posts.set(updated.id, updated);
    return updated;
  }

  public async delete(id: string): Promise<void> {
    this.posts.delete(id);
  }

  public async listPaginated(query: ListPostsQuery): Promise<PaginatedPosts> {
    const items = [...this.posts.values()].slice(0, query.limit).map((post) => ({
      id: post.id,
      title: post.title,
      content: post.content,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
      author: { id: post.authorId, email: `${post.authorId}@test.com` }
    }));
    return { items, nextCursor: null };
  }
}

describe('Post use cases', () => {
  it('creates and lists posts', async () => {
    const repository = new InMemoryPostRepository();
    const createUseCase = new CreatePostUseCase(repository);
    const listUseCase = new ListPostsUseCase(repository);

    await createUseCase.execute({ authorId: '1', title: 't', content: 'c' });
    const result = await listUseCase.execute({ limit: 10, sortOrder: 'desc' });

    expect(result.items).toHaveLength(1);
  });

  it('gets post by id', async () => {
    const repository = new InMemoryPostRepository();
    const createUseCase = new CreatePostUseCase(repository);
    const getByIdUseCase = new GetPostByIdUseCase(repository);

    const created = await createUseCase.execute({
      authorId: '1',
      title: 'title',
      content: 'content'
    });
    const found = await getByIdUseCase.execute(created.id);

    expect(found.id).toBe(created.id);
    expect(found.author.id).toBe('1');
  });

  it('updates own post', async () => {
    const repository = new InMemoryPostRepository();
    const createUseCase = new CreatePostUseCase(repository);
    const updateUseCase = new UpdatePostUseCase(repository);

    const post = await createUseCase.execute({ authorId: '1', title: 'old', content: 'old' });
    const updated = await updateUseCase.execute({
      postId: post.id,
      actorUserId: '1',
      actorUserRole: 'USER',
      title: 'new'
    });

    expect(updated.title).toBe('new');
  });

  it('forbids updating another user post', async () => {
    const repository = new InMemoryPostRepository();
    const createUseCase = new CreatePostUseCase(repository);
    const updateUseCase = new UpdatePostUseCase(repository);

    const post = await createUseCase.execute({ authorId: '1', title: 'old', content: 'old' });
    await expect(
      updateUseCase.execute({
        postId: post.id,
        actorUserId: '2',
        actorUserRole: 'USER',
        title: 'new'
      })
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('rejects update when fields become empty after trim', async () => {
    const repository = new InMemoryPostRepository();
    const createUseCase = new CreatePostUseCase(repository);
    const updateUseCase = new UpdatePostUseCase(repository);

    const post = await createUseCase.execute({ authorId: '1', title: 'old', content: 'old' });

    await expect(
      updateUseCase.execute({
        postId: post.id,
        actorUserId: '1',
        actorUserRole: 'USER',
        title: '   '
      })
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('deletes own post', async () => {
    const repository = new InMemoryPostRepository();
    const createUseCase = new CreatePostUseCase(repository);
    const deleteUseCase = new DeletePostUseCase(repository);

    const post = await createUseCase.execute({ authorId: '1', title: 'a', content: 'b' });
    await deleteUseCase.execute({ postId: post.id, actorUserId: '1', actorUserRole: 'USER' });

    await expect(repository.findById(post.id)).resolves.toBeNull();
  });
});
