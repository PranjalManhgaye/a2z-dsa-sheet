function clip(values, limit = 10) {
  if (!values) return [];
  if (values.length <= limit) return values.map(String);
  return [...values.slice(0, limit - 1).map(String), "…"];
}

function firstMatch(text, regex) {
  const match = text.match(regex);
  return match ? match[1] : "";
}

function parseListLiteral(raw) {
  if (!raw) return [];
  return raw
    .replace(/^[\[{]|[\]}]$/g, "")
    .split(",")
    .map((part) => part.trim().replace(/^['"]|['"]$/g, ""))
    .filter(Boolean);
}

function parseMatrix(text) {
  const match = text.match(/\[\s*\[[^\]]+\](?:\s*,\s*\[[^\]]+\])+\s*\]/);
  if (!match) return null;
  try {
    return JSON.parse(match[0].replace(/'/g, '"'));
  } catch {
    const rows = [...match[0].matchAll(/\[([^\[\]]+)\]/g)].map((row) =>
      row[1].split(",").map((cell) => cell.trim()),
    );
    return rows.length ? rows : null;
  }
}

function parseExample(statement) {
  const text = statement || "";
  const matrix = parseMatrix(text);
  const arrayRaw =
    firstMatch(text, /(?:A|Arr|ARR|nums|arr|height|piles|stalls)\s*(?:\[\])?\s*=\s*(\[[^\]]+\]|\{[^}]+\})/i) ||
    firstMatch(text, /(\{[-\d,\s]+\}|\[[-\d,\s]+\])/);
  const listRaw =
    firstMatch(text, /head\s*=\s*(\[[^\]]+\])/i) ||
    firstMatch(text, /(\d+(?:\s*->\s*\d+)+)/);
  const stringRaw =
    firstMatch(text, /(?:s|str|haystack|needle|word)\s*=\s*"([^"]+)"/i) ||
    firstMatch(text, /"([A-Za-z0-9()[\]{}._-]+)"/);
  const output = firstMatch(text, /Output\s*:\s*([^\n]+)/i).trim();
  const numbers = [...text.matchAll(/\b(?:n|k|target|h|m)\s*=\s*(-?\d+)/gi)].map((m) => ({
    name: m[0].split("=")[0].trim(),
    value: m[1],
  }));

  let values = parseListLiteral(arrayRaw);
  if (!values.length && listRaw) {
    values = listRaw.includes("->")
      ? listRaw.split("->").map((part) => part.trim())
      : parseListLiteral(listRaw);
  }

  return {
    values,
    chars: stringRaw ? stringRaw.split("") : [],
    string: stringRaw || "",
    matrix,
    output,
    numbers,
    usedSheetExample: Boolean(values.length || stringRaw || matrix || output),
  };
}

function kindFor(q) {
  const t = `${q.topicId} ${q.title} ${q.subtopic}`.toLowerCase();
  if (t.includes("trie")) return "trie";
  if (q.topicId === "bit-manipulation") return "bits";
  if (q.topicId === "heaps") return "heap";
  if (q.topicId === "graphs") return "graph";
  if (q.topicId === "binary-trees" || q.topicId === "bst") return "tree";
  if (q.topicId === "linked-list") return "list";
  if (q.topicId === "stack-and-queues") return "stack";
  if (q.topicId === "sliding-window" || /window|substring|subarray/.test(t)) return "window";
  if (q.topicId === "recursion") return "recursion";
  if (q.topicId === "dp") return "dp";
  if (q.topicId === "greedy") return "interval";
  if (q.topicId === "binary-search") return "binary-search";
  if (/matrix|spiral|rotate matrix|set matrix/.test(t)) return "matrix";
  if (/3 sum|4 sum|two pointer|sort 0|container|trapping/.test(t)) return "two-pointers";
  if (q.topicId === "strings" || q.topicId === "strings-hard") return "chars";
  return "scan";
}

function fallbackExample(kind, title) {
  if (kind === "list") return { values: ["1", "2", "3", "4"], output: "", usedSheetExample: false };
  if (kind === "matrix") {
    return {
      matrix: [
        ["1", "2", "3"],
        ["4", "5", "6"],
        ["7", "8", "9"],
      ],
      output: "",
      usedSheetExample: false,
    };
  }
  if (kind === "chars" || kind === "window") {
    return { chars: "abcaabc".split(""), string: "abcaabc", output: "", usedSheetExample: false };
  }
  if (kind === "bits") return { values: ["13"], output: "", usedSheetExample: false };
  if (kind === "binary-search") return { values: ["1", "3", "5", "7", "9", "11"], output: "", usedSheetExample: false };
  return { values: ["4", "1", "7", "3", "9", "2"], output: "", usedSheetExample: false, title };
}

