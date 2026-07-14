import { NextResponse } from "next/server";
import { getFamilyFromRequest, isParentAuthenticated } from "@/lib/auth";
import { requireDouyinCookie } from "@/lib/douyin/account";
import { fetchDouyinFavorites } from "@/lib/douyin/collections";

export async function GET(request: Request) {
  const family = await getFamilyFromRequest(request);
  if (!family) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const parentOk = await isParentAuthenticated(request, family.id);
  if (!parentOk) {
    return NextResponse.json({ error: "需要家长密码验证" }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get("accountId");
    if (!accountId) {
      return NextResponse.json({ error: "缺少 accountId" }, { status: 400 });
    }

    const account = await requireDouyinCookie(family.id, accountId);
    const cursor = Number(searchParams.get("cursor") ?? "0");
    const count = Number(searchParams.get("count") ?? "20");

    const page = await fetchDouyinFavorites(account.cookie, cursor, count);
    return NextResponse.json(page);
  } catch (error) {
    const message = error instanceof Error ? error.message : "获取收藏失败";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
