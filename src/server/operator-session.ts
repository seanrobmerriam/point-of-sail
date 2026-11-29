import { createHash, randomBytes } from "node:crypto";
import { getCookie, setCookie } from "@solidjs/start/http";
import { getRequestEvent } from "solid-js/web";
import { z } from "zod";
import { database } from "./db";

type OperatorSession = { locationId: string; locationName: string; role: "cashier" | "manager" };
const cookieName = "pos_operator";
const sessionSeconds = 8 * 60 * 60;
const opaqueKey = z.string().regex(/^[0-9a-f]{64}$/);
const requestSessions = new WeakMap<Request, Promise<OperatorSession | undefined>>();

const hash = (value: string) => createHash("sha256").update(value).digest("hex");

function cookieOptions(request: Request) {
  return { path: "/", httpOnly: true, sameSite: "lax" as const, secure: new URL(request.url).protocol === "https:" };
}

async function findOperatorSession() {
  const token = opaqueKey.safeParse(getCookie(cookieName));
  if (!database || !token.success) return undefined;
  return database.prepare(`
    SELECT l.id AS "locationId", l.name AS "locationName", m.role
    FROM operator_sessions s
    JOIN operator_access_keys k ON k.key_hash = s.access_key_hash
    JOIN location_operators m ON m.location_id = k.location_id AND m.operator_id = k.operator_id
    JOIN locations l ON l.id = m.location_id
    WHERE s.token_hash = ? AND s.expires_at > unixepoch()
  `).get(hash(token.data)) as OperatorSession | undefined;
}

export function getOperatorSession() {
  const event = getRequestEvent();
  if (!event) throw new Error("An operator session requires a request.");

  let session = requestSessions.get(event.request);
  if (!session) {
    session = findOperatorSession();
    requestSessions.set(event.request, session);
  }
  return session;
}

export async function signInOperator(request: Request, keyInput: unknown) {
  const key = opaqueKey.safeParse(keyInput);
  if (!database || !key.success) return false;

  const token = randomBytes(32).toString("hex");
  const result = database.prepare(`
    INSERT INTO operator_sessions (token_hash, access_key_hash, expires_at)
    SELECT ?, k.key_hash, unixepoch() + ?
    FROM operator_access_keys k WHERE k.key_hash = ?
  `).run(hash(token), sessionSeconds, hash(key.data));
  if (!result.changes) return false;

  await revokeCurrentSession();
  setCookie(cookieName, token, { ...cookieOptions(request), maxAge: sessionSeconds });
  return true;
}

async function revokeCurrentSession() {
  const token = opaqueKey.safeParse(getCookie(cookieName));
  if (database && token.success) {
    database.prepare("DELETE FROM operator_sessions WHERE token_hash = ?").run(hash(token.data));
  }
}

export async function signOutOperator(request: Request) {
  await revokeCurrentSession();
  setCookie(cookieName, "", { ...cookieOptions(request), maxAge: 0 });
}