function notePrefix(example) {
  return example.usedSheetExample
    ? "Sheet example."
    : "The sheet file has no parseable example, so this figure uses a small original input for the same algorithm.";
}

function arraySlide(values, caption, extra = {}) {
  return { kind: extra.kind || "array", values: clip(values), caption, ...extra, values: clip(extra.values || values) };
}

function scanSlides(q, example) {
  const values = example.values.length ? example.values : fallbackExample("scan").values;
  const nums = values.map(Number);
  const usable = nums.every((n) => Number.isFinite(n));
  const title = q.title.toLowerCase();
  const slides = [
    arraySlide(values, `${notePrefix(example)} Input values from the problem.`),
  ];

  if (/largest/.test(title) && usable) {
    let ans = nums[0];
    slides.push(arraySlide(values, `Start with ans = ${ans}.`, { active: [0], pointers: [{ label: "i", index: 0 }], meta: [`ans = ${ans}`] }));
    const better = nums.findIndex((n, i) => i > 0 && n > ans);
    if (better > 0) {
      ans = nums[better];
      slides.push(arraySlide(values, `Index ${better} holds ${nums[better]}, so ans becomes ${ans}.`, { active: [better], pointers: [{ label: "i", index: better }], meta: [`ans = ${ans}`] }));
    }
    const max = Math.max(...nums);
    const maxIndex = nums.indexOf(max);
    slides.push(arraySlide(values, `Index ${maxIndex} holds ${max}, so ans becomes ${max}.`, { active: [maxIndex], pointers: [{ label: "i", index: maxIndex }], meta: [`ans = ${max}`] }));
    slides.push(arraySlide(values, `After the scan, return ${example.output || max}.`, { active: [maxIndex], meta: [`answer = ${example.output || max}`] }));
    return slides;
  }

  if (/linear search/.test(title)) {
    const target = "7";
    const demo = ["4", "1", "7", "3"];
    return [
      arraySlide(demo, "The sheet file is incomplete, so this figure uses a small original search example.", { meta: ["target k = 7"] }),
      arraySlide(demo, "Index 0 holds 4, which is not k.", { active: [0], pointers: [{ label: "i", index: 0 }] }),
      arraySlide(demo, "Index 2 holds 7, so the search returns 2.", { active: [2], pointers: [{ label: "i", index: 2 }], meta: ["answer = 2"] }),
    ];
  }

  slides.push(arraySlide(values, "Walk the structure from left to right and keep the running answer.", { active: [0], pointers: [{ label: "i", index: 0 }] }));
  const mid = Math.min(values.length - 1, Math.max(1, Math.floor(values.length / 2)));
  slides.push(arraySlide(values, `At index ${mid}, update the answer if the problem condition holds.`, { active: [mid], pointers: [{ label: "i", index: mid }] }));
  slides.push(arraySlide(values, example.output ? `The sheet example output is ${example.output}.` : `Finish after the last index and return the stored answer.`, { active: [values.length - 1], meta: example.output ? [`output = ${example.output}`] : [] }));
  return slides;
}

function twoPointerSlides(q, example) {
  const values = example.values.length ? example.values : ["-4", "-1", "-1", "0", "1", "2"];
  return [
    arraySlide(values, `${notePrefix(example)} Place one pointer at each end, or keep both pointers on the scan.`),
    arraySlide(values, "Compare the values at the two pointers.", { pointers: [{ label: "L", index: 0 }, { label: "R", index: values.length - 1 }], active: [0, values.length - 1] }),
    arraySlide(values, "Move the pointer that can improve the current sum, area, or partition.", { pointers: [{ label: "L", index: 1 }, { label: "R", index: values.length - 2 }], active: [1, values.length - 2] }),
    arraySlide(values, example.output ? `The sheet example output is ${example.output}.` : "Stop when the pointers meet or the required pairs are collected."),
  ];
}

