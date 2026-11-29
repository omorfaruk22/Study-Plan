import { APP_CONFIG, isApiConfigured } from "../config";
import type { MobileSession, MobileSnapshot, OwnerWorkspaceData, StudyGoals } from "../types";

export class ApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = "ApiError";
  }
}

function endpoint(path: string) {
  if (!isApiConfigured) throw new ApiError("অ্যাপের সুরক্ষিত server URL এখনো সেট করা হয়নি।");
  return `${APP_CONFIG.apiBaseUrl}${path}`;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null) as T & { error?: string } | null;
  if (!response.ok) throw new ApiError(data?.error || "সার্ভারের সাথে যোগাযোগ করা যায়নি।", response.status);
  return data as T;
}

function authHeaders(session: MobileSession) {
  return { Authorization: `Bearer ${session.accessToken}`, Accept: "application/json" };
}

export type MobileAuthChallenge = { transactionId: string; nonce: string };
export type MobileAuthStart = { authorizationUrl: string; state: string; redirectUri: string };
export type MobileAuthFinish = { accessToken: string; expiresAt: string; email: string };

/** The native token bridge is the only place Google proof enters the API. */
export async function createMobileAuthorizationChallenge(input: {
  redirectUri: string;
  codeChallenge: string;
  deviceName: string;
}): Promise<MobileAuthChallenge> {
  const response = await fetch(endpoint("/api/mobile/auth/challenge"), {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(input),
  });
  return parseResponse<MobileAuthChallenge>(response);
}

export async function startMobileAuthorization(input: {
  transactionId: string;
  idToken: string;
}): Promise<MobileAuthStart> {
  const response = await fetch(endpoint("/api/mobile/auth/start"), {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(input),
  });
  return parseResponse<MobileAuthStart>(response);
}

export async function finishMobileAuthorization(input: {
  code: string;
  state: string;
  codeVerifier: string;
  redirectUri: string;
}): Promise<MobileAuthFinish> {
  const response = await fetch(endpoint("/api/mobile/auth/exchange"), {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(input),
  });
  return parseResponse<MobileAuthFinish>(response);
}

export async function fetchSnapshot(session: MobileSession): Promise<MobileSnapshot> {
  const [workspaceResponse, goalResponse] = await Promise.all([
    fetch(endpoint("/api/mobile/owner"), { headers: authHeaders(session) }),
    fetch(endpoint("/api/mobile/goals"), { headers: authHeaders(session) }),
  ]);
  const workspace = await parseResponse<OwnerWorkspaceData>(workspaceResponse);
  const goalData = await parseResponse<{ goals: StudyGoals }>(goalResponse);
  return { ...workspace, goals: goalData.goals, syncedAt: new Date().toISOString() };
}

export async function updateGoals(session: MobileSession, goals: StudyGoals) {
  const response = await fetch(endpoint("/api/mobile/goals"), {
    method: "PUT",
    headers: { ...authHeaders(session), "Content-Type": "application/json" },
    body: JSON.stringify({ goals }),
  });
  return parseResponse<{ goals: StudyGoals }>(response);
}

export async function createOwnerRecord(session: MobileSession, collection: string, data: Record<string, unknown>) {
  const response = await fetch(endpoint(`/api/mobile/${collection}`), {
    method: "POST",
    headers: { ...authHeaders(session), "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return parseResponse<{ id: string }>(response);
}

export async function updateOwnerRecord(session: MobileSession, collection: string, id: string, data: Record<string, unknown>) {
  const response = await fetch(endpoint(`/api/mobile/${collection}/${encodeURIComponent(id)}`), {
    method: "PATCH",
    headers: { ...authHeaders(session), "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return parseResponse<{ success: true }>(response);
}

export async function deleteOwnerRecord(session: MobileSession, collection: string, id: string) {
  const response = await fetch(endpoint(`/api/mobile/${collection}/${encodeURIComponent(id)}`), {
    method: "DELETE",
    headers: authHeaders(session),
  });
  return parseResponse<{ success: true }>(response);
}

export async function revokeMobileSession(session: MobileSession) {
  const response = await fetch(endpoint("/api/mobile/auth/revoke"), {
    method: "POST",
    headers: authHeaders(session),
  });
  if (!response.ok && response.status !== 401) await parseResponse(response);
}
