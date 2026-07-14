import "server-only";

import { existsSync, readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

export function findABogusPath(): string {
  const moduleDir =
    typeof __dirname !== "undefined"
      ? __dirname
      : dirname(fileURLToPath(import.meta.url));

  const candidates = [
    join(moduleDir, "a-bogus.js"),
    join(process.cwd(), "src/lib/douyin/a-bogus.js"),
    join(process.cwd(), ".next/standalone/src/lib/douyin/a-bogus.js"),
  ];

  for (const path of candidates) {
    if (existsSync(path)) return path;
  }

  throw new Error("找不到 a-bogus.js");
}

export function readABogusSource(): string {
  return readFileSync(findABogusPath(), "utf8");
}
