import { NextResponse } from "next/server";
import { z } from "zod";
import { getFamilyFromRequest, isParentAuthenticated } from "@/lib/auth";
import {
  deleteDouyinAccount,
  listDouyinAccounts,
  saveDouyinAccount,
  toDouyinAccountPublic,
} from "@/lib/douyin/account";

export async function GET(request: Request) {
  const family = await getFamilyFromRequest(request);
  if (!family) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const parentOk = await isParentAuthenticated(request, family.id);
  if (!parentOk) {
    return NextResponse.json({ error: "需要家长密码验证" }, { status: 403 });
  }

  const accounts = await listDouyinAccounts(family.id);
  return NextResponse.json({
    accounts: accounts.map(toDouyinAccountPublic),
  });
}

const bindSchema = z.object({
  cookie: z.string().min(20),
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
    const input = bindSchema.parse(body);
    const account = await saveDouyinAccount(family.id, input.cookie);

    return NextResponse.json(toDouyinAccountPublic(account));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "绑定失败";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const family = await getFamilyFromRequest(request);
  if (!family) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const parentOk = await isParentAuthenticated(request, family.id);
  if (!parentOk) {
    return NextResponse.json({ error: "需要家长密码验证" }, { status: 403 });
  }

  const accountId = new URL(request.url).searchParams.get("accountId");
  if (!accountId) {
    return NextResponse.json({ error: "缺少 accountId" }, { status: 400 });
  }

  try {
    await deleteDouyinAccount(family.id, accountId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "解绑失败";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
