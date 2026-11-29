module.exports = {
  testEnvironment: "node",
  testMatch: ["**/tests/**/*.test.js"],
  setupFiles: ["<rootDir>/tests/load-test-env.js"],
  clearMocks: true,
  testTimeout: 20000,
  maxWorkers: 1,
};
