// Finds the Android SDK and a JDK, so the npm scripts work without ANDROID_HOME or JAVA_HOME.
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

function sdkRoot() {
  const fallback = {
    win32: path.join(process.env.LOCALAPPDATA || '', 'Android', 'Sdk'),
    darwin: path.join(os.homedir(), 'Library', 'Android', 'sdk'),
    linux: path.join(os.homedir(), 'Android', 'Sdk'),
  }[process.platform];
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || fallback;
  if (!sdk || !fs.existsSync(sdk)) {
    throw new Error('Android SDK not found. Set ANDROID_HOME.');
  }
  return sdk;
}

function javaHome() {
  if (process.env.JAVA_HOME && fs.existsSync(process.env.JAVA_HOME)) {
    return process.env.JAVA_HOME;
  }
  const probe = spawnSync('java', ['-XshowSettings:properties', '-version'], { encoding: 'utf8' });
  const home = /java\.home = (.+)/.exec(probe.stderr || '')?.[1].trim();
  if (!home) {
    throw new Error('No JDK found. Install JDK 17 or set JAVA_HOME.');
  }
  return home;
}

function androidEnv() {
  const sdk = sdkRoot();
  const java = javaHome();
  const extra = [
    path.join(__dirname, '..', 'node_modules', '.bin'),
    path.join(sdk, 'platform-tools'),
    path.join(sdk, 'emulator'),
    path.join(java, 'bin'),
  ];
  // Windows calls it `Path`. Reuse the existing key.
  const pathKey = Object.keys(process.env).find(key => key.toLowerCase() === 'path') || 'PATH';
  return {
    ...process.env,
    ANDROID_HOME: sdk,
    JAVA_HOME: java,
    [pathKey]: [...extra, process.env[pathKey]].join(path.delimiter),
  };
}

module.exports = { androidEnv };
