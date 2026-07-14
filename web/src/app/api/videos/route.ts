import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getFamilyFromRequest, isParentAuthenticated } from "@/lib/auth";
import { parseVideoUrl } from "@/lib/parser";

const createVideoSchema = z.object({
  sourceUrl: z.string().url(),
});

export async function GET(request: Request) {
  const family = await getFamilyFromRequest(request);
  if (!family) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? "PUBLISHED";

  const videos = await db.video.findMany({
    where: {
      familyId: family.id,
      status: status as "PUBLISHED" | "DRAFT" | "ARCHIVED",
    },
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
    select: {
      id: true,
      title: true,
      coverUrl: true,
      playUrl: true,
      platform: true,
      duration: true,
      status: true,
      publishedAt: true,
    },
  });

  return NextResponse.json({ videos });
}

export async function POST(request: Request) {
  const family = await getFamilyFromRequest(request);
  if (!family) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const parentOk = await isParentAuthenticated(request, family.id);
  if (!parentOk) {
    return NextResponse.json({ error: "需要家长密码验证" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const input = createVideoSchema.parse(body);

    const parsed = await parseVideoUrl(input.sourceUrl);

    const maxOrder = await db.video.aggregate({
      where: { familyId: family.id },
      _max: { sortOrder: true },
    });

    const video = await db.video.create({
      data: {
        familyId: family.id,
        title: parsed.title,
        coverUrl: parsed.coverUrl,
        sourceUrl: input.sourceUrl,
        playUrl: parsed.playUrl,
        platform: parsed.platform,
        duration: parsed.duration,
        sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
      },
    });

    return NextResponse.json({ video }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "发布失败";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
