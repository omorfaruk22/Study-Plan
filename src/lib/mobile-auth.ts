import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

const DEFAULT_REDIRECT_URI = "omorfarukstudy://oauth";
const AUTH_CODE_LIFETIME_MS = 5 * 60 * 1000;
const CHALLENGE_LIFETIME_MS = 10 * 60 * 1000;
const MAX_DEVICE_NAME_LENGTH = 100;

type GoogleTokenInfo = {
  aud?: unknown;
  azp?: unknown;
  email?: unknown;
  email_verified?: unknown;
  exp?: unknown;
  iss?: unknown;
  sub?: unknown;
};

type MobileChallenge = {
  idHash: string;
  nonce: string;
  state: string;
  codeChallenge: string;
  redirectUri: string;
  deviceName: string;
  authorizedEmail?: string;
  authorizationIssuedAt?: Date;
  expiresAt: Date;
};

type MobileAuthorizationCode = {
  codeHash: string;
  state: string;
  codeChallenge: string;
  redirectUri: string;
  email: string;
  deviceName: string;
  expiresAt: Date;
};

type MobileSessionRecord = {
  tokenHash: string;
  email: string;
  deviceName?: string;
  expiresAt: Date;
};

export type MobileOwner = {
  email: string;
  sessionId: string;
};

function configuredOwnerEmail() {
  return (process.env.OWNER_EMAIL || "").trim().toLowerCase();
}

export function mobileRedirectUri() {
  return (process.env.MOBILE_REDIRECT_URI || DEFAULT_REDIRECT_URI).trim();
}

function googleAndroidClientId() {
  return (process.env.MOBILE_GOOGLE_ANDROID_CLIENT_ID || "").trim();
}

function tokenLifetimeMs() {
  const requestedDays = Number(process.env.MOBILE_TOKEN_TTL_DAYS || 30);
  const safeDays = Number.isFinite(requestedDays) ? Math.min(30, Math.max(1, Math.floor(requestedDays))) : 30;
  return safeDays * 24 * 60 * 60 * 1000;
}

function base64UrlRandom(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function safeStringEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function validCodeChallenge(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{43,128}$/.test(value);
}

function validOpaqueValue(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{32,256}$/.test(value);
}

function validIdToken(value: unknown): value is string {
  // Google ID tokens are compact JWTs, commonly longer than one kilobyte.
  return typeof value === "string" && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value) && value.length <= 8192;
}

function validRedirectUri(value: unknown): value is string {
  return typeof value === "string" && value === mobileRedirectUri();
}

function mobileAuthReady() {
  return Boolean(configuredOwnerEmail() && googleAndroidClientId() && mobileRedirectUri());
}

function configError() {
  return NextResponse.json({ error: "মোবাইল অনুমোদন এখনো server-এ সেট করা হয়নি।" }, { status: 503 });
}

function parseJwtPayload(idToken: string): Record<string, unknown> | null {
  const segments = idToken.split(".");
  if (segments.length !== 3 || !segments[1]) return null;
  try {
    const raw = Buffer.from(segments[1], "base64url").toString("utf8");
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string, unknown> : null;
  } catch {
    return null;
  }
}

/**
 * Google verifies the signature at tokeninfo. The app cannot choose the audience:
 * it must be the separately registered Android OAuth client configured here.
 */
async function verifyGoogleOwnerToken(idToken: string, expectedNonce: string) {
  const expectedAudience = googleAndroidClientId();
  const owner = configuredOwnerEmail();
  if (!expectedAudience || !owner || !validOpaqueValue(idToken)) return null;

  let response: Response;
  try {
    response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
  } catch {
    return null;
  }
  if (!response.ok) return null;

  const info = await response.json().catch(() => null) as GoogleTokenInfo | null;
  if (!info) return null;
  const email = typeof info.email === "string" ? info.email.trim().toLowerCase() : "";
  const verified = info.email_verified === true || info.email_verified === "true";
  const issuer = typeof info.iss === "string" ? info.iss : "";
  const expiresAt = Number(info.exp || 0);
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (
    info.aud !== expectedAudience ||
    email !== owner ||
    !verified ||
    !["accounts.google.com", "https://accounts.google.com"].includes(issuer) ||
    !Number.isFinite(expiresAt) ||
    expiresAt <= nowSeconds
  ) return null;

  // tokeninfo validates the signed token. After that validation it is safe to
  // inspect the nonce claim from this exact JWT and bind it to our challenge.
  const payload = parseJwtPayload(idToken);
  if (!payload || typeof payload.nonce !== "string" || !safeStringEqual(payload.nonce, expectedNonce)) return null;
  return email;
}

