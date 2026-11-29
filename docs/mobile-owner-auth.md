# Mobile owner authorization contract

The Android app deliberately does **not** reuse the website's browser cookie, `OWNER_PASSWORD`, Google client secret, or any MongoDB credential. Browser mutations remain same-origin protected as before. The new `/api/mobile/*` routes accept only a short-lived opaque bearer token minted after the sequence below.

## Server environment

Add these server-only variables to the existing deployment (and `.env.local` only for a local server):

```env
# Android OAuth client, public identifier but kept server-side here as the expected audience.
MOBILE_GOOGLE_ANDROID_CLIENT_ID=123456789012-android-client-id.apps.googleusercontent.com

# Must exactly match the installed app's custom return URI.
MOBILE_REDIRECT_URI=omorfarukstudy://oauth

# Existing public HTTPS app origin. It is already normally configured for Auth.js.
NEXTAUTH_URL=https://study-plan-sigma-two.vercel.app
# or AUTH_URL=https://study-plan-sigma-two.vercel.app

# Optional: defaults to 30 and is capped at 30 days.
MOBILE_TOKEN_TTL_DAYS=30
```

`OWNER_EMAIL` remains mandatory and is checked again in every mobile route. Do **not** expose any of these as `EXPO_PUBLIC_*` except the Android OAuth client ID, which is a public OAuth identifier by design.

## Authorization sequence

1. Android generates a PKCE verifier/challenge and calls `POST /api/mobile/auth/challenge` with the challenge, exact redirect URI, and a non-sensitive device label.
2. The server stores only the challenge, generates a short-lived transaction, nonce, and state.
3. The installed Android OAuth client obtains a Google ID token with that nonce. Google binds this client ID to the signed Android package and release certificate SHA-1.
4. `POST /api/mobile/auth/start` validates the ID token through Google `tokeninfo`, checks issuer, expiry, verified email, exact Android client audience, exact `OWNER_EMAIL`, and server-created nonce.
5. A one-time authorization code is redirected to `omorfarukstudy://oauth`. The code is stored as a SHA-256 hash and expires in five minutes.
6. `POST /api/mobile/auth/exchange` consumes that code and verifies the PKCE S256 verifier. It then returns an opaque random bearer token. Only the SHA-256 hash of that token is stored in `mobile_sessions`.
7. `/api/mobile/owner`, `/api/mobile/goals`, and the mobile CRUD routes validate the bearer token, expiry, and current `OWNER_EMAIL` on every request. `POST /api/mobile/auth/revoke` deletes the current token hash.

The expiry collections have TTL indexes. They contain authorization metadata and session hashes only; no Google token, password, OAuth secret, MongoDB URI, or personal study record is copied into them.

## Required Google Cloud setup

Create a **separate Android OAuth client** for:

- Package name: `com.omorfaruk.personalstudyplanner`
- SHA-1: the certificate fingerprint from the EAS production credential used to sign the APK

Use its client ID in both `MOBILE_GOOGLE_ANDROID_CLIENT_ID` on the server and `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` in `mobile/.env`. Never add its client secret to the APK — installed Android OAuth clients do not use one.

## Route scope

The bridge intentionally mirrors only owner capabilities already available through the protected browser API: owner bootstrap, goals, and the four record collections. It does not weaken public routes, alter MongoDB schemas, seed records, or convert the site into multi-user access.
