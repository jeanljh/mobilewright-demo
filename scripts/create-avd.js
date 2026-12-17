#!/usr/bin/env node
// Creates an emulator from an installed system image, without avdmanager.
const fs = require('fs');
const os = require('os');
const path = require('path');

const args = process.argv.slice(2);
const name = args.includes('--name') ? args[args.indexOf('--name') + 1] : 'WindCheck_E2E';
// `--api android-37.1` picks an image. Without it the newest is used.
const wantedApi = args.includes('--api') ? args[args.indexOf('--api') + 1] : undefined;
const force = args.includes('--force');

const sdk =
  process.env.ANDROID_HOME ||
  process.env.ANDROID_SDK_ROOT ||
  (process.platform === 'win32'
    ? path.join(process.env.LOCALAPPDATA || '', 'Android', 'Sdk')
    : process.platform === 'darwin'
    ? path.join(os.homedir(), 'Library', 'Android', 'sdk')
    : path.join(os.homedir(), 'Android', 'Sdk'));

const imagesRoot = path.join(sdk, 'system-images');
if (!fs.existsSync(imagesRoot)) {
  console.error(`No system images found under ${imagesRoot}. Install one with Android Studio's SDK Manager.`);
  process.exit(1);
}

const abi = process.arch === 'arm64' ? 'arm64-v8a' : 'x86_64';
const apiNumber = dir => parseFloat(dir.replace(/^android-/, '')) || 0;
const candidates = [];
for (const api of fs.readdirSync(imagesRoot).filter(dir => !wantedApi || dir === wantedApi)) {
  for (const tag of fs.readdirSync(path.join(imagesRoot, api))) {
    if (fs.existsSync(path.join(imagesRoot, api, tag, abi))) {
      candidates.push({ api, tag, score: apiNumber(api) * 10 + (tag.includes('playstore') ? 0 : 1) });
    }
  }
}
if (!candidates.length) {
  console.error(`No ${abi} system image installed. Install one with Android Studio's SDK Manager.`);
  process.exit(1);
}
const image = candidates.sort((a, b) => b.score - a.score)[0];

const avdHome = process.env.ANDROID_AVD_HOME || path.join(os.homedir(), '.android', 'avd');
const avdDir = path.join(avdHome, `${name}.avd`);
if (fs.existsSync(avdDir) && !force) {
  console.log(`AVD "${name}" already exists (${avdDir}). Use --force to recreate.`);
  process.exit(0);
}
fs.mkdirSync(avdDir, { recursive: true });

const sep = path.sep;
fs.writeFileSync(
  path.join(avdHome, `${name}.ini`),
  [
    'avd.ini.encoding=UTF-8',
    `path=${avdDir}`,
    `path.rel=avd${sep}${name}.avd`,
    `target=${image.api}`,
    '',
  ].join('\n'),
);
fs.writeFileSync(
  path.join(avdDir, 'config.ini'),
  [
    `AvdId=${name}`,
    `avd.ini.displayname=${name.replace(/_/g, ' ')}`,
    `abi.type=${abi}`,
    `hw.cpu.arch=${abi === 'x86_64' ? 'x86_64' : 'arm64'}`,
    'hw.cpu.ncore=4',
    'hw.ramSize=4096',
    'disk.dataPartition.size=6G',
    `image.sysdir.1=system-images${sep}${image.api}${sep}${image.tag}${sep}${abi}${sep}`,
    `tag.id=${image.tag.split('_ps16k')[0]}`,
    `PlayStore.enabled=${image.tag.includes('playstore')}`,
    'hw.lcd.width=1080',
    'hw.lcd.height=2400',
    'hw.lcd.density=420',
    'hw.keyboard=yes',
    'hw.gpu.enabled=yes',
    'hw.gpu.mode=auto',
    'showDeviceFrame=no',
    '',
  ].join('\n'),
);
console.log(`Created AVD "${name}" from ${image.api}/${image.tag}/${abi}.`);
