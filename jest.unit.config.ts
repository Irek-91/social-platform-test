import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  transform: {
    '^.+\\.ts$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.test.json' }]
  },
  roots: ['<rootDir>/tests/unit'],
  clearMocks: true,
  collectCoverageFrom: ['src/**/*.ts', '!src/main.ts']
};

export default config;
