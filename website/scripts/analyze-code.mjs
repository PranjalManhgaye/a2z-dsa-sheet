import fs from "node:fs";

const data = JSON.parse(fs.readFileSync(new URL("../src/data/parsed.json", import.meta.url)));

for (const q of data.questions) {
  const code = q.code || "";
  const flags = [
    /sort\s*\(/.test(code) ? "sort" : "",
    /unordered_map|map\s*</.test(code) ? "map" : "",
    /unordered_set|set\s*</.test(code) ? "set" : "",
    /priority_queue/.test(code) ? "heap" : "",
    /vector\s*<\s*vector/.test(code) ? "2d" : "",
    /for\s*\(.*for\s*\(/s.test(code) ? "nested" : "",
    (code.match(/\bfor\s*\(/g) || []).length >= 3 ? "3loops" : "",
    /while\s*\(/.test(code) ? "while" : "",
  ]
    .filter(Boolean)
    .join(",");
  const lines = code.split("\n").length;
  console.log(
    [q.path, `T=${q.sheetTime || "-"}`, `S=${q.sheetSpace || "-"}`, `L=${lines}`, flags].join(" | "),
  );
}