function binarySearchSlides(q, example) {
  const values = example.values.length ? example.values : fallbackExample("binary-search").values;
  const mid = Math.floor((values.length - 1) / 2);
  return [
    arraySlide(values, `${notePrefix(example)} Binary search keeps a feasible range [low, high].`, { pointers: [{ label: "low", index: 0 }, { label: "high", index: values.length - 1 }] }),
    arraySlide(values, `Check mid = ${mid}.`, { active: [mid], pointers: [{ label: "low", index: 0 }, { label: "mid", index: mid }, { label: "high", index: values.length - 1 }] }),
    arraySlide(values, "Discard the half that cannot contain the answer.", { muted: values.map((_, i) => i).filter((i) => i < mid), pointers: [{ label: "low", index: mid }, { label: "high", index: values.length - 1 }] }),
    arraySlide(values, example.output ? `The sheet example output is ${example.output}.` : "The remaining index or value is the answer."),
  ];
}

function windowSlides(q, example) {
  const values = example.chars.length ? example.chars : example.values.length ? example.values : fallbackExample("window").chars;
  const right = Math.min(values.length - 1, 3);
  return [
    arraySlide(values, `${notePrefix(example)} Start with an empty or one-element window.`, { kind: example.chars.length ? "array" : "array" }),
    arraySlide(values, "Expand the right edge and record the new element.", { window: [0, right], pointers: [{ label: "L", index: 0 }, { label: "R", index: right }], active: [right] }),
    arraySlide(values, "If the constraint breaks, move the left edge until the window is valid again.", { window: [1, right], pointers: [{ label: "L", index: 1 }, { label: "R", index: right }] }),
    arraySlide(values, example.output ? `The sheet example output is ${example.output}.` : "The best valid window is the answer."),
  ];
}

function matrixSlides(q, example) {
  const grid = (example.matrix || fallbackExample("matrix").matrix).map((row) => row.map(String));
  const outputGrid = parseMatrix(example.output || "");
  return [
    { kind: "matrix", grid, caption: `${notePrefix(example)} Input matrix from the problem.` },
    { kind: "matrix", grid, activeCells: [[0, 0]], caption: "Visit cells by row, column, layer, or the rule required by the problem." },
    { kind: "matrix", grid: outputGrid ? outputGrid.map((row) => row.map(String)) : grid, activeCells: [[1, 1]], caption: example.output ? `The sheet example output is ${example.output}.` : "Write the transformed matrix or the computed value." },
  ];
}

function listSlides(q, example) {
  const values = example.values.length ? example.values : fallbackExample("list").values;
  const reversed = [...values].reverse();
  const reverse = /reverse/i.test(q.title);
  return [
    { kind: "list", values: clip(values), caption: `${notePrefix(example)} The list nodes in example order.` },
    { kind: "list", values: clip(values), active: [0], pointers: [{ label: "curr", index: 0 }], caption: "Move pointers along next links, or reconnect nodes as the algorithm requires." },
    { kind: "list", values: clip(reverse ? reversed : values), active: [0], caption: reverse ? "After reversing the links, the head is the old tail." : "The updated list or returned node is the result." },
    { kind: "list", values: clip(reverse ? reversed : values), caption: example.output ? `The sheet example output is ${example.output}.` : "Return the head of the resulting list." },
  ];
}

function stackSlides(q, example) {
  const chars = example.chars.length ? example.chars : (example.string || "()[]{}").split("");
  return [
    arraySlide(chars, `${notePrefix(example)} Read the input from left to right.`),
    { kind: "stack", items: chars.filter((ch) => "([{".includes(ch)).slice(0, 3), caption: "Push opening symbols or unfinished indices onto the stack.", meta: [`next = ${chars.find((ch) => ")]}".includes(ch)) || chars[0]}`] },
    { kind: "stack", items: chars.filter((ch) => "([{".includes(ch)).slice(0, 1), caption: "Pop when the current token closes or resolves the top of the stack." },
    { kind: "text", lines: [example.output ? `Output: ${example.output}` : "The remaining stack state decides the answer."], caption: "Return the validity, next greater value, or other required result." },
  ];
}

