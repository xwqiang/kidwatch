import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import {
  createSessionToken,
  getFamilyByUsername,
  setSessionCookie,
} from "@/lib/auth";
import { hashPassword } from "@/lib/password";

const registerSchema = z.object({
  username: z
    .string()
    .min(3)
    .max(32)
    .regex(/^[a-zA-Z0-9_]+$/, "账户名只能包含字母、数字和下划线"),
  password: z.string().min(6).max(64),
  parentPassword: z.string().min(4).max(64),
  name: z.string().min(1).max(50).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = registerSchema.parse(body);

    const existing = await getFamilyByUsername(input.username);
    if (existing) {
      return NextResponse.json({ error: "账户名已被使用" }, { status: 409 });
    }

    const [passwordHash, parentPasswordHash] = await Promise.all([
      hashPassword(input.password),
      hashPassword(input.parentPassword),
    ]);

    const family = await db.family.create({
      data: {
        username: input.username,
        passwordHash,
        parentPasswordHash,
        name: input.name ?? "我的家庭",
      },
    });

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
    return NextResponse.json({ error: "注册失败" }, { status: 500 });
  }
}
