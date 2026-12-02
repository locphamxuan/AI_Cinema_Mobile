# AI Cinema - Mobile

Expo (React Native) app for viewers: browse the catalog, watch episodes, manage the Coin wallet and
membership plan. It talks to the backend (`AI_Cinema_BE`) only through its REST API.

## Getting started

Needs Node.js 20.19+ and the backend running on port 3001 (`docker compose up -d --build` in the
backend repo).

```bash
npm ci
cp .env.example .env     # optional: only needed for a phone on the LAN or a release build
npm start                # Expo dev server; press a (Android), i (iOS) or w (web)
```

`EXPO_PUBLIC_API_URL` points the app at the backend. Without it the Android emulator uses
`http://10.0.2.2:3001/api`, the iOS simulator `http://localhost:3001/api` and web the `/api` proxy of
Metro (`metro.config.js`).

Video is served from the bucket behind `S3_PUBLIC_BASE_URL`. On web the browser needs a CORS rule on
that bucket for the origin the app runs on (for example `http://localhost:8081`).

## Quality gate

```bash
npm run lint
npm run typecheck
npm test               # Jest; `npm run test:cov` also writes coverage/lcov.info
npx expo export --platform android   # the release bundle must build
```

Rules the code must keep (also enforced in review):

- every playback screen shows the AI label overlay (BR-10);
- an unlock shows how many main and bonus Coins it uses, main first (BR-01);
- the cancel screen shows which side of the 24 h line the member is on (BR-05);
- access is always decided by `GET /episodes/:id/access`, never inferred from client cache.

## Structure

```
app/            Expo Router screens (tabs, movie/[id], watch/[id])
src/components  UI, grouped by feature (player, wallet, auth, ...)
src/styles      StyleSheets of the components and screens, mirroring their paths
src/hooks       screen logic shared by components (episode gate, playback session, ...)
src/services    one module per backend area; apiClient.ts is the only HTTP client
src/store       Zustand store (useAppStore)
src/types       DTOs and view models
src/lib         small helpers (orientation lock, ids, storage, dates)
src/theme       color tokens, fonts, ThemeContext
```

## CI/CD

`.github/workflows/ci.yml`: lint, typecheck, tests with coverage, Android and web bundles and a production
dependency audit. Release builds go
through EAS (`eas.json`: `development`, `preview` APK, `production`):

```bash
npx eas-cli build --platform android --profile preview
```

## Over-the-air updates (EAS Update)

`expo-updates` lets installed builds download new JavaScript and assets without a store release.
`app.json` points `updates.url` at the EAS project and uses `runtimeVersion: { policy: "fingerprint" }`;
each build profile in `eas.json` listens on the channel of the same name (`development`, `preview`,
`production`).

`.eas/workflows/publish-update.yml` publishes an update to the `preview` channel (EAS environment
`preview`) on every push to `main`. To ship to production by hand:

```bash
npx eas-cli update --channel production --environment production --message "..."
```

- An update is built on EAS, not from `eas.json` build `env`, so `EXPO_PUBLIC_API_URL`,
  `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` and `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` must be set as EAS
  environment variables for `preview` and `production` (expo.dev > project > Environment variables).
- An update only reaches builds with the same fingerprint. A native change (new native module or
  config plugin, permission, native `app.json` setting, Expo SDK upgrade) changes the fingerprint and
  needs a new `eas build`; builds made before `expo-updates` was added never receive updates.
