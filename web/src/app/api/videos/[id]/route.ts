import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getFamilyFromRequest, isParentAuthenticated } from "@/lib/auth";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, context: RouteContext) {
  const family = await getFamilyFromRequest(request);
  if (!family) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const parentOk = await isParentAuthenticated(request, family.id);
  if (!parentOk) {
    return NextResponse.json({ error: "需要家长密码验证" }, { status: 403 });
  }

  const { id } = await context.params;

  const video = await db.video.findFirst({
    where: { id, familyId: family.id },
  });

  if (!video) {
    return NextResponse.json({ error: "视频不存在" }, { status: 404 });
  }

  await db.video.delete({ where: { id } });

  return NextResponse.json({ success: true });
}

export async function PATCH(request: Request, context: RouteContext) {
  const family = await getFamilyFromRequest(request);
  if (!family) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const parentOk = await isParentAuthenticated(request, family.id);
  if (!parentOk) {
    return NextResponse.json({ error: "需要家长密码验证" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();

  const video = await db.video.findFirst({
    where: { id, familyId: family.id },
  });

  if (!video) {
    return NextResponse.json({ error: "视频不存在" }, { status: 404 });
  }

  const updated = await db.video.update({
    where: { id },
    data: {
      status: body.status ?? video.status,
      title: body.title ?? video.title,
      sortOrder: body.sortOrder ?? video.sortOrder,
    },
  });

  return NextResponse.json({ video: updated });
}
