import type { PaginatedPosts, PostRepositoryPort } from '../../ports/post-repository.port';
import { ValidationError } from '../../../shared/errors/app-error';

export interface ListPostsQuery {
  limit?: number;
  cursor?: string;
  sortOrder?: 'asc' | 'desc';
  authorId?: string;
  search?: string;
}

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
const DEFAULT_SORT_ORDER = 'desc' as const;

export class ListPostsUseCase {
  public constructor(private readonly postRepository: PostRepositoryPort) {}

  public async execute(query: ListPostsQuery): Promise<PaginatedPosts> {
    const limit = query.limit ?? DEFAULT_LIMIT;
    if (limit < 1 || limit > MAX_LIMIT) {
      throw new ValidationError(`limit should be in range [1..${MAX_LIMIT}]`);
    }

    const search = query.search?.trim();

    return this.postRepository.listPaginated({
      limit,
      cursor: query.cursor,
      sortOrder: query.sortOrder ?? DEFAULT_SORT_ORDER,
      authorId: query.authorId,
      search: search && search.length > 0 ? search : undefined
    });
  }
}
