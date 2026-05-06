module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/*.test.ts'],
  moduleNameMapper: {
    '^@repo/database$': '<rootDir>/../../packages/database/src/index.ts',
    '^@repo/database/src/seed$': '<rootDir>/../../packages/database/src/seed.ts',
    '^@repo/pricing$': '<rootDir>/../../packages/pricing/src/index.ts',
  },
  testTimeout: 30000,
};
