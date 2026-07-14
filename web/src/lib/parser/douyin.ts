import type { ParsedVideo } from "./types";
import { extractDouyinVideoId, resolveShortUrl } from "./utils";

type UrlListObject = {
  url_list?: string[];
};

/**
 * 抖音视频解析
 * 通过 iesdouyin 分享页提取视频信息（旧版 iteminfo API 已失效）
 */
export async function parseDouyin(url: string): Promise<ParsedVideo> {
  const resolvedUrl = await resolveShortUrl(url);
  const videoId = extractDouyinVideoId(resolvedUrl);

  if (!videoId) {
    throw new Error("无法识别抖音视频链接，请检查链接格式");
  }

  const shareUrl = `https://www.iesdouyin.com/share/video/${videoId}/`;
  const response = await fetch(shareUrl, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
      Accept: "text/html,application/xhtml+xml",
    },
    redirect: "follow",
  });

  if (!response.ok) {
    throw new Error("抖音页面请求失败，请稍后重试");
  }

  const html = await response.text();

  const playAddr = extractJsonObject<UrlListObject>(html, "play_addr");
  const downloadAddr = extractJsonObject<UrlListObject>(html, "download_addr");
  const cover = extractJsonObject<UrlListObject>(html, "cover");

  const playUrl =
    playAddr?.url_list?.[0] || downloadAddr?.url_list?.[0];

  if (!playUrl) {
    throw new Error("无法获取抖音视频播放地址，链接可能已失效");
  }

  const title = extractJsonString(html, "desc") || "抖音视频";
  const author = extractJsonString(html, "nickname");
  const duration = extractVideoDuration(html);

  return {
    title,
    coverUrl: cover?.url_list?.[0] || null,
    playUrl: playUrl.replace(/playwm/, "play"),
    platform: "DOUYIN",
    duration: duration ? Math.round(duration / 1000) : null,
    author,
  };
}

function extractJsonObject<T>(html: string, key: string): T | null {
  const raw = extractBalancedJson(html, key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function extractJsonString(html: string, key: string): string | null {
  const match = html.match(new RegExp(`"${key}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`));
  if (!match) return null;
  try {
    return JSON.parse(`"${match[1]}"`);
  } catch {
    return match[1];
  }
}

function extractVideoDuration(html: string): number | null {
  const playIdx = html.indexOf('"play_addr"');
  if (playIdx === -1) return null;

  const chunk = html.slice(playIdx, playIdx + 5000);
  const matches = [...chunk.matchAll(/"duration"\s*:\s*(\d+)/g)];
  const values = matches.map((m) => Number(m[1])).filter((v) => v > 0);
  if (!values.length) return null;

  const max = Math.max(...values);
  // 抖音 duration 单位为毫秒
  return Math.round(max / 1000);
}

function extractBalancedJson(html: string, key: string): string | null {
  const marker = `"${key}":`;
  const idx = html.indexOf(marker);
  if (idx === -1) return null;

  let pos = idx + marker.length;
  while (pos < html.length && /\s/.test(html[pos])) pos++;

  if (html[pos] !== "{") return null;

  let depth = 0;
  for (let i = pos; i < html.length; i++) {
    const ch = html[i];
    if (ch === "{") depth++;
    if (ch === "}") {
      depth--;
      if (depth === 0) return html.slice(pos, i + 1);
    }
  }
  return null;
}
