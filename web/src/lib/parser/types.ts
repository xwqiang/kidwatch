export type ParsedVideo = {
  title: string;
  coverUrl: string | null;
  playUrl: string;
  platform: "DOUYIN" | "XIAOHONGSHU" | "OTHER";
  duration: number | null;
  author: string | null;
};

export type VideoPlatform = ParsedVideo["platform"];