async function ensureTtlIndexes() {
  const db = await getDb();
  await Promise.all([
    db.collection<MobileChallenge>("mobile_auth_challenges").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection<MobileChallenge>("mobile_auth_challenges").createIndex({ idHash: 1 }, { unique: true }),
    db.collection<MobileAuthorizationCode>("mobile_auth_codes").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection<MobileAuthorizationCode>("mobile_auth_codes").createIndex({ codeHash: 1 }, { unique: true }),
    db.collection<MobileSessionRecord>("mobile_sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection<MobileSessionRecord>("mobile_sessions").createIndex({ tokenHash: 1 }, { unique: true }),
  ]);
}

export async function createMobileChallenge(input: unknown) {
  if (!mobileAuthReady()) return { error: configError() } as const;
  const source = input && typeof input === "object" && !Array.isArray(input) ? input as Record<string, unknown> : null;
  if (!source || !validCodeChallenge(source.codeChallenge) || !validRedirectUri(source.redirectUri)) {
    return { error: NextResponse.json({ error: "মোবাইল অনুমোদনের অনুরোধ সঠিক নয়।" }, { status: 400 }) } as const;
  }
  const rawId = base64UrlRandom();
  const nonce = base64UrlRandom(24);
  const state = base64UrlRandom(24);
  const deviceName = typeof source.deviceName === "string"
    ? source.deviceName.trim().slice(0, MAX_DEVICE_NAME_LENGTH)
    : "Android device";
  const now = new Date();

  try {
    await ensureTtlIndexes();
    await (await getDb()).collection<MobileChallenge>("mobile_auth_challenges").insertOne({
      idHash: digest(rawId), nonce, state, codeChallenge: source.codeChallenge,
      redirectUri: mobileRedirectUri(), deviceName: deviceName || "Android device",
      expiresAt: new Date(now.getTime() + CHALLENGE_LIFETIME_MS),
    });
  } catch (error) {
    console.error("Create mobile auth challenge failed:", error);
    return { error: NextResponse.json({ error: "মোবাইল অনুমোদন শুরু করা যাচ্ছে না।" }, { status: 503 }) } as const;
  }

  return { data: { transactionId: rawId, nonce } } as const;
}

export async function authorizeMobileChallenge(input: unknown, publicOrigin?: string) {
  if (!mobileAuthReady()) return { error: configError() } as const;
  const source = input && typeof input === "object" && !Array.isArray(input) ? input as Record<string, unknown> : null;
  const transactionId = source?.transactionId;
  const idToken = source?.idToken;
  if (!validOpaqueValue(transactionId) || !validIdToken(idToken)) {
    return { error: NextResponse.json({ error: "Google পরিচয় যাচাই করা যায়নি।" }, { status: 400 }) } as const;
  }

  try {
    const db = await getDb();
    const challenges = db.collection<MobileChallenge>("mobile_auth_challenges");
    const challenge = await challenges.findOne({ idHash: digest(transactionId), expiresAt: { $gt: new Date() } });
    if (!challenge) return { error: NextResponse.json({ error: "অনুমোদনের সময় শেষ হয়ে গেছে। আবার সাইন-ইন করুন।" }, { status: 401 }) } as const;

    const email = await verifyGoogleOwnerToken(idToken, challenge.nonce);
    if (!email) return { error: NextResponse.json({ error: "শুধু যাচাইকৃত owner Google account ব্যবহার করা যাবে।" }, { status: 403 }) } as const;

    await challenges.updateOne(
      { _id: challenge._id, expiresAt: { $gt: new Date() } },
      { $set: { authorizedEmail: email } },
    );
    const origin = [process.env.NEXTAUTH_URL, process.env.AUTH_URL, publicOrigin]
      .map((value) => (value || "").trim().replace(/\/$/, ""))
      .find((value) => /^https:\/\//.test(value));
    if (!origin) {
      return { error: NextResponse.json({ error: "মোবাইল অনুমোদনের public server URL সেট করা হয়নি।" }, { status: 503 }) } as const;
    }
    return {
      data: {
        authorizationUrl: `${origin}/api/mobile/auth/authorize?transaction=${encodeURIComponent(transactionId)}`,
        state: challenge.state,
        redirectUri: challenge.redirectUri,
      },
    } as const;
  } catch (error) {
    console.error("Authorize mobile challenge failed:", error);
    return { error: NextResponse.json({ error: "Google পরিচয় যাচাই সম্পূর্ণ করা যায়নি।" }, { status: 503 }) } as const;
  }
}

export async function redirectMobileAuthorization(transactionId: string) {
  if (!mobileAuthReady() || !validOpaqueValue(transactionId)) return null;
  try {
    const db = await getDb();
    const challenges = db.collection<MobileChallenge>("mobile_auth_challenges");
    const challenge = await challenges.findOneAndUpdate(
      {
        idHash: digest(transactionId),
        expiresAt: { $gt: new Date() },
        authorizedEmail: { $exists: true },
        authorizationIssuedAt: { $exists: false },
      },
      { $set: { authorizationIssuedAt: new Date() } },
      { returnDocument: "before" },
    );
    if (!challenge?.authorizedEmail) return null;

    const rawCode = base64UrlRandom();
    await db.collection<MobileAuthorizationCode>("mobile_auth_codes").insertOne({
      codeHash: digest(rawCode), state: challenge.state, codeChallenge: challenge.codeChallenge,
      redirectUri: challenge.redirectUri, email: challenge.authorizedEmail,
      deviceName: challenge.deviceName, expiresAt: new Date(Date.now() + AUTH_CODE_LIFETIME_MS),
    });
    await challenges.deleteOne({ _id: challenge._id });

    const redirect = new URL(challenge.redirectUri);
    redirect.searchParams.set("code", rawCode);
    redirect.searchParams.set("state", challenge.state);
    return redirect.toString();
  } catch (error) {
    console.error("Redirect mobile authorization failed:", error);
    return null;
  }
}

export async function exchangeMobileAuthorization(input: unknown) {
  if (!mobileAuthReady()) return { error: configError() } as const;
  const source = input && typeof input === "object" && !Array.isArray(input) ? input as Record<string, unknown> : null;
  const code = source?.code;
  const state = source?.state;
  const codeVerifier = source?.codeVerifier;
  const redirectUri = source?.redirectUri;
  if (!validOpaqueValue(code) || !validOpaqueValue(state) || !validOpaqueValue(codeVerifier) || !validRedirectUri(redirectUri)) {
    return { error: NextResponse.json({ error: "মোবাইল অনুমোদনের তথ্য সঠিক নয়।" }, { status: 400 }) } as const;
  }

  try {
    const db = await getDb();
    const codes = db.collection<MobileAuthorizationCode>("mobile_auth_codes");
    // Consume first: an intercepted auth code can never be replayed. PKCE still
    // prevents it from becoming a usable owner session.
    const record = await codes.findOneAndDelete({ codeHash: digest(code), expiresAt: { $gt: new Date() } });
    if (!record) return { error: NextResponse.json({ error: "অনুমোদন কোডের সময় শেষ হয়ে গেছে। আবার সাইন-ইন করুন।" }, { status: 401 }) } as const;

    const actualChallenge = createHash("sha256").update(codeVerifier).digest("base64url");
    if (
      !safeStringEqual(record.state, state) ||
      !safeStringEqual(record.redirectUri, redirectUri) ||
      !safeStringEqual(record.codeChallenge, actualChallenge) ||
      record.email !== configuredOwnerEmail()
    ) return { error: NextResponse.json({ error: "মোবাইল অনুমোদন যাচাই করা যায়নি।" }, { status: 401 }) } as const;

    const rawToken = base64UrlRandom(48);
    const expiresAt = new Date(Date.now() + tokenLifetimeMs());
    const result = await db.collection<MobileSessionRecord>("mobile_sessions").insertOne({
      tokenHash: digest(rawToken), email: record.email, deviceName: record.deviceName,
      expiresAt,
    });
    return { data: { accessToken: rawToken, expiresAt: expiresAt.toISOString(), email: record.email, sessionId: result.insertedId.toString() } } as const;
  } catch (error) {
    console.error("Exchange mobile authorization failed:", error);
    return { error: NextResponse.json({ error: "মোবাইল সেশন তৈরি করা যায়নি।" }, { status: 503 }) } as const;
  }
}

function bearerToken(request: NextRequest) {
  const header = request.headers.get("authorization") || "";
  const match = header.match(/^Bearer\s+([A-Za-z0-9_-]{32,256})$/i);
  return match?.[1] || "";
}

export async function getMobileOwner(request: NextRequest): Promise<MobileOwner | null> {
  const token = bearerToken(request);
  const owner = configuredOwnerEmail();
  if (!token || !owner) return null;
  try {
    const db = await getDb();
    const sessions = db.collection<MobileSessionRecord>("mobile_sessions");
    const record = await sessions.findOne({ tokenHash: digest(token), expiresAt: { $gt: new Date() } });
    if (!record || record.email !== owner) return null;
    // Keep the write deliberately small and never extend expiry automatically.
    void sessions.updateOne({ _id: record._id }, { $set: { lastUsedAt: new Date() } }).catch(() => undefined);
    return { email: record.email, sessionId: record._id.toString() };
  } catch (error) {
    console.error("Mobile session lookup failed:", error);
    return null;
  }
}

export async function requireMobileOwner(request: NextRequest) {
  const owner = await getMobileOwner(request);
  return owner ? { owner } : { error: NextResponse.json({ error: "মোবাইল সেশনের অনুমতি নেই। আবার সাইন-ইন করুন।" }, { status: 401 }) };
}

export async function revokeMobileOwner(request: NextRequest) {
  const token = bearerToken(request);
  if (!token) return;
  try {
    await (await getDb()).collection<MobileSessionRecord>("mobile_sessions").deleteOne({ tokenHash: digest(token) });
  } catch (error) {
    console.error("Mobile session revoke failed:", error);
  }
}
