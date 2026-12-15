/**
 * 번들에 들어가는 폴백 질문 파일을 웹 배포본에서 새로 받아 둔다.
 * 앱은 실행 중에도 같은 주소에서 질문을 받아오므로, 이 파일은 "네트워크가 없을 때의 바닥"일 뿐이다.
 * 스토어 심사 없이 질문을 고치려면 웹 쪽에만 푸시하면 된다.
 */
import { writeFile } from "node:fs/promises";

const URL_ = process.env.BANK_URL ?? "https://openprojectarchive.github.io/Interview-Studio-Web/questions.json";
const OUT = "assets/questions.json";

const res = await fetch(URL_);
if (!res.ok) throw new Error(`${URL_} returned ${res.status}`);
const bank = await res.json();
if (bank.schema !== 1 || !Array.isArray(bank.questions) || bank.questions.length === 0) {
  throw new Error("unexpected shape; refusing to overwrite the bundled bank");
}
await writeFile(OUT, JSON.stringify(bank), "utf8");
console.log(`${OUT} ← ${bank.questions.length} questions (${bank.generatedAt})`);
