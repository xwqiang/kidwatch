import { NextResponse } from "next/server";
import { getFamilyFromRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { DOUYIN_REFERER, DOUYIN_USER_AGENT } from "@/lib/douyin/constants";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  const family = await getFamilyFromRequest(request);
  if (!family) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const { id } = await context.params;
  const video = await db.video.findFirst({
    where: { id, familyId: family.id },
    select: { playUrl: true },
  });

  if (!video) {
    return NextResponse.json({ error: "视频不存在" }, { status: 404 });
  }

  const range = request.headers.get("range");
  const upstream = await fetch(video.playUrl, {
    headers: {
      "User-Agent": DOUYIN_USER_AGENT,
      Referer: DOUYIN_REFERER,
      ...(range ? { Range: range } : {}),
    },
    redirect: "follow",
  });

  if (!upstream.ok && upstream.status !== 206) {
    return NextResponse.json(
      { error: "视频源暂时不可用，请重新导入该视频" },
      { status: 502 },
    );
  }

  const headers = new Headers();
  for (const name of [
    "content-type",
    "content-length",
    "content-range",
    "accept-ranges",
  ]) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  if (!headers.has("content-type")) {
    headers.set("content-type", "video/mp4");
  }
  if (!headers.has("accept-ranges")) {
    headers.set("accept-ranges", "bytes");
  }
  headers.set("cache-control", "private, max-age=3600");

  return new NextResponse(upstream.body, {
    status: upstream.status,
    headers,
  });
}
