A small React Native app with an end-to-end test suite written in [Mobilewright](https://mobilewright.dev) and TypeScript. The app has GPS check-in, a web view, a hand-drawn signature, offline sync with conflicts and two kinds of user.

- `src/` is the app
- `mock-server/` is a fake API that can fail, slow down, go offline or lose a reply when a test asks
- `e2e/` has 42 device tests, plus a web test that also runs in desktop Chromium
- `shared/` holds the types, rules and test IDs all three use

## Run the tests

You need Node 22.12+, JDK 17 and the Android SDK with a system image.

```bash
npm install
npm run emulator:create     # makes an emulator called WindCheck_E2E
npm run emulator:start      # leave it running and use another terminal
npm run e2e:build:android
npm run e2e:android
npm run report              # opens the HTML report
```

`e2e:android:smoke` runs just the main journeys. `e2e:web` runs the web test, after `npx playwright install chromium`. On a Mac, iOS works the same way: run `bundle install && bundle exec pod install` in `ios/`, then `e2e:build:ios` and `e2e:ios`.

Mobilewright sends anonymous usage data. Set `DO_NOT_TRACK=1` to opt out.

## Run the app manually

```bash
npm run mock-server   # terminal 1
npm start             # terminal 2
npm run android       # terminal 3
```

Sign in as `tech@windcheck.test` or `supervisor@windcheck.test`. The password is in `mock-server/src/seed.ts`. This overwrites the test APK, so run `npm run e2e:build:android` again before testing. On Windows the CLI may say another process is using port 8081. That's your own Metro, so answer No.

## How the tests work

- Every test gets its own copy of the server's data, so tests can't affect each other.
- A link, `windcheck://e2e/session`, resets the app and signs in, so tests don't type credentials. It only exists in the test build.
- Mobilewright can't intercept network calls yet, so tests ask the mock server to fail, stall or go offline instead.

[MIT](LICENSE)
