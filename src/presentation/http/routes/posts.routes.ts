import { Router } from 'express';
import type { TokenServicePort } from '../../../application/ports/token-service.port';
import type { PostsController } from '../controllers/posts.controller';
import { createPostBodySchema, listPostsQuerySchema, updatePostBodySchema } from '../dto/posts.dto';
import { createAuthMiddleware, requireRoles } from '../middlewares/auth.middleware';
import { asyncHandler } from '../middlewares/async-handler.middleware';
import { validateBody, validateQuery } from '../middlewares/validate.middleware';
import { USER_ROLE } from '../../../domain/user/user-role';

export const createPostsRoutes = (
  controller: PostsController,
  tokenService: TokenServicePort
): Router => {
  const router = Router();
  const auth = createAuthMiddleware(tokenService);
  const authorRole = requireRoles(USER_ROLE.USER, USER_ROLE.ADMIN);

  router.get('/:postId', asyncHandler(controller.getById));
  router.get('/', validateQuery(listPostsQuerySchema), asyncHandler(controller.list));
  router.post(
    '/',
    auth,
    authorRole,
    validateBody(createPostBodySchema),
    asyncHandler(controller.create)
  );
  router.patch(
    '/:postId',
    auth,
    authorRole,
    validateBody(updatePostBodySchema),
    asyncHandler(controller.update)
  );
  router.delete('/:postId', auth, authorRole, asyncHandler(controller.delete));

  return router;
};
