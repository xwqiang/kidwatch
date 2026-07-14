import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getFamilyFromRequest } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";

const updateSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  password: z.string().min(6).max(64).optional(),
  parentPassword: z.string().min(4).max(64).optional(),
  currentPassword: z.string().min(1).optional(),
});

export async function GET(request: Request) {
  const family = await getFamilyFromRequest(request);
  if (!family) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const full = await db.family.findUnique({
    where: { id: family.id },
    include: {
      _count: { select: { videos: { where: { status: "PUBLISHED" } } } },
    },
  });

  if (!full) {
    return NextResponse.json({ error: "账户不存在" }, { status: 404 });
  }

  return NextResponse.json({
    id: full.id,
    username: full.username,
    name: full.name,
    videoCount: full._count.videos,
  });
}

export async function PATCH(request: Request) {
  const family = await getFamilyFromRequest(request);
  if (!family) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const input = updateSchema.parse(body);

    if (input.password || input.parentPassword) {
      if (!input.currentPassword) {
        return NextResponse.json({ error: "修改密码需提供当前密码" }, { status: 400 });
      }
      const valid = await verifyPassword(input.currentPassword, family.passwordHash);
      if (!valid) {
        return NextResponse.json({ error: "当前密码错误" }, { status: 403 });
      }
    }

    const data: {
      name?: string;
      passwordHash?: string;
      parentPasswordHash?: string;
    } = {};

    if (input.name) data.name = input.name;
    if (input.password) data.passwordHash = await hashPassword(input.password);
    if (input.parentPassword) {
      data.parentPasswordHash = await hashPassword(input.parentPassword);
    }

    const updated = await db.family.update({
      where: { id: family.id },
      data,
    });

    return NextResponse.json({
      id: updated.id,
      username: updated.username,
      name: updated.name,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }
}
