import type { Request, Response } from 'express';
import type { CreatePostUseCase } from '../../../application/use-cases/posts/create-post.use-case';
import type { DeletePostUseCase } from '../../../application/use-cases/posts/delete-post.use-case';
import type { GetPostByIdUseCase } from '../../../application/use-cases/posts/get-post-by-id.use-case';
import type { ListPostsUseCase } from '../../../application/use-cases/posts/list-posts.use-case';
import type { UpdatePostUseCase } from '../../../application/use-cases/posts/update-post.use-case';
import type { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { UnauthorizedError } from '../../../shared/errors/app-error';

export class PostsController {
  public constructor(
    private readonly createPostUseCase: CreatePostUseCase,
    private readonly updatePostUseCase: UpdatePostUseCase,
    private readonly deletePostUseCase: DeletePostUseCase,
    private readonly getPostByIdUseCase: GetPostByIdUseCase,
    private readonly listPostsUseCase: ListPostsUseCase
  ) {}

  public getById = async (req: Request, res: Response): Promise<void> => {
    const result = await this.getPostByIdUseCase.execute(req.params.postId);
    res.status(200).json({ data: result });
  };

  public list = async (req: Request, res: Response): Promise<void> => {
    const result = await this.listPostsUseCase.execute({
      limit: req.query.limit as number | undefined,
      cursor: req.query.cursor as string | undefined,
      sortOrder: req.query.sortOrder as 'asc' | 'desc' | undefined,
      authorId: req.query.authorId as string | undefined,
      search: req.query.search as string | undefined
    });

    res.status(200).json({ data: result });
  };

  public create = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.auth) {
      throw new UnauthorizedError();
    }

    const result = await this.createPostUseCase.execute({
      authorId: authReq.auth.userId,
      title: (req.body as { title: string }).title,
      content: (req.body as { content: string }).content
    });

    res.status(201).json({ data: result });
  };

  public update = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.auth) {
      throw new UnauthorizedError();
    }

    const result = await this.updatePostUseCase.execute({
      postId: req.params.postId,
      actorUserId: authReq.auth.userId,
      actorUserRole: authReq.auth.role,
      title: (req.body as { title?: string }).title,
      content: (req.body as { content?: string }).content
    });

    res.status(200).json({ data: result });
  };

  public delete = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.auth) {
      throw new UnauthorizedError();
    }

    await this.deletePostUseCase.execute({
      postId: req.params.postId,
      actorUserId: authReq.auth.userId,
      actorUserRole: authReq.auth.role
    });
    res.status(204).send();
  };
}
