import "server-only";

import type { DouyinAccount } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { fetchDouyinProfile, isDouyinLoggedIn } from "./collections";

export type DouyinAccountPublic = {
  id: string;
  nickname: string | null;
  avatarUrl: string | null;
  douyinUid: string;
  updatedAt: Date;
};

export function toDouyinAccountPublic(account: DouyinAccount): DouyinAccountPublic {
  return {
    id: account.id,
    nickname: account.nickname,
    avatarUrl: account.avatarUrl,
    douyinUid: account.douyinUid,
    updatedAt: account.updatedAt,
  };
}

function extractDouyinUidFromCookie(cookie: string): string | null {
  const match = cookie.match(/(?:^|;\s*)uid_tt(?:_ss)?=([^;]+)/);
  return match?.[1]?.trim() || null;
}

export async function listDouyinAccounts(familyId: string) {
  return db.douyinAccount.findMany({
    where: { familyId },
    orderBy: { createdAt: "asc" },
  });
}

export async function getDouyinAccountById(familyId: string, accountId: string) {
  return db.douyinAccount.findFirst({
    where: { id: accountId, familyId },
  });
}

export async function saveDouyinAccount(familyId: string, cookie: string) {
  const normalized = cookie.trim();
  if (!isDouyinLoggedIn(normalized)) {
    throw new Error("Cookie 无效，请确认已在浏览器登录抖音");
  }

  let nickname: string | null = null;
  let avatarUrl: string | null = null;
  let douyinUid: string | null = null;

  try {
    const profile = await fetchDouyinProfile(normalized);
    nickname = profile.nickname;
    avatarUrl = profile.avatarUrl;
    douyinUid = profile.uid;
  } catch {
    // 绑定 Cookie 优先，资料拉取失败不阻断
  }

  if (!douyinUid) {
    douyinUid = extractDouyinUidFromCookie(normalized);
  }

  if (!douyinUid) {
    throw new Error("无法识别抖音账号，请确认 Cookie 完整且已登录");
  }

  return db.douyinAccount.upsert({
    where: {
      familyId_douyinUid: { familyId, douyinUid },
    },
    create: {
      familyId,
      douyinUid,
      cookie: normalized,
      nickname,
      avatarUrl,
    },
    update: {
      cookie: normalized,
      nickname,
      avatarUrl,
    },
  });
}

export async function deleteDouyinAccount(familyId: string, accountId: string) {
  const result = await db.douyinAccount.deleteMany({
    where: { id: accountId, familyId },
  });
  if (result.count === 0) {
    throw new Error("账号不存在");
  }
}

export async function requireDouyinCookie(familyId: string, accountId: string) {
  const account = await getDouyinAccountById(familyId, accountId);
  if (!account) {
    throw new Error("请先绑定抖音账号");
  }
  return account;
}
