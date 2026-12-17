#!/usr/bin/env bash
# Builds the test app for the iOS simulator and zips it for Mobilewright.
# macOS only. Run `bundle exec pod install` in ios/ first.
set -euo pipefail
cd "$(dirname "$0")/.."

# Read by React Native's Xcode bundling step: bundle the JavaScript in, with the test hooks.
export BUNDLE_CONFIG="$PWD/metro.config.e2e.js"
export FORCE_BUNDLING=1
export EXTRA_PACKAGER_ARGS="--dev false"

# Debug, because Mobilewright can only drive a WebView in a debuggable app.
xcodebuild \
  -workspace ios/WindCheck.xcworkspace \
  -scheme WindCheck \
  -configuration Debug \
  -sdk iphonesimulator \
  -derivedDataPath ios/build/derived \
  SWIFT_ACTIVE_COMPILATION_CONDITIONS='$(inherited) E2E_BUILD' \
  -quiet \
  build

rm -f ios/build/WindCheck.zip
(cd ios/build/derived/Build/Products/Debug-iphonesimulator && zip -qr ../../../../WindCheck.zip WindCheck.app)
echo "Built ios/build/WindCheck.zip"
