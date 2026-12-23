import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");
const OUT = path.resolve(__dirname, "../src/data/parsed.json");

const TOPIC_META = {
  "01.Arrays": { id: "arrays", title: "Arrays", order: 1 },
  "02.Binary Search": { id: "binary-search", title: "Binary Search", order: 2 },
  "03.Strings": { id: "strings", title: "Strings", order: 3 },
  "04.Linked List": { id: "linked-list", title: "Linked List", order: 4 },
  "05.Recursion": { id: "recursion", title: "Recursion", order: 5 },
  "06.Bit Manipulation": { id: "bit-manipulation", title: "Bit Manipulation", order: 6 },
  "07.Stack and Queues": { id: "stack-and-queues", title: "Stack and Queues", order: 7 },
  "08. Sliding Window": { id: "sliding-window", title: "Sliding Window", order: 8 },
  "09. Heaps": { id: "heaps", title: "Heaps", order: 9 },
  "10. Greedy Approach": { id: "greedy", title: "Greedy Approach", order: 10 },
  "11. Binary Trees": { id: "binary-trees", title: "Binary Trees", order: 11 },
  "12. Binary Search Trees": { id: "bst", title: "Binary Search Trees", order: 12 },
  "13. Graphs": { id: "graphs", title: "Graphs", order: 13 },
  "14. Dynamic Programming": { id: "dp", title: "Dynamic Programming", order: 14 },
  "15. Tries": { id: "tries", title: "Tries", order: 15 },
  "16. Strings (Hard)": { id: "strings-hard", title: "Strings (Hard)", order: 16 },
};

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "website" || entry.name === "node_modules") continue;
      walk(full, acc);
    } else if (entry.name.endsWith(".cpp")) {
      acc.push(full);
    }
  }
  return acc;
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function cleanComment(text) {
  return text
    .replace(/^\s*\/\*+/, "")
    .replace(/\*+\/\s*$/, "")
    .split("\n")
    .map((line) =>
      line
        .replace(/^\s*\*+\s?/, "")
        .replace(/^\s*\/\/\s?/, "")
        .replace(/\*\*/g, ""),
    )
    .join("\n")
    .trim();
}

function extractCommentsAndCode(source) {
  const comments = [];
  let code = "";
  let i = 0;
  let seenCode = false;
  const sectionComment = /^(question|quesiton|problem|approach|aproach|approcach|code|complexity|time complexity|space complexity|explanation)\b/i;
  while (i < source.length) {
    if (source[i] === "/" && source[i + 1] === "*") {
      const end = source.indexOf("*/", i + 2);
      const block = end === -1 ? source.slice(i) : source.slice(i, end + 2);
      comments.push(cleanComment(block));
      i = end === -1 ? source.length : end + 2;
      continue;
    }
    if (source[i] === "/" && source[i + 1] === "/") {
      const end = source.indexOf("\n", i);
      const line = end === -1 ? source.slice(i) : source.slice(i, end);
      const cleaned = cleanComment(line);
      comments.push(cleaned);
      const solutionLabel = /^(memoization|tabulation|space\s*optimi[sz]ed|space optimization|recursive(?: solution)?|brute(?: force)?)\b/i.test(cleaned);
      const keepInCode = !sectionComment.test(cleaned) && (seenCode || solutionLabel);
      if (keepInCode) code += end === -1 ? line : `${line}\n`;
      i = end === -1 ? source.length : end + 1;
      continue;
    }
    if (!/\s/.test(source[i])) seenCode = true;
    code += source[i];
    i += 1;
  }
  return {
    comments: comments.filter(Boolean),
    code: code.replace(/^\s*QUESTION\s*[:.\-]*\s*/i, "").replace(/\n{3,}/g, "\n\n").trim(),
  };
}

function sectionize(commentText) {
  const text = commentText.replace(/\r/g, "");
  const markers = [
    { key: "question", re: /(?:^|\n)\s*(?:question|quesiton|problem)\s*[:.\-]*\s*/i },
    { key: "approach", re: /(?:^|\n)\s*(?:(?:approach|aproach|approcach)\s*[:.\-]*|the approach to solving this problem is as follows:?)\s*/i },
    { key: "code", re: /(?:^|\n)\s*code\s*[:.\-]*\s*/i },
    { key: "complexity", re: /(?:^|\n)\s*(?:complexity analysis|complexity|time complexity|space complexity)\s*[:.\-]*\s*/i },
  ];

  const hits = [];
  for (const marker of markers) {
    const match = marker.re.exec(text);
    if (match) hits.push({ key: marker.key, index: match.index, length: match[0].length });
  }
  hits.sort((a, b) => a.index - b.index);

  const sections = { question: "", approach: "", complexity: "", other: "" };
  if (!hits.length) {
    sections.other = text.trim();
    return sections;
  }

  if (hits[0].index > 0) {
    sections.other = text.slice(0, hits[0].index).trim();
  }

  for (let i = 0; i < hits.length; i += 1) {
    const start = hits[i].index + hits[i].length;
    const end = i + 1 < hits.length ? hits[i + 1].index : text.length;
    const body = text.slice(start, end).trim();
    if (hits[i].key === "code") continue;
    if (hits[i].key === "complexity") {
      sections.complexity = [sections.complexity, body].filter(Boolean).join("\n");
    } else if (!sections[hits[i].key]) {
      sections[hits[i].key] = body;
    } else {
      sections[hits[i].key] += `\n\n${body}`;
    }
  }
  return sections;
}

