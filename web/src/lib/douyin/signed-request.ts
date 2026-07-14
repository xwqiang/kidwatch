import "server-only";

import {
  COLLECTION_API,
  DOUYIN_REFERER,
  DOUYIN_USER_AGENT,
  USER_SELF_API,
} from "./constants";
import { generateABogus } from "./a-bogus";
import { fakeMsToken } from "./client";

const TTWID_API = "https://ttwid.bytedance.com/ttwid/union/register/";

export async function registerTtwid(): Promise<string> {
  const response = await fetch(TTWID_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: "https://www.douyin.com/",
      "User-Agent": DOUYIN_USER_AGENT,
    },
    body: JSON.stringify({
      region: "cn",
      aid: 1768,
      needFid: false,
      service: "www.douyin.com",
      migrate_info: { ticket: "", source: "node" },
      cbUrlProtocol: "https",
      union: true,
    }),
  });

  const setCookie = response.headers.get("set-cookie");
  return cookieHeaderToPair(setCookie);
}

function cookieHeaderToPair(setCookie: string | null): string {
  if (!setCookie) return "";
  return setCookie.split(",")[0]?.split(";")[0]?.trim() ?? "";
}

export function mergeCookieStrings(...parts: string[]): string {
  const jar = new Map<string, string>();
  for (const part of parts) {
    for (const piece of part.split(";")) {
      const trimmed = piece.trim();
      if (!trimmed) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      jar.set(trimmed.slice(0, eq), trimmed.slice(eq + 1));
    }
  }
  return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}

type SignedRequestOptions = {
  url: string;
  method?: "GET" | "POST";
  params?: Record<string, string | number>;
  body?: Record<string, string | number>;
  cookie: string;
  referer?: string;
};

export async function signedDouyinRequest<T>({
  url,
  method = "GET",
  params = {},
  body,
  cookie,
  referer = DOUYIN_REFERER,
}: SignedRequestOptions): Promise<T> {
  const ttwid = await registerTtwid();
  const mergedCookie = mergeCookieStrings(ttwid, cookie);

  const mergedParams: Record<string, string> = {
    device_platform: "webapp",
    aid: "6383",
    channel: "channel_pc_web",
    update_version_code: "170400",
    pc_client_type: "1",
    version_code: "170400",
    version_name: "17.4.0",
    cookie_enabled: "true",
    browser_language: "zh-CN",
    browser_platform: "Win32",
    browser_name: "Chrome",
    browser_version: "139.0.0.0",
    browser_online: "true",
    engine_name: "Blink",
    engine_version: "139.0.0.0",
    os_name: "Windows",
    os_version: "10",
    cpu_core_num: "16",
    device_memory: "8",
    platform: "PC",
    msToken: fakeMsToken(),
    ...Object.fromEntries(
      Object.entries(params).map(([k, v]) => [k, String(v)]),
    ),
  };

  const query = new URLSearchParams(mergedParams).toString();
  const aBogus = await generateABogus(query, DOUYIN_USER_AGENT);
  const requestUrl = `${url}?${query}&a_bogus=${encodeURIComponent(aBogus)}`;

  const headers: Record<string, string> = {
    Accept: "application/json, text/plain, */*",
    Referer: referer,
    "User-Agent": DOUYIN_USER_AGENT,
    Cookie: mergedCookie,
  };

  const init: RequestInit = { method, headers, redirect: "follow" };
  if (method === "POST" && body) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    init.body = new URLSearchParams(
      Object.entries(body).map(([k, v]) => [k, String(v)]),
    ).toString();
  }

  const response = await fetch(requestUrl, init);
  const text = await response.text();

  if (!response.ok) {
    throw new Error(`抖音请求失败 (${response.status})`);
  }

  if (text.trim().startsWith("<!")) {
    throw new Error("抖音接口返回异常，请重新绑定 Cookie");
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error("抖音响应解析失败");
  }
}

export { COLLECTION_API, USER_SELF_API };
