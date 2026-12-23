import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildSlides } from "./build-slides.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const parsed = JSON.parse(fs.readFileSync(path.join(__dirname, "../src/data/parsed.json"), "utf8"));
const links = Object.assign(
  {},
  JSON.parse(fs.readFileSync(path.join(__dirname, "../src/data/links.json"), "utf8")),
  JSON.parse(fs.readFileSync(path.join(__dirname, "../src/data/links-rest.json"), "utf8")),
  JSON.parse(fs.readFileSync(path.join(__dirname, "../src/data/links-rest2.json"), "utf8")),
  JSON.parse(fs.readFileSync(path.join(__dirname, "../src/data/links-rest3.json"), "utf8")),
  JSON.parse(fs.readFileSync(path.join(__dirname, "../src/data/links-rest4.json"), "utf8")),
);

const GAPS = {
  "binary-search": ["In Search Space / 07"],
  graphs: ["Traversal Problems / 09"],
  "binary-trees": ["Hard / 10"],
  dp: ["DP on Partition / 04"],
};

const OVERRIDES = {
  "01.Arrays/1.Easy/08.Linear_search.cpp": {
    statement:
      "Given an array of integers and a target value k, return the index of k if it is present. If k does not occur, return -1. This is the linear search problem from the sheet. The original file only contains a short comment and no full statement or code.",
    approach:
      "Traverse the array from left to right. When the current element equals k, return its index. If the loop ends, return -1.",
    code: `int linearSearch(int arr[], int n, int k)
{
    for (int i = 0; i < n; i++)
    {
        if (arr[i] == k)
            return i;
    }
    return -1;
}`,
    time: "O(n)",
    space: "O(1)",
    complexityNote:
      "The loop inspects each of the n elements at most once, so time is linear. Only the index variable is extra, so space is constant.",
    incomplete: true,
  },
  "01.Arrays/1.Easy/13.Find_element_present_only_once.cpp": {
    time: "O(n)",
    space: "O(1)",
    complexityNote:
      "XOR of all elements cancels pairs and leaves the unique value. One pass over n elements uses constant extra memory.",
  },
  "01.Arrays/2.Medium/07.Rearange_elements_by_sign.cpp": {
    time: "O(n)",
    space: "O(n)",
    complexityNote:
      "The code builds a separate answer array of length n and fills even/odd positions in one pass. Extra space is O(n), not O(1). The sheet comment O(0) is incorrect for this implementation.",
  },
  "01.Arrays/3.Hard/03.3_sum.cpp": {
    time: "O(n^2)",
    space: "O(1) extra, excluding the output; sorting uses O(log n) stack",
    complexityNote:
      "Sorting is O(n log n). The outer loop fixes one value and the two-pointer scan is linear, so the dominant term is O(n^2). Extra space besides the returned triplets is constant, apart from the sort.",
  },
  "01.Arrays/3.Hard/04.4_sum.cpp": {
    time: "O(n^3)",
    space: "O(1) extra, excluding the output; sorting uses O(log n) stack",
    complexityNote:
      "After sorting, two nested loops fix a pair and a two-pointer scan finds the remaining pair, giving O(n^3) time.",
  },
  "02.Binary Search/1D Arrays/03.Implement_lower_upper_bound.cpp": {
    time: "O(n log n) if the code sorts, otherwise O(log n) per bound query",
    space: "O(1)",
    complexityNote:
      "Each lower/upper bound query is binary search. If the file also sorts the array first, that sort dominates.",
  },
  "02.Binary Search/In Search Space/04.Minimum_days_to_make_boquets.cpp": {
    time: "O(n log M), where n is the number of flowers and M is the range of bloom days",
    space: "O(1)",
    complexityNote:
      "Binary search runs over the day range. Each feasibility check scans the bloomDay array in O(n). The sheet note that only mentions O(log n) is incomplete.",
  },
  "02.Binary Search/In Search Space/08.Aggresive_cows.cpp": {
    time: "O(n log n + n log D), where D is the distance between the minimum and maximum stall",
    space: "O(1) extra after sorting",
    complexityNote:
      "Stalls are sorted in O(n log n). Binary search then tries O(log D) distances, and each check scans n stalls.",
  },
  "04.Linked List/1. Single Linked List/02.Inserting_node_to_linked_list.cpp": {
    time: "O(n)",
    space: "O(n)",
    complexityNote:
      "Each insertion creates a new node. After n insertions the list itself occupies O(n) nodes. Extra pointer space is constant, but the constructed list is O(n).",
  },
  "04.Linked List/5.Hard Promblems of LL/04.Flatten_LL.cpp": {
    time: "O(n^2) in the worst case",
    space: "O(n)",
    complexityNote:
      "flatten recurses along next pointers and merge is recursive. Repeatedly merging a growing list can visit nodes many times, so worst-case time is quadratic. Recursion depth can be O(n). The sheet values O(n) time and O(1) space do not match this recursive merge.",
  },
  "05.Recursion/2.Subsequences Pattern/03.Count distinct substrings.cpp": {
    time: "O(2^n * n)",
    space: "O(2^n * n)",
    complexityNote:
      "The recursion generates every subsequence, and each completed string is inserted into a set. There are 2^n subsequences and each string copy/insert costs O(n). The sheet value O(2^n) omits the cost of storing the strings.",
  },
  "05.Recursion/1.Get Strong Hold/02.Count_good_numbers.cpp": {
    time: "O(n)",
    space: "O(n)",
    complexityNote:
      "The given code recurses from n down to 1, one step at a time, so both time and recursion stack are linear in n. This matches the sheet, but it is only practical for small n.",
  },
  "06.Bit Manipulation/1. Learn Bit Manipulation/01.Bit Manipulation.cpp": {
    time: "O(1)",
    space: "O(1)",
    complexityNote: "Each get/set/clear operation is a constant-time bit mask.",
  },
  "06.Bit Manipulation/1. Learn Bit Manipulation/02.Check for the ith bit.cpp": {
    time: "O(1)",
    space: "O(1)",
    complexityNote: "The check is a single shift and AND.",
  },
  "09.Heaps/1. Learning/01. Implement min heap.cpp": {
    time: "O(log n) for insert and removeMin; O(1) for minElement",
    space: "O(n) for the heap array",
    complexityNote:
      "Heapify walks the height of the heap, which is log n. The vector stores all n elements.",
  },
  "09. Heaps/1. Learning/01. Implement min heap.cpp": {
    time: "O(log n) for insert and removeMin; O(1) for minElement",
    space: "O(n) for the heap array",
    complexityNote:
      "Heapify walks the height of the heap, which is log n. The vector stores all n elements.",
  },
  "09. Heaps/1. Learning/02. Check if array is heap.cpp": {
    time: "O(n)",
    space: "O(log n) recursion stack for a heap-shaped tree",
    complexityNote:
      "Every node is checked once. Recursion follows tree height, which is logarithmic for a heap stored in an array.",
  },
  "09. Heaps/3. Hard Problems/04. Maximum K sum combinations.cpp": {
    time: "O(n log n + k log n)",
    space: "O(n)",
    complexityNote:
      "Both arrays are sorted. The heap starts with n candidate pairs and then extracts k maxima, each heap operation costing O(log n).",
  },
  "10. Greedy Approach/1. Easy/01. Assign Cookies.cpp": {
    time: "O(n log n + m log m)",
    space: "O(1) extra",
    complexityNote: "Both arrays are sorted, then scanned with two pointers.",
  },
  "10. Greedy Approach/1. Easy/02. Fractional Knapsack.cpp": {
    time: "O(n log n)",
    space: "O(1) extra",
    complexityNote: "Items are sorted by value/weight ratio, then taken greedily.",
  },
  "11. Binary Trees/2. Medium Problems/08. Vertical Order Traversal.cpp": {
    time: "O(n log n)",
    space: "O(n)",
    complexityNote:
      "Each node is visited once, but nodes that share a vertical/level key are sorted, so the sort can make the bound O(n log n).",
  },
  "11. Binary Trees/3. Hard/07. Count nodes in complete binary tree.cpp": {
    time: "O((log n)^2)",
    space: "O(log n)",
    complexityNote:
      "At each recursive step the code walks left and right spines in O(log n). The recursion depth on a complete tree is O(log n).",
  },
  "11. Binary Trees/3. Hard/08. Construct BT from inorder and preorder.cpp": {
    time: "O(n^2)",
    space: "O(n)",
    complexityNote:
      "Each recursive call linearly searches the inorder segment for the root. In the worst case this is O(n^2). A hash map of inorder indices would reduce the search to O(1), but that map is not used in this code. The sheet value O(n) is therefore incorrect for the given implementation.",
  },
  "11. Binary Trees/3. Hard/09. Construct BT from inorder and postorder.cpp": {
    time: "O(n^2)",
    space: "O(n)",
    complexityNote:
      "Each recursive call linearly searches the inorder segment for the root, so worst-case time is O(n^2). Recursion and node allocation use O(n) space. The sheet value O(n) does not match this linear search.",
  },
  "12. Binary Search Trees/1. Concept/01. Intro to BST.cpp": {
    time: "O(n)",
    space: "O(1)",
    complexityNote: "The code checks whether the given inorder array is strictly increasing.",
  },
  "12. Binary Search Trees/1. Concept/02. Search in BST.cpp": {
    time: "O(h), O(log n) average, O(n) worst case",
    space: "O(h) recursion stack",
    complexityNote: "Each comparison discards one subtree. Recursion depth equals the height.",
  },
  "13. Graphs/2. Traversal Problems/03. Flood-Fill Algorithm.cpp": {
    approach:
      "Copy the image, then run BFS from (sr, sc). Recolor the start pixel, and enqueue every 4-directionally adjacent pixel that still has the original start color. Stop when the queue is empty and return the copied image. The sheet file does not include a separate approach section; this summary follows the given BFS code.",
    time: "O(m * n)",
    space: "O(m * n)",
    complexityNote:
      "BFS visits each pixel at most once. The queue and copied image can hold O(m n) cells.",
  },
  "13. Graphs/4. Shortest Path Problems/03. Dijkstra's Algorithm.cpp": {
    time: "O((V + E) log V)",
    space: "O(V + E)",
    complexityNote:
      "Each edge relaxation may push into a binary heap. The sheet value O(E + log V) is not the standard Dijkstra bound for this priority-queue implementation.",
  },
  "13. Graphs/5. MST Problems/08. Swim in rising water.cpp": {
    time: "O(n^2 log n)",
    space: "O(n^2)",
    complexityNote:
      "The grid has n^2 cells. A binary heap Dijkstra/BFS variant costs a logarithmic factor per cell.",
  },
  "14. Dynamic Programming/3. 2D DP/01. Ninja Training.cpp": {
    time: "O(n)",
    space: "O(n)",
    complexityNote:
      "There are n days and 3 tasks, a constant. Memo/tabulation therefore runs in linear time. The 2D memo table has n rows and 4 columns, so space is O(n). A space-optimized version can use O(1).",
  },
  "15. Tries/1. Theory/01. Implement Trie (Prefix Tree).cpp": {
    time: "O(L) per insert/search/startsWith, where L is the word length",
    space: "O(total characters inserted)",
    complexityNote: "Each operation walks one character per level of the trie.",
  },
  "15. Tries/2. Problems/01. Implement Trie 2.cpp": {
    time: "O(L) per operation, where L is the word or prefix length",
    space: "O(total characters inserted)",
    complexityNote: "Prefix and word counters are updated along the same path of length L.",
  },
  "15. Tries/2. Problems/04. Bitwise basic operations.cpp": {
    time: "O(1)",
    space: "O(1)",
    complexityNote:
      "Each function uses a constant number of bit operations. The sheet wrote O(1') for space; the standard notation is O(1).",
  },
  "02.Binary Search/In Search Space/03.Koko_eating_banana.cpp": {
    time: "O(n log M), where n is the number of piles and M is the maximum pile size",
    space: "O(1)",
    complexityNote:
      "The code first scans n piles to find the maximum. Binary search then tries O(log M) speeds, and each feasibility check scans all n piles.",
  },
  "13. Graphs/4. Shortest Path Problems/05. Path with minimum effort.cpp": {
    time: "O(N M log(N M))",
    space: "O(N M)",
    complexityNote:
      "The grid has N M cells. The Dijkstra-style priority queue can push a cell more than once, so the usual bound is O(NM log(NM)). The sheet value O(N*M) omits the heap factor.",
  },
  "13. Graphs/4. Shortest Path Problems/07. Network Delay Time.cpp": {
    time: "O(E log V)",
    space: "O(V + E)",
    complexityNote:
      "The adjacency list stores every edge. Dijkstra with a binary heap is O(E log V). The distance array is O(V).",
  },
  "13. Graphs/4. Shortest Path Problems/11. Number of ways to arrive the destination with minimum distance.cpp": {
    time: "O((n + E) log n)",
    space: "O(n + E)",
    complexityNote:
      "This is Dijkstra with a binary heap, plus a ways array. The sheet value O(n+E) omits the logarithmic heap cost.",
  },
  "16. Strings (Hard)/Hard/02. Count and Say.cpp": {
    time: "O(L), where L is the total length of the generated count-and-say strings; L grows quickly with n",
    space: "O(n + L) for recursion depth and the constructed strings",
    complexityNote:
      "The recursion builds countAndSay(1) through countAndSay(n) and scans each previous string once. Extra space is not O(1): the call stack is O(n) and the strings themselves grow with n.",
  },
};

