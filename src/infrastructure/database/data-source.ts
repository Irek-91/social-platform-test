import { DataSource } from 'typeorm';
import type { DatabaseConfig } from '../../config/database.config';
import { PostOrmEntity } from './entities/post.orm-entity';
import { UserOrmEntity } from './entities/user.orm-entity';
import { InitSocialPlatform1710000000000 } from './migrations/1710000000000-init-social-platform';
import { AddUserRole1710000002000 } from './migrations/1710000002000-add-user-role';

export const createDataSource = (
  dbConfig: DatabaseConfig,
  options?: { synchronize?: boolean; dropSchema?: boolean }
): DataSource =>
  new DataSource({
    type: 'mariadb',
    connectorPackage: 'mysql2',
    host: dbConfig.host,
    port: dbConfig.port,
    username: dbConfig.username,
    password: dbConfig.password,
    database: dbConfig.database,
    timezone: 'Z',
    entities: [UserOrmEntity, PostOrmEntity],
    migrations: [InitSocialPlatform1710000000000, AddUserRole1710000002000],
    migrationsTableName: 'typeorm_migrations',
    synchronize: options?.synchronize ?? false,
    dropSchema: options?.dropSchema ?? false,
    logging: false
  });
