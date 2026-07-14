import { parseDouyin } from "./douyin";
import { detectPlatform } from "./utils";
import { parseXiaohongshu } from "./xiaohongshu";
import type { ParsedVideo } from "./types";

export async function parseVideoUrl(url: string): Promise<ParsedVideo> {
  const trimmed = url.trim();
  if (!trimmed) {
    throw new Error("请输入视频链接");
  }

  try {
    new URL(trimmed);
  } catch {
    throw new Error("链接格式不正确");
  }

  const platform = detectPlatform(trimmed);

  switch (platform) {
    case "DOUYIN":
      return parseDouyin(trimmed);
    case "XIAOHONGSHU":
      return parseXiaohongshu(trimmed);
    default:
      throw new Error("暂不支持该平台，目前仅支持抖音和小红书");
  }
}

export { detectPlatform };
export type { ParsedVideo };