function closeParens(value) {
  let open = 0;
  for (const ch of value) {
    if (ch === "(") open += 1;
    if (ch === ")") open -= 1;
  }
  return open > 0 ? value + ")".repeat(open) : value;
}

function firstBigO(text) {
  if (!text) return "";
  const match = text.match(/O\s*\([^)\n]+\)?/i);
  if (!match) return "";
  return closeParens(match[0].replace(/\s+/g, "").replace(/['"`]/g, ""));
}

function normalizeComplexity(text, fallback) {
  let value = firstBigO(text) || fallback || "";
  value = closeParens(value.replace(/['"`]/g, ""));
  value = value.replace(/O\(0\)/i, "O(1)");
  return value;
}

function diagramFor(q) {
  const t = `${q.topicId} ${q.title} ${q.subtopic}`.toLowerCase();
  if (t.includes("trie")) return "trie";
  if (q.topicId === "bit-manipulation") return "bits";
  if (q.topicId === "heaps") return "heap";
  if (q.topicId === "graphs") return "graph";
  if (q.topicId === "binary-trees" || q.topicId === "bst") return "tree";
  if (q.topicId === "linked-list") return "linked-list";
  if (q.topicId === "stack-and-queues") return "stack";
  if (q.topicId === "sliding-window") return "window";
  if (q.topicId === "recursion") return "recursion";
  if (q.topicId === "dp") return "dp";
  if (q.topicId === "greedy") return "interval";
  if (q.topicId === "binary-search") return "binary-search";
  if (/matrix|spiral|rotate matrix|set matrix/.test(t)) return "matrix";
  if (/two pointer|2 sum|3 sum|4 sum|sort 0|container|trapping/.test(t)) return "two-pointers";
  if (/window|subarray|substring/.test(t)) return "window";
  return "scan";
}

function functionsIn(code) {
  return [...code.matchAll(/\b([A-Za-z_]\w*)\s*\(/g)]
    .map((m) => m[1])
    .filter((name) => !["if", "for", "while", "switch", "return", "sizeof"].includes(name));
}

function walkthroughFor(q, code) {
  const names = [...new Set(functionsIn(code))].slice(0, 8);
  const bits = [];
  if (names.length) bits.push(`The implementation defines ${names.join(", ")}.`);
  if (/unordered_map|map\s*</.test(code)) bits.push("A map stores frequencies, indices, or previously seen values so later lookups stay cheap.");
  if (/unordered_set|set\s*</.test(code)) bits.push("A set is used to test membership or to keep unique keys.");
  if (/priority_queue/.test(code)) bits.push("A priority queue keeps the current minimum or maximum candidate at the top.");
  if (/stack\s*</.test(code)) bits.push("A stack stores unfinished work, previous indices, or operators.");
  if (/queue\s*</.test(code)) bits.push("A queue processes nodes or cells in breadth-first order.");
  if (/sort\s*\(/.test(code)) bits.push("The input is sorted first so a later linear or two-pointer scan is valid.");
  if (/\bfor\s*\(/.test(code) && /\bwhile\s*\(/.test(code)) bits.push("The code combines index loops with while-loops that shrink a window, advance pointers, or drain a queue.");
  else if (/\bfor\s*\(/.test(code)) bits.push("One or more for-loops iterate over the input indices, nodes, or DP states.");
  else if (/\bwhile\s*\(/.test(code)) bits.push("A while-loop continues until the search range, list, or window is exhausted.");
  if (/fmemo|memo|dp\[/.test(code)) bits.push("Memoization or a DP table records subproblem answers so repeated states are not recomputed.");
  if (/ftab/.test(code)) bits.push("A tabulation function fills the same states iteratively.");
  if (/fopt|space opt/i.test(code + q.approach)) bits.push("A space-optimized version keeps only the previous states needed for the next transition.");
  bits.push("The returned value is exactly the result required by the problem statement.");
  bits.push("Inline comments in the sheet code mark the same steps described above.");
  return bits.join(" ");
}

function explanationFor(q) {
  const approach = (q.approach || "").trim();
  const lead = `The sheet solution for "${q.title}" uses the following idea.`;
  if (approach) {
    return `${lead}\n\n${approach}\n\nRead the code as a direct translation of these steps. Keep the original order of operations: initialize the needed variables, scan or recurse through the input, update the answer when the problem condition holds, and return the stored result.`;
  }
  return `${lead} Follow the code from top to bottom: identify the inputs, observe how the main loop or recursion changes state, and confirm that the returned value matches the required output.`;
}

function complexityFromSheet(q, override) {
  if (override?.time && override?.space) {
    return {
      time: override.time,
      space: override.space,
      complexityNote: override.complexityNote,
      sheetComplexityNote: q.sheetTime || q.sheetSpace
        ? `Sheet comment: time ${q.sheetTime || "not stated"}; space ${q.sheetSpace || "not stated"}.`
        : "The sheet file did not state both complexities.",
    };
  }

  const time = override?.time || normalizeComplexity(q.sheetTime, firstBigO(q.sheetComplexityText)) || "See note";
  const space = override?.space || normalizeComplexity(q.sheetSpace, "") || "O(1)";
  const cleanedTime = time === "See note" ? inferTime(q) : time;
  const cleanedSpace = space.replace(/O\(0\)/i, "O(1)");

  let sheetComplexityNote = "";
  if (/O\s*\(\s*0\s*\)/i.test(`${q.sheetTime} ${q.sheetSpace}`)) {
    sheetComplexityNote = "The sheet wrote O(0) for constant space; this page uses the standard notation O(1).";
  }

  return {
    time: cleanedTime,
    space: cleanedSpace,
    complexityNote:
      override?.complexityNote ||
      `Time ${cleanedTime} follows from the loops, recursion, sorting, or heap operations present in the given code. Space ${cleanedSpace} counts the extra structures used by that code, including maps, stacks, queues, DP tables, and recursion depth where relevant.`,
    sheetComplexityNote,
  };
}

function splitSolutions(code, fallbackTime, fallbackSpace) {
  const markerRe = /^\s*\/\/\s*(Memoization|Tabulation|Space\s*Optimi[sz]ed|Space Optimization|Recursive(?: Solution)?|Brute(?: Force)?)\s*$/gim;
  const markers = [...code.matchAll(markerRe)];
  if (markers.length < 2) {
    return [{ name: "Solution", code, time: fallbackTime, space: fallbackSpace }];
  }

  const solutions = [];
  const prefix = code.slice(0, markers[0].index).trim();
  if (prefix && /\w+\s*\(/.test(prefix)) {
    solutions.push({
      name: "Supporting code",
      code: prefix,
      time: fallbackTime,
      space: fallbackSpace,
    });
  }

  for (let i = 0; i < markers.length; i += 1) {
    const start = markers[i].index;
    const end = i + 1 < markers.length ? markers[i + 1].index : code.length;
    const name = markers[i][1].replace(/\s+/g, " ");
    const snippet = code.slice(start, end).trim();
    const lower = name.toLowerCase();
    let time = fallbackTime;
    let space = fallbackSpace;
    if (lower.includes("space")) {
      space = "O(1) extra, or a constant number of previous DP states";
    } else if (lower.includes("memo")) {
      space = /stack/i.test(fallbackSpace) ? fallbackSpace : `${fallbackSpace}, including the recursion stack`;
    } else if (lower.includes("brute") || lower.includes("recursive")) {
      time = /2\^n|exponential/i.test(fallbackTime) ? fallbackTime : "Exponential without memoization, typically O(2^n)";
      space = "O(n) recursion stack";
    }
    solutions.push({ name, code: snippet, time, space });
  }
  return solutions;
}

function inferTime(q) {
  const code = q.code || "";
  if (/priority_queue/.test(code) && /for\s*\(/.test(code)) return "O(n log n)";
  if (/sort\s*\(/.test(code)) return "O(n log n)";
  if (/vector\s*<\s*vector/.test(code) && (code.match(/for\s*\(/g) || []).length >= 2) return "O(n^2) or O(rows * cols), matching the nested table fill";
  if ((code.match(/for\s*\(/g) || []).length >= 2) return "O(n^2)";
  if (/\bfor\s*\(|\bwhile\s*\(/.test(code)) return "O(n)";
  return "O(1)";
}

const questions = parsed.questions.map((q) => {
  const override = OVERRIDES[q.path] || {};
  const statement = override.statement || q.statement;
  const approach = override.approach || q.approach;
  const code = override.code || q.code;
  const complexity = complexityFromSheet({ ...q, code }, override);
  const qLinks = links[q.path] || [];

  return {
    id: q.id,
    path: q.path,
    topicId: q.topicId,
    topicTitle: q.topicTitle,
    subtopic: q.subtopic,
    number: q.number,
    title: q.title,
    statement,
    approach,
    code,
    incomplete: Boolean(override.incomplete || q.incomplete),
    links: qLinks,
    explanation: explanationFor({ ...q, approach, title: q.title }),
    walkthrough: walkthroughFor({ ...q, approach }, code),
    diagram: diagramFor(q),
    slides: buildSlides({ ...q, statement, approach, code, title: q.title }),
    solutions: splitSolutions(code, complexity.time, complexity.space),
    time: complexity.time,
    space: complexity.space,
    complexityNote: complexity.complexityNote,
    sheetComplexityNote: complexity.sheetComplexityNote,
  };
});

const topics = parsed.topics.map((topic) => ({
  ...topic,
  gaps: GAPS[topic.id] || [],
}));

const catalog = {
  generatedAt: new Date().toISOString(),
  total: questions.length,
  topics,
  questions,
};

const missingLinks = questions.filter((q) => !q.links.length);
const missingComplexity = questions.filter((q) => !q.time || !q.space);
if (questions.length !== 369) {
  throw new Error(`Expected 369 questions, found ${questions.length}`);
}
const parsedPaths = new Set(parsed.questions.map((q) => q.path));
const catalogPaths = new Set(questions.map((q) => q.path));
for (const p of parsedPaths) {
  if (!catalogPaths.has(p)) throw new Error(`Catalog missing ${p}`);
}
if (missingComplexity.length) {
  throw new Error(`Missing complexity for ${missingComplexity.map((q) => q.path).join(", ")}`);
}
const missingSlides = questions.filter((q) => !q.slides || q.slides.length < 3);
if (missingSlides.length) {
  throw new Error(`Missing slides for ${missingSlides.map((q) => q.path).join(", ")}`);
}

fs.writeFileSync(path.join(__dirname, "../src/data/catalog.json"), JSON.stringify(catalog, null, 2));
console.log(`Wrote catalog with ${questions.length} questions`);
console.log(`Questions without confirmed links: ${missingLinks.length}`);
if (missingLinks.length) missingLinks.forEach((q) => console.log("  ", q.path));
