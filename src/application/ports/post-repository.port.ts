import type { Post, PostWithAuthorPreview } from '../../domain/post/post';

export interface CreatePostPayload {
  authorId: string;
  title: string;
  content: string;
}

export interface UpdatePostPayload {
  id: string;
  title?: string;
  content?: string;
}

export interface ListPostsQuery {
  limit: number;
  cursor?: string;
  sortOrder: 'asc' | 'desc';
  authorId?: string;
  search?: string;
}

export interface PaginatedPosts {
  items: PostWithAuthorPreview[];
  nextCursor: string | null;
}

export interface PostRepositoryPort {
  create(payload: CreatePostPayload): Promise<Post>;
  findById(id: string): Promise<Post | null>;
  findPreviewById(id: string): Promise<PostWithAuthorPreview | null>;
  update(payload: UpdatePostPayload): Promise<Post>;
  delete(id: string): Promise<void>;
  listPaginated(query: ListPostsQuery): Promise<PaginatedPosts>;
}
