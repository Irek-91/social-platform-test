import 'reflect-metadata';
import { loadConfig } from '../../config';
import { createDataSource } from './data-source';

const USERS_TOTAL = 12000;
const POSTS_TOTAL = 18000;
const BATCH_SIZE = 1000;
const DEFAULT_PASSWORD_HASH = '$2a$10$8m8q4fMUPx2EJ9M6TQdXfu.j1aW9E9Qn7Gv5K9xFfJx7B0l6nN6wS';

const buildUserId = (index: number): string => {
  const suffix = index.toString(16).padStart(12, '0');
  return `00000000-0000-4000-8000-${suffix}`;
};

const buildPostId = (index: number): string => {
  const suffix = index.toString(16).padStart(12, '0');
  return `00000000-0000-4000-9000-${suffix}`;
};

const seedLargeDataset = async (): Promise<void> => {
  const config = loadConfig();
  const dataSource = createDataSource(config.db);
  await dataSource.initialize();

  const queryRunner = dataSource.createQueryRunner();
  await queryRunner.connect();

  try {
    for (let offset = 1; offset <= USERS_TOTAL; offset += BATCH_SIZE) {
      const end = Math.min(offset + BATCH_SIZE - 1, USERS_TOTAL);
      const values: string[] = [];

      for (let index = offset; index <= end; index += 1) {
        const id = buildUserId(index);
        const email = `seed_user_${index}@example.com`;
        values.push(`('${id}', '${email}', '${DEFAULT_PASSWORD_HASH}', NOW(6), NOW(6), 'USER')`);
      }

      await queryRunner.query(`
        INSERT INTO users (id, email, password_hash, created_at, updated_at, role)
        VALUES ${values.join(', ')}
      `);
    }

    for (let offset = 1; offset <= POSTS_TOTAL; offset += BATCH_SIZE) {
      const end = Math.min(offset + BATCH_SIZE - 1, POSTS_TOTAL);
      const values: string[] = [];

      for (let index = offset; index <= end; index += 1) {
        const id = buildPostId(index);
        const authorNumber = ((index - 1) % USERS_TOTAL) + 1;
        const authorId = buildUserId(authorNumber);
        const title = `Seed post ${index}`;
        const content = `Generated seed content for post ${index}`;
        values.push(`('${id}', '${authorId}', '${title}', '${content}', NOW(6), NOW(6))`);
      }

      await queryRunner.query(`
        INSERT INTO posts (id, author_id, title, content, created_at, updated_at)
        VALUES ${values.join(', ')}
      `);
    }
  } finally {
    await queryRunner.release();
    await dataSource.destroy();
  }
};

void seedLargeDataset();