function extractComplexity(allText) {
  const timeMatch = allText.match(/time\s*complexity\s*[:\-=]*\s*([^\n]+)/i);
  const spaceMatch = allText.match(/space\s*complexity\s*[:\-=]*\s*([^\n]+)/i);
  return {
    time: timeMatch ? timeMatch[1].replace(/^[\s:=\-]+/, "").trim() : "",
    space: spaceMatch ? spaceMatch[1].replace(/^[\s:=\-]+/, "").trim() : "",
  };
}

function titleFromFilename(filename) {
  return filename
    .replace(/\.cpp$/i, "")
    .replace(/^\d+\.\s*/, "")
    .replace(/[_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function numberFromFilename(filename) {
  const match = filename.match(/^(\d+)/);
  return match ? Number(match[1]) : 0;
}

function parseFile(fullPath) {
  const rel = path.relative(ROOT, fullPath).replaceAll("\\", "/");
  const parts = rel.split("/");
  const topicFolder = parts[0];
  const subtopic = parts.length > 2 ? parts[1] : "Problems";
  const filename = parts[parts.length - 1];
  const source = fs.readFileSync(fullPath, "utf8");
  const { comments, code } = extractCommentsAndCode(source);
  const joined = comments.join("\n\n");
  const sections = { question: "", approach: "", complexity: "", other: "" };
  for (const comment of comments) {
    const part = sectionize(comment);
    if (part.question) sections.question = [sections.question, part.question].filter(Boolean).join("\n\n");
    if (part.approach) sections.approach = [sections.approach, part.approach].filter(Boolean).join("\n\n");
    if (part.complexity) sections.complexity = [sections.complexity, part.complexity].filter(Boolean).join("\n\n");
    if (part.other) sections.other = [sections.other, part.other].filter(Boolean).join("\n\n");
    const hasExampleBlock = /(?:^|\n)\s*(?:example|input|output)\s*[:.\-]*/i.test(comment);
    if (!part.approach && !hasExampleBlock && /(?:^|\n)\s*explanation\s*[:.\-]*\s*/i.test(comment)) {
      const expl = comment.split(/(?:^|\n)\s*explanation\s*[:.\-]*\s*/i).pop() || "";
      const cleaned = expl.split(/(?:^|\n)\s*(?:complexity analysis|complexity|time complexity|space complexity|code)\s*[:.\-]*\s*/i)[0].trim();
      const looksLikeApproach =
        /^[-*\d]/.test(cleaned) ||
        cleaned.split("\n").filter(Boolean).length >= 3 ||
        /\b(we |the approach|initialize|traverse)\b/i.test(cleaned);
      if (cleaned && looksLikeApproach) {
        sections.approach = [sections.approach, cleaned].filter(Boolean).join("\n\n");
      }
    }
  }
  if (!sections.question && !sections.approach) {
    const fallback = sectionize(joined);
    sections.question = fallback.question;
    sections.approach = fallback.approach;
    sections.complexity = fallback.complexity || sections.complexity;
    sections.other = fallback.other;
  }
  const complexity = extractComplexity(joined);
  const topic = TOPIC_META[topicFolder] || {
    id: slugify(topicFolder),
    title: topicFolder.replace(/^\d+\.\s*/, ""),
    order: 99,
  };

  const title = titleFromFilename(filename);
  const incomplete = !(sections.question || sections.other) || !code;

  return {
    id: `${topic.id}-${slugify(subtopic)}-${slugify(title)}`,
    path: rel,
    topicId: topic.id,
    topicTitle: topic.title,
    topicOrder: topic.order,
    subtopic,
    number: numberFromFilename(filename),
    title,
    statement: sections.question || sections.other || "",
    approach: sections.approach || "",
    sheetComplexityText: sections.complexity || "",
    sheetTime: complexity.time,
    sheetSpace: complexity.space,
    code,
    source,
    incomplete,
  };
}

const files = walk(ROOT).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
const questions = files.map(parseFile);

const topicsMap = new Map();
for (const q of questions) {
  if (!topicsMap.has(q.topicId)) {
    topicsMap.set(q.topicId, {
      id: q.topicId,
      title: q.topicTitle,
      order: q.topicOrder,
      subtopics: new Map(),
    });
  }
  const topic = topicsMap.get(q.topicId);
  if (!topic.subtopics.has(q.subtopic)) topic.subtopics.set(q.subtopic, []);
  topic.subtopics.get(q.subtopic).push(q.id);
}

const topics = [...topicsMap.values()]
  .sort((a, b) => a.order - b.order)
  .map((topic) => ({
    id: topic.id,
    title: topic.title,
    order: topic.order,
    count: [...topic.subtopics.values()].reduce((n, ids) => n + ids.length, 0),
    subtopics: [...topic.subtopics.entries()].map(([name, ids]) => ({ name, ids })),
  }));

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(
  OUT,
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      total: questions.length,
      topics,
      questions,
    },
    null,
    2,
  ),
);

console.log(`Parsed ${questions.length} files -> ${path.relative(process.cwd(), OUT)}`);
const missingQuestion = questions.filter((q) => !q.statement).length;
const missingCode = questions.filter((q) => !q.code).length;
const missingTime = questions.filter((q) => !q.sheetTime).length;
console.log(`Missing statement: ${missingQuestion}, missing code: ${missingCode}, missing time: ${missingTime}`);
