import type { ParsedVideo } from "./types";
import { extractXhsNoteId, resolveShortUrl } from "./utils";

/**
 * 小红书视频解析
 * 通过笔记页面提取视频信息
 */
export async function parseXiaohongshu(url: string): Promise<ParsedVideo> {
  const resolvedUrl = await resolveShortUrl(url);
  const noteId = extractXhsNoteId(resolvedUrl);

  if (!noteId) {
    throw new Error("无法识别小红书笔记链接，请检查链接格式");
  }

  const pageUrl = `https://www.xiaohongshu.com/explore/${noteId}`;

  const response = await fetch(pageUrl, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
      Accept: "text/html,application/xhtml+xml",
    },
  });

  if (!response.ok) {
    throw new Error("小红书页面请求失败，请稍后重试");
  }

  const html = await response.text();

  const stateMatch = html.match(
    /window\.__INITIAL_STATE__\s*=\s*(\{[\s\S]+?\})\s*<\/script>/
  );

  if (!stateMatch) {
    throw new Error("无法解析小红书页面数据，链接可能已失效");
  }

  let state: Record<string, unknown>;
  try {
    const jsonStr = stateMatch[1].replace(/undefined/g, "null");
    state = JSON.parse(jsonStr);
  } catch {
    throw new Error("小红书页面数据格式异常");
  }

  const noteData = findNoteInState(state, noteId);
  if (!noteData) {
    throw new Error("未找到小红书笔记内容");
  }

  const video = noteData.video as Record<string, unknown> | undefined;
  const playUrl = extractXhsPlayUrl(video);

  if (!playUrl) {
    throw new Error("该笔记不包含视频，或无法获取播放地址");
  }

  return {
    title: (noteData.title as string) || (noteData.desc as string) || "小红书视频",
    coverUrl: extractXhsCover(noteData),
    playUrl,
    platform: "XIAOHONGSHU",
    duration: null,
    author: (noteData.user as Record<string, string>)?.nickname || null,
  };
}

function findNoteInState(
  state: Record<string, unknown>,
  noteId: string
): Record<string, unknown> | null {
  const note = state.note as Record<string, unknown> | undefined;
  const noteDetailMap = note?.noteDetailMap as
    | Record<string, { note?: Record<string, unknown> }>
    | undefined;

  if (noteDetailMap?.[noteId]?.note) {
    return noteDetailMap[noteId].note!;
  }

  const firstKey = noteDetailMap ? Object.keys(noteDetailMap)[0] : null;
  if (firstKey && noteDetailMap?.[firstKey]?.note) {
    return noteDetailMap[firstKey].note!;
  }

  return null;
}

function extractXhsPlayUrl(
  video: Record<string, unknown> | undefined
): string | null {
  if (!video) return null;

  const media = video.media as Record<string, unknown> | undefined;
  const stream = media?.stream as Record<string, unknown> | undefined;
  const h264 = stream?.h264 as Array<{ masterUrl?: string }> | undefined;

  if (h264?.[0]?.masterUrl) return h264[0].masterUrl;

  const consumer = video.consumer as Record<string, unknown> | undefined;
  const origin = consumer?.originVideoKey as string | undefined;
  if (origin) return origin;

  return null;
}

function extractXhsCover(noteData: Record<string, unknown>): string | null {
  const imageList = noteData.imageList as Array<{ urlDefault?: string }> | undefined;
  if (imageList?.[0]?.urlDefault) return imageList[0].urlDefault;

  const video = noteData.video as Record<string, unknown> | undefined;
  const cover = video?.cover as Record<string, string> | undefined;
  return cover?.urlDefault || cover?.url || null;
}
