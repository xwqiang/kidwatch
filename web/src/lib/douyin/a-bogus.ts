import vm from "vm";
import "server-only";

import { readABogusSource } from "./a-bogus-path";

let cachedGenerateVm: ((params: string, userAgent: string) => string) | null =
  null;

function generateABogusVm(params: string, userAgent: string): string {
  if (!cachedGenerateVm) {
    const code = readABogusSource();
    const sandbox: {
      generateABogus?: (params: string, userAgent: string) => string;
    } = {};
    vm.createContext(sandbox);
    vm.runInContext(`${code}\ngenerateABogus = generate_a_bogus;`, sandbox);
    if (!sandbox.generateABogus) {
      throw new Error("a_bogus VM 加载失败");
    }
    cachedGenerateVm = sandbox.generateABogus;
  }
  return cachedGenerateVm(params, userAgent);
}

export async function generateABogus(
  params: string,
  userAgent: string,
): Promise<string> {
  return generateABogusVm(params, userAgent);
}
