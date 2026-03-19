import type {
  CreatePostPayload,
  ListPostsQuery,
  PaginatedPosts,
  PostRepositoryPort,
  UpdatePostPayload
} from '../../../application/ports/post-repository.port';
import type { Post, PostWithAuthorPreview } from '../../../domain/post/post';
import type { Repository } from 'typeorm';
import type { PostOrmEntity } from '../entities/post.orm-entity';
import { decodePostCursor, encodePostCursor } from './post-cursor.codec';
import { ValidationError } from '../../../shared/errors/app-error';

const mapPost = (entity: PostOrmEntity): Post => ({
  id: entity.id,
  authorId: entity.authorId,
  title: entity.title,
  content: entity.content,
  createdAt: entity.createdAt,
  updatedAt: entity.updatedAt
});

const dbDateTimeRegex = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?$/;

const parseDbDateUtc = (value: Date | string): Date => {
  if (value instanceof Date) {
    return value;
  }

  const matched = dbDateTimeRegex.exec(value);
  if (matched) {
    const [, year, month, day, hours, minutes, seconds, fractional = ''] = matched;
    const milliseconds = Number(fractional.padEnd(3, '0').slice(0, 3));
    return new Date(
      Date.UTC(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hours),
        Number(minutes),
        Number(seconds),
        milliseconds
      )
    );
  }

  return new Date(value);
};

export class TypeOrmPostRepository implements PostRepositoryPort {
  public constructor(private readonly repository: Repository<PostOrmEntity>) {}

  public async create(payload: CreatePostPayload): Promise<Post> {
    const entity = this.repository.create(payload);
    const created = await this.repository.save(entity);
    return mapPost(created);
  }

  public async findById(id: string): Promise<Post | null> {
    const post = await this.repository.findOne({
      where: { id },
      select: {
        id: true,
        authorId: true,
        title: true,
        content: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return post ? mapPost(post) : null;
  }

  public async findPreviewById(id: string): Promise<PostWithAuthorPreview | null> {
    const row = await this.repository
      .createQueryBuilder('post')
      .innerJoin('post.author', 'author')
      .select([
        'post.id AS post_id',
        'post.title AS post_title',
        'post.content AS post_content',
        'post.created_at AS post_created_at',
        'post.updated_at AS post_updated_at',
        'author.id AS author_id',
        'author.email AS author_email'
      ])
      .where('post.id = :id', { id })
      .getRawOne<{
        post_id: string;
        post_title: string;
        post_content: string;
        post_created_at: Date | string;
        post_updated_at: Date | string;
        author_id: string;
        author_email: string;
      }>();

    if (!row) {
      return null;
    }

    return {
      id: row.post_id,
      title: row.post_title,
      content: row.post_content,
      createdAt: parseDbDateUtc(row.post_created_at),
      updatedAt: parseDbDateUtc(row.post_updated_at),
      author: {
        id: row.author_id,
        email: row.author_email
      }
    };
  }

  public async update(payload: UpdatePostPayload): Promise<Post> {
    await this.repository.update(
      { id: payload.id },
      {
        ...(payload.title !== undefined ? { title: payload.title } : {}),
        ...(payload.content !== undefined ? { content: payload.content } : {})
      }
    );

    const updated = await this.repository.findOneOrFail({
      where: { id: payload.id },
      select: {
        id: true,
        authorId: true,
        title: true,
        content: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return mapPost(updated);
  }

  public async delete(id: string): Promise<void> {
    await this.repository.delete({ id });
  }

  public async listPaginated(query: ListPostsQuery): Promise<PaginatedPosts> {
    const sortDirection = query.sortOrder.toUpperCase() as 'ASC' | 'DESC';

    const qb = this.repository
      .createQueryBuilder('post')
      .innerJoin('post.author', 'author')
      .select([
        'post.id AS post_id',
        'post.title AS post_title',
        'post.content AS post_content',
        'post.created_at AS post_created_at',
        "DATE_FORMAT(post.created_at, '%Y-%m-%d %H:%i:%s.%f') AS post_created_at_cursor",
        'post.updated_at AS post_updated_at',
        'author.id AS author_id',
        'author.email AS author_email'
      ])
      .orderBy('post.created_at', sortDirection)
      .addOrderBy('post.id', sortDirection)
      .limit(query.limit + 1);

    if (query.authorId) {
      qb.andWhere('post.author_id = :authorId', { authorId: query.authorId });
    }

    if (query.search) {
      qb.andWhere('(post.title LIKE :search OR post.content LIKE :search)', {
        search: `%${query.search}%`
      });
    }

    if (query.cursor) {
      const cursor = decodePostCursor(query.cursor);
      if (cursor.sortOrder !== query.sortOrder) {
        throw new ValidationError('Cursor does not match sort parameters');
      }

      const valueOperator = query.sortOrder === 'desc' ? '<' : '>';
      const idOperator = query.sortOrder === 'desc' ? '<' : '>';

      qb.andWhere(
        `(post.created_at ${valueOperator} :cursorSortValue OR (post.created_at = :cursorSortValue AND post.id ${idOperator} :cursorId))`,
        {
          cursorSortValue: cursor.sortValue,
          cursorId: cursor.id
        }
      );
    }

    const rows = await qb.getRawMany<{
      post_id: string;
      post_title: string;
      post_content: string;
      post_created_at: Date | string;
      post_created_at_cursor: string;
      post_updated_at: Date | string;
      author_id: string;
      author_email: string;
    }>();

    const hasNext = rows.length > query.limit;
    const selectedRows = hasNext ? rows.slice(0, query.limit) : rows;

    const items = selectedRows.map((row) => ({
      id: row.post_id,
      title: row.post_title,
      content: row.post_content,
      createdAt: parseDbDateUtc(row.post_created_at),
      updatedAt: parseDbDateUtc(row.post_updated_at),
      author: {
        id: row.author_id,
        email: row.author_email
      }
    }));

    const last = selectedRows[selectedRows.length - 1];
    const nextCursor =
      hasNext && last
        ? encodePostCursor({
            sortOrder: query.sortOrder,
            sortValue: last.post_created_at_cursor,
            id: last.post_id
          })
        : null;

    return { items, nextCursor };
  }
}
