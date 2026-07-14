import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createParentToken,
  getFamilyFromRequest,
  isParentAuthenticated,
  setParentAuthCookie,
  verifyParentPassword,
} from "@/lib/auth";

const loginSchema = z.object({
  parentPassword: z.string().min(1),
});

export async function POST(request: Request) {
  const family = await getFamilyFromRequest(request);
  if (!family) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const input = loginSchema.parse(body);

    const valid = await verifyParentPassword(family.id, input.parentPassword);
    if (!valid) {
      return NextResponse.json({ error: "家长密码错误" }, { status: 403 });
    }

    const parentToken = createParentToken(family.id);
    await setParentAuthCookie(parentToken);

    return NextResponse.json({ success: true, parentToken });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: "验证失败" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const family = await getFamilyFromRequest(request);
  if (!family) {
    return NextResponse.json({ authenticated: false });
  }

  const authenticated = await isParentAuthenticated(request, family.id);
  return NextResponse.json({ authenticated });
}
