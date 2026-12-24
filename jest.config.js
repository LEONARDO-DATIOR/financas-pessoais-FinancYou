const nextJest = require('next/jest');

const createJestConfig = nextJest({ dir: './apps/frontend' });

module.exports = createJestConfig({
	testEnvironment: 'node',
	testMatch: ['<rootDir>/test/integration/**/*.test.js'],
	moduleNameMapper: {
		'^@/(.*)$': '<rootDir>/apps/frontend/src/$1'
	}
});
