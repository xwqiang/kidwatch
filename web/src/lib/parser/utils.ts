import type { VideoPlatform } from "./types";

const DOUYIN_PATTERNS = [
  /douyin\.com/i,
  /iesdouyin\.com/i,
  /v\.douyin\.com/i,
];

const XIAOHONGSHU_PATTERNS = [
  /xiaohongshu\.com/i,
  /xhslink\.com/i,
];

export function detectPlatform(url: string): VideoPlatform {
  if (DOUYIN_PATTERNS.some((p) => p.test(url))) return "DOUYIN";
  if (XIAOHONGSHU_PATTERNS.some((p) => p.test(url))) return "XIAOHONGSHU";
  return "OTHER";
}

export async function resolveShortUrl(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
      },
    });
    return response.url || url;
  } catch {
    return url;
  }
}

export function extractDouyinVideoId(url: string): string | null {
  const modalMatch = url.match(/modal_id=(\d+)/);
  if (modalMatch) return modalMatch[1];

  const videoMatch = url.match(/video\/(\d+)/);
  if (videoMatch) return videoMatch[1];

  const noteMatch = url.match(/note\/(\d+)/);
  if (noteMatch) return noteMatch[1];

  return null;
}

export function extractXhsNoteId(url: string): string | null {
  const exploreMatch = url.match(/explore\/([a-f0-9]+)/i);
  if (exploreMatch) return exploreMatch[1];

  const discoveryMatch = url.match(/discovery\/item\/([a-f0-9]+)/i);
  if (discoveryMatch) return discoveryMatch[1];

  return null;
}
