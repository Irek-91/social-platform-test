import type { DataSource } from 'typeorm';
import type { Config } from './config';
import { GetMeUseCase } from './application/use-cases/auth/get-me.use-case';
import { LoginUseCase } from './application/use-cases/auth/login.use-case';
import { RegisterUseCase } from './application/use-cases/auth/register.use-case';
import { CreatePostUseCase } from './application/use-cases/posts/create-post.use-case';
import { DeletePostUseCase } from './application/use-cases/posts/delete-post.use-case';
import { GetPostByIdUseCase } from './application/use-cases/posts/get-post-by-id.use-case';
import { ListPostsUseCase } from './application/use-cases/posts/list-posts.use-case';
import { UpdatePostUseCase } from './application/use-cases/posts/update-post.use-case';
import { JwtTokenService } from './infrastructure/auth/jwt-token-service';
import { PostOrmEntity } from './infrastructure/database/entities/post.orm-entity';
import { UserOrmEntity } from './infrastructure/database/entities/user.orm-entity';
import { TypeOrmPostRepository } from './infrastructure/database/repositories/typeorm-post.repository';
import { TypeOrmUserRepository } from './infrastructure/database/repositories/typeorm-user.repository';
import { createLogger } from './infrastructure/logging/logger';
import { MetricsService } from './infrastructure/metrics/metrics';
import { AuthController } from './presentation/http/controllers/auth.controller';
import { PostsController } from './presentation/http/controllers/posts.controller';
import { SystemController } from './presentation/http/controllers/system.controller';
import { BcryptPasswordHasher } from './infrastructure/auth/bcrypt-password-hasher';

export interface Container {
  logger: ReturnType<typeof createLogger>;
  metricsService: MetricsService;
  tokenService: JwtTokenService;
  authController: AuthController;
  postsController: PostsController;
  systemController: SystemController;
}

export const createContainer = (config: Config, dataSource: DataSource): Container => {
  const logger = createLogger(config.logger);
  const metricsService = new MetricsService();
  const tokenService = new JwtTokenService(config.auth);
  const passwordHasher = new BcryptPasswordHasher();

  const userRepository = new TypeOrmUserRepository(dataSource.getRepository(UserOrmEntity));
  const postRepository = new TypeOrmPostRepository(dataSource.getRepository(PostOrmEntity));

  const registerUseCase = new RegisterUseCase(userRepository, passwordHasher, tokenService);
  const loginUseCase = new LoginUseCase(userRepository, passwordHasher, tokenService);
  const getMeUseCase = new GetMeUseCase(userRepository);
  const createPostUseCase = new CreatePostUseCase(postRepository);
  const updatePostUseCase = new UpdatePostUseCase(postRepository);
  const deletePostUseCase = new DeletePostUseCase(postRepository);
  const getPostByIdUseCase = new GetPostByIdUseCase(postRepository);
  const listPostsUseCase = new ListPostsUseCase(postRepository);

  return {
    logger,
    metricsService,
    tokenService,
    authController: new AuthController(registerUseCase, loginUseCase, getMeUseCase),
    postsController: new PostsController(
      createPostUseCase,
      updatePostUseCase,
      deletePostUseCase,
      getPostByIdUseCase,
      listPostsUseCase
    ),
    systemController: new SystemController(dataSource, metricsService)
  };
};
