import { generateABogus } from "./a-bogus";
import {
  DOUYIN_REFERER,
  DOUYIN_USER_AGENT,
  DOUYIN_WEB_PARAMS,
} from "./constants";

const CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

export function fakeMsToken(length = 128): string {
  let token = "";
  for (let i = 0; i < length; i++) {
    token += CHARSET[Math.floor(Math.random() * CHARSET.length)];
  }
  return token;
}

function buildQuery(params: Record<string, string | number>): string {
  return new URLSearchParams(
    Object.entries(params).map(([k, v]) => [k, String(v)]),
  ).toString();
}

type DouyinRequestOptions = {
  url: string;
  method?: "GET" | "POST";
  params?: Record<string, string | number>;
  body?: Record<string, string | number>;
  cookie?: string;
  referer?: string;
};

export async function douyinRequest<T = unknown>({
  url,
  method = "GET",
  params = {},
  body,
  cookie,
  referer = DOUYIN_REFERER,
}: DouyinRequestOptions): Promise<T> {
  const mergedParams: Record<string, string> = {
    ...DOUYIN_WEB_PARAMS,
    ...Object.fromEntries(
      Object.entries(params).map(([k, v]) => [k, String(v)]),
    ),
    msToken: fakeMsToken(),
  };

  const query = buildQuery(mergedParams);
  const aBogus = await generateABogus(query, DOUYIN_USER_AGENT);
  const requestUrl = `${url}?${query}&a_bogus=${encodeURIComponent(aBogus)}`;

  const headers: Record<string, string> = {
    Accept: "application/json, text/plain, */*",
    "Accept-Language": "zh-CN,zh;q=0.9",
    Referer: referer,
    "User-Agent": DOUYIN_USER_AGENT,
  };

  if (cookie) {
    headers.Cookie = cookie;
  }

  const init: RequestInit = {
    method,
    headers,
    redirect: "manual",
  };

  if (method === "POST" && body) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    init.body = buildQuery(body);
  }

  const response = await fetch(requestUrl, init);

  if (response.status === 302 || response.status === 301) {
    const location = response.headers.get("location");
    if (!location) {
      throw new Error("抖音请求重定向失败");
    }
    return douyinRequest<T>({
      url: location,
      method: "GET",
      cookie,
      referer,
    });
  }

  const text = await response.text();
  if (!response.ok) {
    throw new Error(`抖音请求失败 (${response.status})`);
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error("抖音响应解析失败");
  }
}

export function mergeSetCookie(existing: string, setCookie: string | null): string {
  if (!setCookie) return existing;

  const jar = new Map<string, string>();
  for (const part of existing.split("; ").filter(Boolean)) {
    const [key, ...rest] = part.split("=");
    if (key) jar.set(key, rest.join("="));
  }

  for (const chunk of setCookie.split(",")) {
    const piece = chunk.split(";")[0]?.trim();
    if (!piece) continue;
    const eq = piece.indexOf("=");
    if (eq === -1) continue;
    const key = piece.slice(0, eq);
    const value = piece.slice(eq + 1);
    jar.set(key, value);
  }

  return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}

export function cookieHeaderToString(setCookieHeader: string | null): string {
  if (!setCookieHeader) return "";
  return setCookieHeader
    .split(",")
    .map((item) => item.split(";")[0]?.trim())
    .filter(Boolean)
    .join("; ");
}

export function isDouyinLoggedIn(cookie: string): boolean {
  return cookie.includes("sessionid_ss=") || cookie.includes("sessionid=");
}
