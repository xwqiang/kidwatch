import { COLLECTION_API, USER_SELF_API } from "./constants";
import { signedDouyinRequest } from "./signed-request";
import {
  awemeToFavoriteItem,
  parseAwemeList,
  parseSelfProfile,
  type DouyinFavoriteItem,
} from "./aweme";

export type FavoritesPage = {
  items: DouyinFavoriteItem[];
  cursor: number;
  hasMore: boolean;
};

export async function fetchDouyinFavorites(
  cookie: string,
  cursor = 0,
  count = 20,
): Promise<FavoritesPage> {
  const data = await signedDouyinRequest<{
    aweme_list?: unknown[];
    cursor?: number;
    has_more?: number | boolean;
    status_code?: number;
    status_msg?: string;
  }>({
    url: COLLECTION_API,
    method: "POST",
    params: {
      publish_video_strategy_type: "2",
      version_code: "170400",
      version_name: "17.4.0",
    },
    body: { count, cursor },
    cookie,
    referer: "https://www.douyin.com/user/self?showTab=favorite_collection",
  });

  if (data.status_code && data.status_code !== 0) {
    throw new Error(data.status_msg || "获取抖音收藏失败，请重新绑定 Cookie");
  }

  const awemes = parseAwemeList(data);
  const items = awemes
    .map(awemeToFavoriteItem)
    .filter((item): item is DouyinFavoriteItem => item !== null);

  return {
    items,
    cursor: data.cursor ?? cursor,
    hasMore: Boolean(data.has_more),
  };
}

export async function fetchDouyinProfile(cookie: string) {
  const data = await signedDouyinRequest({
    url: USER_SELF_API,
    cookie,
    referer: "https://www.douyin.com/user/self",
  });
  return parseSelfProfile(data);
}

export function isDouyinLoggedIn(cookie: string): boolean {
  return cookie.includes("sessionid_ss=") || cookie.includes("sessionid=");
}
