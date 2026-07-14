import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createSessionToken,
  getFamilyByUsername,
  setSessionCookie,
} from "@/lib/auth";
import { verifyPassword } from "@/lib/password";

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = loginSchema.parse(body);

    const family = await getFamilyByUsername(input.username);
    if (!family) {
      return NextResponse.json({ error: "账户或密码错误" }, { status: 401 });
    }

    const valid = await verifyPassword(input.password, family.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "账户或密码错误" }, { status: 401 });
    }

    const sessionToken = createSessionToken(family.id);
    await setSessionCookie(sessionToken);

    return NextResponse.json({
      id: family.id,
      username: family.username,
      name: family.name,
      sessionToken,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: "登录失败" }, { status: 500 });
  }
}
