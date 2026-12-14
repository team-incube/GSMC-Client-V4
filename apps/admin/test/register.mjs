// 테스트에서 앱 소스를 그대로 불러오도록 로더를 건다. 실행: node --import ./test/register.mjs --test ...
import { register } from "node:module";

register("./loader.mjs", import.meta.url);
