import { NextResponse } from "next/server";
import { z } from "zod";
import { parseVideoUrl } from "@/lib/parser";

const parseSchema = z.object({
  url: z.string().url(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = parseSchema.parse(body);
    const parsed = await parseVideoUrl(input.url);
    return NextResponse.json({ parsed });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "解析失败";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
