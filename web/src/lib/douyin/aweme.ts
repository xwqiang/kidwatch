export type DouyinAweme = {
  aweme_id: string;
  desc?: string;
  author?: {
    nickname?: string;
  };
  video?: {
    duration?: number;
    cover?: { url_list?: string[] };
    play_addr?: { url_list?: string[] };
    download_addr?: { url_list?: string[] };
  };
};

export type DouyinFavoriteItem = {
  awemeId: string;
  title: string;
  coverUrl: string | null;
  playUrl: string;
  duration: number | null;
  author: string | null;
  sourceUrl: string;
};

export function awemeToFavoriteItem(aweme: DouyinAweme): DouyinFavoriteItem | null {
  const awemeId = aweme.aweme_id;
  if (!awemeId) return null;

  const playUrl =
    aweme.video?.play_addr?.url_list?.[0] ||
    aweme.video?.download_addr?.url_list?.[0];

  if (!playUrl) return null;

  const durationMs = aweme.video?.duration ?? 0;

  return {
    awemeId,
    title: aweme.desc?.trim() || "抖音视频",
    coverUrl: aweme.video?.cover?.url_list?.[0] ?? null,
    playUrl: playUrl.replace(/playwm/, "play"),
    duration: durationMs > 0 ? Math.round(durationMs / 1000) : null,
    author: aweme.author?.nickname ?? null,
    sourceUrl: `https://www.douyin.com/video/${awemeId}`,
  };
}

export function parseAwemeList(raw: unknown): DouyinAweme[] {
  if (!raw || typeof raw !== "object") return [];
  const data = raw as { aweme_list?: DouyinAweme[] };
  return Array.isArray(data.aweme_list) ? data.aweme_list : [];
}

export type DouyinProfile = {
  uid: string | null;
  nickname: string | null;
  avatarUrl: string | null;
};

export function parseSelfProfile(raw: unknown): DouyinProfile {
  if (!raw || typeof raw !== "object") {
    return { uid: null, nickname: null, avatarUrl: null };
  }
  const data = raw as {
    user?: {
      uid?: string;
      nickname?: string;
      avatar_thumb?: { url_list?: string[] };
    };
  };
  const uid = data.user?.uid;
  return {
    uid: uid ? String(uid) : null,
    nickname: data.user?.nickname ?? null,
    avatarUrl: data.user?.avatar_thumb?.url_list?.[0] ?? null,
  };
}
