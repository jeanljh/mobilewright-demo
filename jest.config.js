// Unit tests cover the business rules and the mock server. The app is tested on a device.
module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/shared', '<rootDir>/mock-server'],
  testMatch: ['**/*.test.ts'],
  // Fastify's test client needs `cookie`, which is an ES module.
  transformIgnorePatterns: ['/node_modules/(?!cookie/)'],
};