function treeSlides(q) {
  const nodes = [
    { id: "1", label: "1", parent: null, state: "active" },
    { id: "2", label: "2", parent: "1" },
    { id: "3", label: "3", parent: "1" },
    { id: "4", label: "4", parent: "2" },
    { id: "5", label: "5", parent: "2" },
  ];
  const edges = [
    { from: "1", to: "2" },
    { from: "1", to: "3" },
    { from: "2", to: "4" },
    { from: "2", to: "5" },
  ];
  return [
    { kind: "tree", nodes, edges, caption: "A small original tree is used to show the visit order or recursion on this problem." },
    { kind: "tree", nodes: nodes.map((n) => ({ ...n, state: n.id === "2" ? "active" : n.id === "1" ? "done" : "" })), edges, caption: "Solve or visit the left subtree, then the node, then the right subtree, according to the required order." },
    { kind: "tree", nodes: nodes.map((n) => ({ ...n, state: "done" })), edges, caption: `${q.title} returns the traversal, property, or updated tree required by the statement.` },
  ];
}

function graphSlides(q) {
  const nodes = [
    { id: "0", label: "0", x: 60, y: 80, state: "active" },
    { id: "1", label: "1", x: 150, y: 40 },
    { id: "2", label: "2", x: 150, y: 120 },
    { id: "3", label: "3", x: 250, y: 80 },
  ];
  const edges = [
    { from: "0", to: "1" },
    { from: "0", to: "2" },
    { from: "1", to: "3" },
    { from: "2", to: "3" },
  ];
  return [
    { kind: "graph", nodes, edges, caption: "A small original graph stands in when the sheet statement has no drawn example." },
    { kind: "graph", nodes: nodes.map((n) => ({ ...n, state: n.id === "0" || n.id === "1" ? "done" : n.id === "2" ? "active" : "" })), edges, caption: `${q.title}: mark visited nodes and explore neighbours with the queue, recursion, or relaxation used in the code.` },
    { kind: "graph", nodes: nodes.map((n) => ({ ...n, state: "done" })), edges, caption: "After every reachable node is processed, return the traversal, component count, or path value." },
  ];
}

function heapSlides(q, example) {
  const values = example.values.length ? example.values : ["9", "4", "7", "1", "3"];
  return [
    arraySlide(values, `${notePrefix(example)} A binary heap is stored in this array.`),
    { kind: "heap", nodes: [
      { id: "0", label: values[0], parent: null, state: "active" },
      { id: "1", label: values[1] || "4", parent: "0" },
      { id: "2", label: values[2] || "7", parent: "0" },
      { id: "3", label: values[3] || "1", parent: "1" },
    ], edges: [{ from: "0", to: "1" }, { from: "0", to: "2" }, { from: "1", to: "3" }], caption: "Index i has children 2i+1 and 2i+2. Heapify restores the parent-child order." },
    arraySlide(values, example.output ? `The sheet example output is ${example.output}.` : `${q.title} returns the heap, k-th value, or merged result.`),
  ];
}

function trieSlides() {
  const nodes = [
    { id: "r", label: "*", parent: null },
    { id: "a", label: "a", parent: "r", state: "active" },
    { id: "p", label: "p", parent: "a" },
    { id: "t", label: "t", parent: "a" },
  ];
  const edges = [
    { from: "r", to: "a", label: "a" },
    { from: "a", to: "p", label: "p" },
    { from: "a", to: "t", label: "t" },
  ];
  return [
    { kind: "trie", nodes, edges, caption: "Insert words by walking or creating one node per character." },
    { kind: "trie", nodes: nodes.map((n) => ({ ...n, state: n.id === "p" ? "active" : n.id === "a" ? "done" : "" })), edges, caption: "Search follows the same path. A missing edge means the word or prefix is absent." },
    { kind: "trie", nodes: nodes.map((n) => ({ ...n, state: "done" })), edges, caption: "startsWith succeeds when the prefix path exists, even if the last node is not a full word." },
  ];
}

function bitsSlides(q, example) {
  const n = Number(example.values[0] || example.numbers[0]?.value || 13);
  const bits = n.toString(2).padStart(8, "0").split("");
  return [
    { kind: "bits", bits, caption: `${notePrefix(example)} Binary form of ${n}.` },
    { kind: "bits", bits, active: [5], caption: "A mask such as 1 << k isolates or changes one bit." },
    { kind: "bits", bits, caption: example.output ? `The sheet example output is ${example.output}.` : `${q.title} returns the updated number or Boolean check.` },
  ];
}

