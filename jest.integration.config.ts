import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  transform: {
    '^.+\\.ts$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.test.json' }]
  },
  roots: ['<rootDir>/tests/integration'],
  clearMocks: true,
  testTimeout: 120000
};

export default config;
