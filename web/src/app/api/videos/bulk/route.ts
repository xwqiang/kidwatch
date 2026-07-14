import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getFamilyFromRequest, isParentAuthenticated } from "@/lib/auth";

const itemSchema = z.object({
  awemeId: z.string().min(1),
  title: z.string().min(1),
  coverUrl: z.string().nullable(),
  playUrl: z.string().url(),
  duration: z.number().nullable(),
  sourceUrl: z.string().url(),
});

const bulkSchema = z.object({
  items: z.array(itemSchema).min(1).max(50),
});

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
    const input = bulkSchema.parse(body);

    const existing = await db.video.findMany({
      where: {
        familyId: family.id,
        awemeId: { in: input.items.map((item) => item.awemeId) },
      },
      select: { awemeId: true },
    });
    const existingIds = new Set(existing.map((v) => v.awemeId));

    const toCreate = input.items.filter((item) => !existingIds.has(item.awemeId));
    if (toCreate.length === 0) {
      return NextResponse.json({
        videos: [],
        skipped: input.items.length,
        message: "所选视频已在播放列表中",
      });
    }

    const maxOrder = await db.video.aggregate({
      where: { familyId: family.id },
      _max: { sortOrder: true },
    });

    let sortOrder = maxOrder._max.sortOrder ?? -1;
    const videos = await db.$transaction(
      toCreate.map((item) => {
        sortOrder += 1;
        return db.video.create({
          data: {
            familyId: family.id,
            awemeId: item.awemeId,
            title: item.title,
            coverUrl: item.coverUrl,
            sourceUrl: item.sourceUrl,
            playUrl: item.playUrl,
            platform: "DOUYIN",
            duration: item.duration,
            sortOrder,
          },
        });
      }),
    );

    return NextResponse.json({
      videos,
      skipped: input.items.length - toCreate.length,
    }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "添加失败";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