function dpSlides(q, example) {
  const n = 5;
  return [
    { kind: "table", rows: [["i", "0", "1", "2", "3", "4"], ["dp", "0", "?", "?", "?", "?"]], activeCells: [[1, 1]], caption: `${q.title}: define a state for each subproblem.` },
    { kind: "table", rows: [["i", "0", "1", "2", "3", "4"], ["dp", "0", "1", "2", "3", "?"]], activeCells: [[1, 4]], caption: "Fill later states from already computed smaller states." },
    { kind: "table", rows: [["i", "0", "1", "2", "3", "4"], ["dp", "0", "1", "2", "3", "5"]], activeCells: [[1, 5]], caption: example.output ? `The sheet example output is ${example.output}.` : "The last state is the answer. Space optimization keeps only the previous states." },
    { kind: "text", lines: ["Memoization stores the same states on demand.", "Tabulation fills them in order.", "Space optimization keeps a constant number of previous values."], caption: "If the sheet file includes several versions, each version computes this same state table." },
  ];
}

function recursionSlides(q) {
  const nodes = [
    { id: "n", label: "n", parent: null, state: "active" },
    { id: "a", label: "n-1", parent: "n" },
    { id: "b", label: "choice", parent: "n" },
    { id: "c", label: "base", parent: "a" },
  ];
  const edges = [
    { from: "n", to: "a" },
    { from: "n", to: "b" },
    { from: "a", to: "c" },
  ];
  return [
    { kind: "recursion", nodes, edges, caption: `${q.title} starts from the original input and makes smaller recursive calls.` },
    { kind: "recursion", nodes: nodes.map((n) => ({ ...n, state: n.id === "a" ? "active" : n.id === "n" ? "done" : "" })), edges, caption: "Each call tries the next choice, index, or board position." },
    { kind: "recursion", nodes: nodes.map((n) => ({ ...n, state: "done" })), edges, caption: "Base cases stop the recursion and the parent call combines the returned answers." },
  ];
}

function intervalSlides(q, example) {
  const values = example.values.length ? example.values : ["1", "3", "2", "5", "8"];
  return [
    arraySlide(values, `${notePrefix(example)} Sort by the greedy key, then scan once.`),
    arraySlide(values, "Keep the current best choice, leftover capacity, or active interval.", { active: [0, 1] }),
    arraySlide(values, example.output ? `The sheet example output is ${example.output}.` : `${q.title} returns the greedy count or assignment.`),
  ];
}

function charSlides(q, example) {
  const chars = example.chars.length ? example.chars : fallbackExample("chars").chars;
  return [
    arraySlide(chars, `${notePrefix(example)} Characters of the input string.`),
    arraySlide(chars, "Scan or compare characters with the rule in the approach.", { active: [0], pointers: [{ label: "i", index: 0 }] }),
    arraySlide(chars, example.output ? `The sheet example output is ${example.output}.` : `${q.title} returns the transformed string or Boolean result.`),
  ];
}

