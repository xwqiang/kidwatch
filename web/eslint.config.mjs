import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // 播放器 / 列表切换时重置 UI 状态，后续可逐步改为 key 重置模式
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // 第三方混淆脚本，不纳入 lint
    "src/lib/douyin/a-bogus.js",
  ]),
]);

export default eslintConfig;
