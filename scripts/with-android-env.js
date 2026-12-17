#!/usr/bin/env node
// Usage: node scripts/with-android-env.js <command> [args...]
const { spawnSync } = require('child_process');
const { androidEnv } = require('./android-env');

const command = process.argv
  .slice(2)
  .map(arg => (/[\s"|&<>^]/.test(arg) ? `"${arg.replace(/"/g, '\\"')}"` : arg))
  .join(' ');

const result = spawnSync(command, { stdio: 'inherit', shell: true, env: androidEnv() });
process.exit(result.status ?? 1);
