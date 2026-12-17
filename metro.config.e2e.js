// Test build only: `*.e2e.ts(x)` files replace their plain versions. That is how the test
// hooks get in.
const base = require('./metro.config');

module.exports = {
  ...base,
  resolver: {
    ...base.resolver,
    sourceExts: ['e2e.ts', 'e2e.tsx', ...base.resolver.sourceExts],
  },
};
