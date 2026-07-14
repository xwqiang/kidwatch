import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { db } from "./db";
import { verifyPassword } from "./password";

const SESSION_COOKIE = "kidwatch_session";
const PARENT_AUTH_COOKIE = "kidwatch_parent_auth";
const AUTH_SECRET = process.env.AUTH_SECRET ?? "kidwatch-dev-secret";

type TokenType = "session" | "parent";

type TokenPayload = {
  familyId: string;
  type: TokenType;
  exp: number;
};

function signToken(payload: TokenPayload): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", AUTH_SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}

function verifyToken(token: string, type: TokenType): string | null {
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;

  const expected = createHmac("sha256", AUTH_SECRET).update(data).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expected);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString()) as TokenPayload;
    if (payload.type !== type || payload.exp < Date.now()) return null;
    return payload.familyId;
  } catch {
    return null;
  }
}

export function createSessionToken(familyId: string): string {
  return signToken({
    familyId,
    type: "session",
    exp: Date.now() + 365 * 24 * 60 * 60 * 1000,
  });
}

export function createParentToken(familyId: string): string {
  return signToken({
    familyId,
    type: "parent",
    exp: Date.now() + 8 * 60 * 60 * 1000,
  });
}

export function verifySessionToken(token: string): string | null {
  return verifyToken(token, "session");
}

export function verifyParentToken(token: string): string | null {
  return verifyToken(token, "parent");
}

export async function getFamilyByUsername(username: string) {
  return db.family.findUnique({
    where: { username },
    include: { videos: { orderBy: { sortOrder: "asc" } } },
  });
}

export async function getFamilyById(id: string) {
  return db.family.findUnique({ where: { id } });
}

function getTokenFromRequest(request: Request, header: string): string | null {
  return request.headers.get(header);
}

export async function getFamilyFromRequest(request: Request) {
  const headerToken = getTokenFromRequest(request, "x-session-token");
  if (headerToken) {
    const familyId = verifySessionToken(headerToken);
    if (familyId) return getFamilyById(familyId);
  }

  const cookieStore = await cookies();
  const cookieToken = cookieStore.get(SESSION_COOKIE)?.value;
  if (cookieToken) {
    const familyId = verifySessionToken(cookieToken);
    if (familyId) return getFamilyById(familyId);
  }

  return null;
}

export async function isParentAuthenticated(
  request: Request,
  familyId: string,
): Promise<boolean> {
  const headerToken = getTokenFromRequest(request, "x-parent-token");
  if (headerToken && verifyParentToken(headerToken) === familyId) {
    return true;
  }

  const cookieStore = await cookies();
  const cookieToken = cookieStore.get(PARENT_AUTH_COOKIE)?.value;
  if (cookieToken && verifyParentToken(cookieToken) === familyId) {
    return true;
  }

  return false;
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });
}

export async function setParentAuthCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(PARENT_AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true",
    sameSite: "lax",
    maxAge: 60 * 60 * 8,
    path: "/",
  });
}

export async function verifyAccountPassword(familyId: string, password: string) {
  const family = await db.family.findUnique({ where: { id: familyId } });
  if (!family) return false;
  return verifyPassword(password, family.passwordHash);
}

export async function verifyParentPassword(familyId: string, password: string) {
  const family = await db.family.findUnique({ where: { id: familyId } });
  if (!family) return false;
  return verifyPassword(password, family.parentPasswordHash);
}
