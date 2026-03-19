import { Router } from 'express';
import type { TokenServicePort } from '../../../application/ports/token-service.port';
import type { AuthController } from '../controllers/auth.controller';
import { loginBodySchema, registerBodySchema } from '../dto/auth.dto';
import { asyncHandler } from '../middlewares/async-handler.middleware';
import { createAuthMiddleware, requireRoles } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { USER_ROLE } from '../../../domain/user/user-role';

export const createAuthRoutes = (
  controller: AuthController,
  tokenService: TokenServicePort
): Router => {
  const router = Router();
  const auth = createAuthMiddleware(tokenService);
  const authenticatedRole = requireRoles(USER_ROLE.USER, USER_ROLE.ADMIN);

  router.post('/register', validateBody(registerBodySchema), asyncHandler(controller.register));
  router.post('/login', validateBody(loginBodySchema), asyncHandler(controller.login));
  router.get('/me', auth, authenticatedRole, asyncHandler(controller.me));

  return router;
};
