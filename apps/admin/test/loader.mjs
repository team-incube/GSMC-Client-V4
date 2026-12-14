// Next.js가 빌드 때 해 주는 일 중 테스트에 필요한 것만 한다.
// - `@/` 별칭을 src로 바꾸고, 확장자 없는 import를 .ts/.tsx/index로 찾는다.
// - node_modules 밖의 .ts/.tsx를 TypeScript로 변환한다(@repo/* 패키지의 TSX 포함).
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const SRC_URL = new URL("../src/", import.meta.url);
const SUFFIXES = [".ts", ".tsx", ".js", "/index.ts", "/index.tsx", "/index.js"];
const NOT_FOUND = new Set(["ERR_MODULE_NOT_FOUND", "ERR_UNSUPPORTED_DIR_IMPORT"]);

export async function resolve(specifier, context, nextResolve) {
  const target = specifier.startsWith("@/") ? new URL(specifier.slice(2), SRC_URL).href : specifier;
  try {
    return await nextResolve(target, context);
  } catch (error) {
    if (!NOT_FOUND.has(error.code)) throw error;
    for (const suffix of SUFFIXES) {
      try {
        return await nextResolve(target + suffix, context);
      } catch {
        // 다음 후보를 찾는다.
      }
    }
    throw error;
  }
}

export async function load(url, context, nextLoad) {
  if (!/\.tsx?$/.test(url) || url.includes("/node_modules/")) return nextLoad(url, context);
  const fileName = fileURLToPath(url);
  const { outputText } = ts.transpileModule(await readFile(fileName, "utf8"), {
    fileName,
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  });
  return { format: "module", source: outputText, shortCircuit: true };
}

