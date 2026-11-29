import * as AuthSession from "expo-auth-session";
import * as Crypto from "expo-crypto";
import * as Device from "expo-device";
import { Platform } from "react-native";
import { APP_CONFIG } from "../config";
import type { MobileSession } from "../types";
import { createMobileAuthorizationChallenge, finishMobileAuthorization, startMobileAuthorization } from "./api";

const googleDiscovery = {
  authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
  tokenEndpoint: "https://oauth2.googleapis.com/token",
  revocationEndpoint: "https://oauth2.googleapis.com/revoke",
};

function clientId() {
  return Platform.select({
    android: APP_CONFIG.googleAndroidClientId,
    default: APP_CONFIG.googleExpoClientId || APP_CONFIG.googleAndroidClientId,
  }) || "";
}

function randomVerifier() {
  return Array.from(Crypto.getRandomValues(new Uint8Array(48)), (value) => value.toString(16).padStart(2, "0")).join("");
}

async function challengeFromVerifier(verifier: string) {
  const digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, verifier, { encoding: Crypto.CryptoEncoding.BASE64 });
  return digest.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

/** The native client has a Google-approved package-name redirect; the bridge has its own private app scheme. */
function googleRedirectUri() {
  return AuthSession.makeRedirectUri({ native: `${APP_CONFIG.packageName}:/oauthredirect` });
}

export function mobileRedirectUri() {
  return AuthSession.makeRedirectUri({ scheme: "omorfarukstudy", path: "oauth" });
}

export function googleClientIsConfigured() {
  return Boolean(clientId());
}

/**
 * 1) create a server nonce + PKCE challenge, 2) get a Google ID token from the
 * signed Android client, and 3) exchange a one-time code for an app-only token.
 * Google tokens are never saved as API credentials.
 */
export async function authorizeOwnerWithGoogle(): Promise<MobileSession> {
  const googleClientId = clientId();
  if (!googleClientId) throw new Error("Google Android Client ID এখনো সেট করা হয়নি।");

  const redirectUri = mobileRedirectUri();
  const codeVerifier = randomVerifier();
  const codeChallenge = await challengeFromVerifier(codeVerifier);
  const deviceName = [Device.manufacturer, Device.modelName].filter(Boolean).join(" ").slice(0, 100) || "Android device";
  const challenge = await createMobileAuthorizationChallenge({ redirectUri, codeChallenge, deviceName });

  const googleRequest = new AuthSession.AuthRequest({
    clientId: googleClientId,
    redirectUri: googleRedirectUri(),
    responseType: AuthSession.ResponseType.Code,
    scopes: ["openid", "profile", "email"],
    prompt: AuthSession.Prompt.SelectAccount,
    usePKCE: true,
    extraParams: { nonce: challenge.nonce },
  });
  const googleResult = await googleRequest.promptAsync(googleDiscovery);
  if (googleResult.type === "dismiss" || googleResult.type === "cancel") throw new Error("Google সাইন-ইন বাতিল করা হয়েছে।");
  if (googleResult.type !== "success" || !googleResult.params.code) throw new Error("Google সাইন-ইন সম্পূর্ণ হয়নি। আবার চেষ্টা করুন।");

  const tokenResponse = await new AuthSession.AccessTokenRequest({
    clientId: googleClientId,
    code: googleResult.params.code,
    redirectUri: googleRedirectUri(),
    extraParams: { code_verifier: googleRequest.codeVerifier || "" },
  }).performAsync(googleDiscovery);
  const idToken = tokenResponse.idToken;
  if (!idToken) throw new Error("Google পরিচয় টোকেন পাওয়া যায়নি।");

  const started = await startMobileAuthorization({ transactionId: challenge.transactionId, idToken });
  if (started.redirectUri !== redirectUri) throw new Error("অনুমোদনের redirect URI সঠিক নয়।");

  const bridgeRequest = new AuthSession.AuthRequest({
    clientId: "omor-faruk-mobile-bridge",
    redirectUri,
    responseType: AuthSession.ResponseType.Code,
    state: started.state,
    usePKCE: false,
  });
  const bridgeResult = await bridgeRequest.promptAsync({ authorizationEndpoint: started.authorizationUrl }, { url: started.authorizationUrl });
  if (bridgeResult.type === "dismiss" || bridgeResult.type === "cancel") throw new Error("অনুমোদন বাতিল করা হয়েছে।");
  if (bridgeResult.type !== "success" || !bridgeResult.params.code) throw new Error("সুরক্ষিত অনুমোদন সম্পূর্ণ হয়নি।");

  return finishMobileAuthorization({
    code: bridgeResult.params.code,
    state: String(bridgeResult.params.state || ""),
    codeVerifier,
    redirectUri,
  });
}