const HAND = {
  "01.Arrays/3.Hard/03.3_sum.cpp": [
    arraySlide(["-1", "0", "1", "2", "-1", "-4"], "Sheet example input."),
    arraySlide(["-4", "-1", "-1", "0", "1", "2"], "Sort the array so two pointers can move inward.", { pointers: [{ label: "k", index: 0 }] }),
    arraySlide(["-4", "-1", "-1", "0", "1", "2"], "Fix -4, then move L and R while searching for a total of 0.", { active: [0, 1, 5], pointers: [{ label: "k", index: 0 }, { label: "L", index: 1 }, { label: "R", index: 5 }] }),
    arraySlide(["-4", "-1", "-1", "0", "1", "2"], "The triplets [-1,-1,2] and [-1,0,1] are recorded, skipping duplicates.", { meta: ["output = [[-1,-1,2],[-1,0,1]]"] }),
  ],
  "01.Arrays/2.Medium/08.Next_permutation.cpp": [
    arraySlide(["1", "2", "3"], "Sheet example input [1,2,3]."),
    arraySlide(["1", "2", "3"], "From the right, index 1 is the first place where 2 < 3.", { active: [1], pointers: [{ label: "i", index: 1 }] }),
    arraySlide(["1", "3", "2"], "Swap 2 with the next greater value 3, then reverse the suffix.", { active: [1, 2] }),
    arraySlide(["1", "3", "2"], "The next permutation is [1,3,2]."),
  ],
  "07.Stack and Queues/3. Monotonic Stack and Queue/04. Trapping Rainwater.cpp": [
    arraySlide(["0", "1", "0", "2", "1", "0", "1", "3", "2", "1", "2", "1"], "A standard elevation map is used because the sheet statement has no numeric example."),
    arraySlide(["0", "1", "0", "2", "1", "0", "1", "3", "2", "1", "2", "1"], "Left and right pointers track the highest bar seen from each side.", { pointers: [{ label: "L", index: 0 }, { label: "R", index: 11 }], active: [0, 11] }),
    arraySlide(["0", "1", "0", "2", "1", "0", "1", "3", "2", "1", "2", "1"], "Water at an index is min(leftMax, rightMax) minus the bar height.", { active: [2, 4, 5] }),
    arraySlide(["0", "1", "0", "2", "1", "0", "1", "3", "2", "1", "2", "1"], "The trapped water for this map is 6."),
  ],
  "07.Stack and Queues/4. Implementation/04. LRU Cache.cpp": [
    { kind: "list", values: ["1=1"], caption: "put(1,1) stores the first key at the most-recent end." },
    { kind: "list", values: ["2=2", "1=1"], caption: "put(2,2) adds key 2 in front of key 1." },
    { kind: "list", values: ["1=1", "2=2"], caption: "get(1) returns 1 and moves key 1 back to the front." },
    { kind: "list", values: ["3=3", "1=1"], caption: "put(3,3) evicts the least recent key 2. get(2) then returns -1." },
  ],
  "13. Graphs/4. Shortest Path Problems/03. Dijkstra's Algorithm.cpp": [
    { kind: "graph", nodes: [
      { id: "0", label: "0", x: 50, y: 80, state: "active" },
      { id: "1", label: "1", x: 150, y: 40 },
      { id: "2", label: "2", x: 150, y: 120 },
      { id: "3", label: "3", x: 260, y: 80 },
    ], edges: [
      { from: "0", to: "1", label: "4" },
      { from: "0", to: "2", label: "1" },
      { from: "2", to: "1", label: "2" },
      { from: "1", to: "3", label: "1" },
      { from: "2", to: "3", label: "5" },
    ], caption: "Start at the source with distance 0. Other distances begin as infinity." },
    { kind: "graph", nodes: [
      { id: "0", label: "0", x: 50, y: 80, state: "done" },
      { id: "1", label: "1", x: 150, y: 40 },
      { id: "2", label: "2", x: 150, y: 120, state: "active" },
      { id: "3", label: "3", x: 260, y: 80 },
    ], edges: [
      { from: "0", to: "1", label: "4" },
      { from: "0", to: "2", label: "1" },
      { from: "2", to: "1", label: "2" },
      { from: "1", to: "3", label: "1" },
      { from: "2", to: "3", label: "5" },
    ], caption: "Relax the cheapest unused node next. Node 2 gets distance 1." },
    { kind: "graph", nodes: [
      { id: "0", label: "0", x: 50, y: 80, state: "done" },
      { id: "1", label: "1", x: 150, y: 40, state: "active" },
      { id: "2", label: "2", x: 150, y: 120, state: "done" },
      { id: "3", label: "3", x: 260, y: 80 },
    ], edges: [
      { from: "0", to: "1", label: "4" },
      { from: "0", to: "2", label: "1" },
      { from: "2", to: "1", label: "2" },
      { from: "1", to: "3", label: "1" },
      { from: "2", to: "3", label: "5" },
    ], caption: "The path 0-2-1 improves node 1 from 4 to 3." },
    { kind: "text", lines: ["dist[0]=0", "dist[1]=3", "dist[2]=1", "dist[3]=4"], caption: "The priority queue finishes with the shortest distance of every node." },
  ],
  "15. Tries/1. Theory/01. Implement Trie (Prefix Tree).cpp": trieSlides(),
  "16. Strings (Hard)/Hard/03. KMP or Z string matching algo.cpp": [
    arraySlide("sadbutsad".split(""), "Sheet example: haystack = sadbutsad."),
    arraySlide("sad".split(""), "Needle = sad. Compare it with the prefix of the haystack.", { active: [0, 1, 2] }),
    arraySlide("sadbutsad".split(""), "The first three characters match, so the first occurrence is index 0.", { window: [0, 2], active: [0, 1, 2] }),
    arraySlide("sadbutsad".split(""), "A later window at index 6 also spells sad, but the problem asks for the first index.", { window: [6, 8] }),
  ],
  "05.Recursion/3.Try Out All Combos/05.N queens.cpp": [
    { kind: "board", grid: [[".", ".", ".", "."], [".", ".", ".", "."], [".", ".", ".", "."], [".", ".", ".", "."]], caption: "Sheet example: n = 4. Place one queen in each row." },
    { kind: "board", grid: [[".", "Q", ".", "."], [".", ".", ".", "."], [".", ".", ".", "."], [".", ".", ".", "."]], activeCells: [[0, 1]], caption: "Try a column, then reject it if the queen shares a column or diagonal." },
    { kind: "board", grid: [[".", "Q", ".", "."], [".", ".", ".", "Q"], ["Q", ".", ".", "."], [".", ".", "Q", "."]], activeCells: [[0, 1], [1, 3], [2, 0], [3, 2]], caption: "One valid placement is .Q.. / ...Q / Q... / ..Q." },
    { kind: "text", lines: ["The search backtracks after each finished board.", "All distinct placements are collected."], caption: "The function returns every valid board for the given n." },
  ],
  "14. Dynamic Programming/2. 1D DP/02. Frog Jump.cpp": [
    arraySlide(["10", "20", "30", "10"], "A small original height array is used to show the DP states."),
    { kind: "table", rows: [["i", "0", "1", "2", "3"], ["dp", "0", "10", "20", "20"]], activeCells: [[1, 3]], caption: "dp[i] is the minimum energy to reach stair i from stair 0." },
    { kind: "table", rows: [["i", "0", "1", "2", "3"], ["prev2", "0", "10", "20", "20"]], caption: "The space-optimized version keeps only the last two energies." },
    { kind: "text", lines: ["Answer = 20"], caption: "The frog can jump 10 to 20 to 10, or 10 to 30 to 10, both costing 20." },
  ],
  "13. Graphs/1. Learning/03. BFS.cpp": [
    { kind: "graph", nodes: [
      { id: "0", label: "0", x: 60, y: 80, state: "active" },
      { id: "1", label: "1", x: 150, y: 40 },
      { id: "2", label: "2", x: 150, y: 120 },
      { id: "3", label: "3", x: 250, y: 80 },
    ], edges: [{ from: "0", to: "1" }, { from: "0", to: "2" }, { from: "1", to: "3" }], caption: "The sheet BFS file has no drawn example, so this original graph starts at node 0." },
    { kind: "queue", items: ["0"], caption: "Push 0 and mark it visited.", meta: ["ans = []"] },
    { kind: "queue", items: ["1", "2"], caption: "Pop 0, append it, then push unvisited neighbours 1 and 2.", meta: ["ans = [0]"] },
    { kind: "text", lines: ["BFS order: 0 1 2 3"], caption: "The queue continues until every reachable node has been visited." },
  ],
};

