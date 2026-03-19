import { Router } from 'express';
import type { SystemController } from '../controllers/system.controller';

export const createSystemRoutes = (controller: SystemController): Router => {
  const router = Router();

  router.get('/health', controller.health);
  router.get('/metrics', controller.metrics);

  return router;
};
