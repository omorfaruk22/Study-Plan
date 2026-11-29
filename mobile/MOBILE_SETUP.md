# Omor Faruk — Android companion app

This folder is an isolated Expo + React Native TypeScript application. It does not change the website build, public APIs, MongoDB records, or browser owner workflows.

## What is included

- Bengali-first native screens for Home, routine/calendar, subjects, tasks, notes, progress, and settings.
- Live-data bootstrap from the existing owner API after explicit mobile authorization.
- Read-only last-successful-sync cache for offline viewing. The app intentionally has no offline write queue.
- Biometric/device-PIN lock each time the app becomes active after authorization.
- Local Android reminders: routine start minus 15 minutes and due-review summary at 8:00 AM.
- An original `OF` + open-book mark created as native vector UI; no personal image or fictional study data is bundled.

## Critical server-side authorization step

The current website API uses a browser NextAuth cookie plus same-origin CSRF protection. A native APK must **not** reuse passwords, browser cookies, OAuth client secrets, MongoDB credentials, or a broad API key.

Before signing in from this app, add the server-side mobile authorization routes and environment variables described in [`../docs/mobile-owner-auth.md`](../docs/mobile-owner-auth.md). The authorization code is short-lived; the owner-email-gated, PKCE-backed device token is hashed at rest and time-limited.

Until those routes and environment variables are deployed, the app shows a truthful connection setup message instead of fabricating data or silently weakening access control.

## Google Cloud setup

1. Run `npx eas-cli@latest init`, then use `npx eas-cli@latest credentials -p android` to create/view the production signing credential and copy its SHA-1 fingerprint.
2. Create an **Android** OAuth client for package `com.omorfaruk.personalstudyplanner` with that SHA-1. Google sign-in will fail if either value does not match.
3. Add the Android OAuth **client ID** (not a secret) to `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` in a local `mobile/.env` file.
4. Configure `MOBILE_GOOGLE_ANDROID_CLIENT_ID` on the deployed website to the same client ID so the server can verify the intended audience.
5. Keep `AUTH_GOOGLE_SECRET`, `MONGODB_URI`, `OWNER_PASSWORD`, and all other secrets on the server only.

## Development

```bash
cd mobile
cp .env.example .env
# Fill the public client ID and API URL; do not place secrets in .env.
npm install
npm run android
```

The native Google authorization flow needs a development build / released build. Expo Go is only supported when `EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID` is configured for it.

## Build a signed Android APK

EAS owns and protects the signing material; do not commit a `.jks` file.

```bash
cd mobile
npx eas login
npx eas init
# Put the EAS project ID into app.json only after `eas init` creates it.
npm run build:android:production
```

The `production` profile requests a signed APK for personal installation. Download the APK only from the resulting authenticated EAS build page. The repository deliberately does not contain an APK or signing credential.

## Reminders

- Notification permission is requested only after the owner has authorized the app.
- On each successful sync, existing routine reminders are replaced with the next eight weeks of saved routine occurrences based on **Asia/Dhaka**, 15 minutes before each start.
- At 8:00 AM Asia/Dhaka, each saved review-due date receives a compact local reminder. It does not expose subjects, counts, or private notes on the lock screen.
- Android may delay notifications under battery optimization or after force-stopping the app. Open the app after device reboot and allow notifications/alarm permission for best reliability.