function slidesFor(q) {
  if (HAND[q.path]) return HAND[q.path];
  const parsed = parseExample(q.statement);
  const example = parsed.usedSheetExample ? parsed : { ...fallbackExample(kindFor(q), q.title), ...parsed, usedSheetExample: false };
  const kind = kindFor(q);
  if (kind === "two-pointers") return twoPointerSlides(q, example);
  if (kind === "binary-search") return binarySearchSlides(q, example);
  if (kind === "window") return windowSlides(q, example);
  if (kind === "matrix") return matrixSlides(q, example);
  if (kind === "list") return listSlides(q, example);
  if (kind === "stack") return stackSlides(q, example);
  if (kind === "tree") return treeSlides(q);
  if (kind === "graph") return graphSlides(q);
  if (kind === "heap") return heapSlides(q, example);
  if (kind === "trie") return trieSlides();
  if (kind === "bits") return bitsSlides(q, example);
  if (kind === "dp") return dpSlides(q, example);
  if (kind === "recursion") return recursionSlides(q);
  if (kind === "interval") return intervalSlides(q, example);
  if (kind === "chars") return charSlides(q, example);
  return scanSlides(q, example);
}

export function buildSlides(q) {
  const slides = slidesFor(q).filter((slide) => slide && slide.caption);
  if (slides.length < 3) {
    slides.push({ kind: "text", lines: [q.title], caption: "Return the result required by the problem statement." });
  }
  return slides.slice(0, 6);
}
