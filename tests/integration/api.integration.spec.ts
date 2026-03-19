import 'reflect-metadata';
import request from 'supertest';
import type { StartedTestContainer } from 'testcontainers';
import { GenericContainer, Wait } from 'testcontainers';
import type { DataSource } from 'typeorm';
import type { Config } from '../../src/config';
import { createApp } from '../../src/app';
import { createDataSource } from '../../src/infrastructure/database/data-source';

const sleep = async (ms: number): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, ms));
};

const initializeDataSourceWithRetry = async (
  config: Config,
  attempts = 15
): Promise<DataSource> => {
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const candidate = createDataSource(config.db, { synchronize: true, dropSchema: true });
    try {
      await candidate.initialize();
      await candidate.query('SELECT 1');
      return candidate;
    } catch (error) {
      lastError = error;
      if (candidate.isInitialized) {
        await candidate.destroy();
      }
      await sleep(1000 * attempt);
    }
  }

  throw lastError;
};

describe('API integration tests', () => {
  let container: StartedTestContainer;
  let dataSource: DataSource;
  let app: ReturnType<typeof createApp>;
  let userCounter = 0;

  const nextEmail = (): string => {
    userCounter += 1;
    return `flow_${Date.now()}_${userCounter}@test.com`;
  };

  const registerAndLogin = async (): Promise<{ email: string; token: string }> => {
    const email = nextEmail();
    const password = '12345678';

    const registerRes = await request(app).post('/auth/register').send({ email, password });
    expect(registerRes.status).toBe(201);

    const loginRes = await request(app).post('/auth/login').send({ email, password });
    expect(loginRes.status).toBe(200);

    return {
      email,
      token: loginRes.body.data.accessToken as string
    };
  };

  beforeAll(async () => {
    container = await new GenericContainer('mariadb:11.4')
      .withEnvironment({
        MARIADB_ROOT_PASSWORD: 'root',
        MARIADB_DATABASE: 'social_platform_test',
        MARIADB_USER: 'social',
        MARIADB_PASSWORD: 'social'
      })
      .withExposedPorts(3306)
      .withWaitStrategy(Wait.forLogMessage('ready for connections'))
      .withStartupTimeout(120000)
      .start();

    const config: Config = {
      app: { nodeEnv: 'test', port: 0 },
      db: {
        host: container.getHost(),
        port: container.getMappedPort(3306),
        username: 'social',
        password: 'social',
        database: 'social_platform_test'
      },
      auth: {
        accessSecret: 'test-secret-test-secret',
        accessTtl: '15m'
      },
      logger: {
        level: 'error'
      }
    };

    dataSource = await initializeDataSourceWithRetry(config);

    app = createApp(config, dataSource);
  });

  afterAll(async () => {
    if (dataSource?.isInitialized) {
      await dataSource.destroy();
    }
    if (container) {
      await container.stop();
    }
  });

  it('covers full posts flow and system endpoints', async () => {
    const { token } = await registerAndLogin();

    const createRes = await request(app)
      .post('/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'First', content: 'Post' });
    expect(createRes.status).toBe(201);
    const postId = createRes.body.data.id as string;

    const getRes = await request(app).get(`/posts/${postId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.id).toBe(postId);

    const listRes = await request(app).get('/posts').query({ limit: 10 });
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.items.length).toBeGreaterThanOrEqual(1);

    const updateRes = await request(app)
      .patch(`/posts/${postId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated' });
    expect(updateRes.status).toBe(200);

    const deleteRes = await request(app)
      .delete(`/posts/${postId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleteRes.status).toBe(204);

    const healthRes = await request(app).get('/health');
    expect(healthRes.status).toBe(200);

    const metricsRes = await request(app).get('/metrics');
    expect(metricsRes.status).toBe(200);
    expect(metricsRes.text).toContain('http_request_duration_seconds');
  });

  it('returns validation error for invalid registration payload', async () => {
    const response = await request(app).post('/auth/register').send({
      email: 'invalid-email',
      password: 'short'
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns conflict for duplicate registration', async () => {
    const email = nextEmail();
    const payload = { email, password: '12345678' };
    const first = await request(app).post('/auth/register').send(payload);
    expect(first.status).toBe(201);

    const second = await request(app).post('/auth/register').send(payload);
    expect(second.status).toBe(409);
    expect(second.body.error.code).toBe('CONFLICT');
  });

  it('returns unauthorized for invalid credentials', async () => {
    const email = nextEmail();
    await request(app).post('/auth/register').send({ email, password: '12345678' });

    const login = await request(app).post('/auth/login').send({ email, password: 'wrong-pass' });
    expect(login.status).toBe(401);
    expect(login.body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns unauthorized for creating post without token', async () => {
    const response = await request(app)
      .post('/posts')
      .send({ title: 'No auth', content: 'Forbidden action' });
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns unauthorized for auth me without token', async () => {
    const response = await request(app).get('/auth/me');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns current user profile from auth me', async () => {
    const user = await registerAndLogin();
    const response = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${user.token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.email).toBe(user.email);
    expect(response.body.data.role).toBe('USER');
    expect(response.body.data.id).toBeTruthy();
  });

  it('returns forbidden for updating another user post', async () => {
    const firstUser = await registerAndLogin();
    const secondUser = await registerAndLogin();

    const created = await request(app)
      .post('/posts')
      .set('Authorization', `Bearer ${firstUser.token}`)
      .send({ title: 'Owned', content: 'By first user' });
    expect(created.status).toBe(201);
    const postId = created.body.data.id as string;

    const update = await request(app)
      .patch(`/posts/${postId}`)
      .set('Authorization', `Bearer ${secondUser.token}`)
      .send({ title: 'Try overwrite' });

    expect(update.status).toBe(403);
    expect(update.body.error.code).toBe('FORBIDDEN');
  });

  it('returns not found for unknown post id', async () => {
    const { token } = await registerAndLogin();
    const missingId = '00000000-0000-4000-9000-000000099999';

    const getMissing = await request(app).get(`/posts/${missingId}`);
    expect(getMissing.status).toBe(404);
    expect(getMissing.body.error.code).toBe('NOT_FOUND');

    const update = await request(app)
      .patch(`/posts/${missingId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Not found' });

    expect(update.status).toBe(404);
    expect(update.body.error.code).toBe('NOT_FOUND');
  });

  it('returns validation error for invalid cursor', async () => {
    const response = await request(app).get('/posts').query({ cursor: 'invalid-cursor-token' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns validation error for unsupported sortBy parameter', async () => {
    const response = await request(app).get('/posts').query({ sortBy: 'updatedAt' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});
