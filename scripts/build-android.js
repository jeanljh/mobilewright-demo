#!/usr/bin/env node
// Builds the test APK for this machine's emulator architecture.
const { spawnSync } = require('child_process');
const path = require('path');
const { androidEnv } = require('./android-env');

const cwd = path.join(__dirname, '..', 'android');
// Full path: Windows doesn't always look in the working directory.
const gradlew = `"${path.join(cwd, process.platform === 'win32' ? 'gradlew.bat' : 'gradlew')}"`;
const abi = process.env.E2E_ABI || (process.arch === 'arm64' ? 'arm64-v8a' : 'x86_64');
const args = ['assembleDebug', '-Pe2e=true', `-PreactNativeArchitectures=${abi}`, ...process.argv.slice(2)];

const result = spawnSync(`${gradlew} ${args.join(' ')}`, {
  cwd,
  stdio: 'inherit',
  shell: true,
  env: androidEnv(),
});
process.exit(result.status ?? 1);
