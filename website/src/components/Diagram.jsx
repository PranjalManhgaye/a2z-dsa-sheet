import { useRef } from "react";

function ArrayFigure({ slide }) {
  const values = slide.values || [];
  const width = Math.max(520, 36 + values.length * 58);
  return (
    <svg viewBox={`0 0 ${width} 128`} role="img" aria-label={slide.caption}>
      {values.map((value, i) => {
        const x = 24 + i * 58;
        const active = slide.active?.includes(i);
        const muted = slide.muted?.includes(i);
        const inWindow =
          slide.window && i >= slide.window[0] && i <= slide.window[1];
        return (
          <g key={`${value}-${i}`}>
            <text x={x + 24} y="22" textAnchor="middle" fontSize="11" fill="#57534e">
              {slide.labels?.[i] ?? i}
            </text>
            <rect
              x={x}
              y="30"
              width="48"
              height="36"
              fill={active ? "#e7eeed" : inWindow ? "#f3f1eb" : "#fffdf8"}
              stroke={active || inWindow ? "#1d4e4e" : "#1c1917"}
              opacity={muted ? 0.45 : 1}
            />
            <text x={x + 24} y="53" textAnchor="middle" fontSize="13">
              {value}
            </text>
          </g>
        );
      })}
      {(slide.pointers || []).map((ptr) => {
        const x = 48 + ptr.index * 58;
        return (
          <g key={`${ptr.label}-${ptr.index}`}>
            <path d={`M${x} 78 V70`} stroke="#1d4e4e" />
            <text x={x} y="94" textAnchor="middle" fontSize="12" fill="#1d4e4e">
              {ptr.label}
            </text>
          </g>
        );
      })}
      {(slide.meta || []).slice(0, 1).map((line) => (
        <text key={line} x="24" y="112" fontSize="12" fill="#57534e">
          {line}
        </text>
      ))}
    </svg>
  );
}

function MatrixFigure({ slide }) {
  const grid = slide.grid || [];
  const rows = grid.length;
  const cols = grid[0]?.length || 0;
  const cell = 36;
  const width = Math.max(280, 48 + cols * cell);
  const height = 36 + rows * cell + (slide.meta?.length ? 24 : 8);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={slide.caption}>
      {grid.map((row, r) =>
        row.map((value, c) => {
          const active = slide.activeCells?.some(([ar, ac]) => ar === r && ac === c);
          return (
            <g key={`${r}-${c}`}>
              <rect
                x={24 + c * cell}
                y={16 + r * cell}
                width={cell}
                height={cell}
                fill={active ? "#e7eeed" : "#fffdf8"}
                stroke={active ? "#1d4e4e" : "#1c1917"}
              />
              <text
                x={24 + c * cell + cell / 2}
                y={16 + r * cell + 23}
                textAnchor="middle"
                fontSize="12"
              >
                {value}
              </text>
            </g>
          );
        }),
      )}
      {slide.meta?.[0] ? (
        <text x="24" y={height - 8} fontSize="12" fill="#57534e">
          {slide.meta[0]}
        </text>
      ) : null}
    </svg>
  );
}

function ListFigure({ slide }) {
  const nodes = slide.values || [];
  const width = Math.max(520, 40 + nodes.length * 92);
  return (
    <svg viewBox={`0 0 ${width} 110`} role="img" aria-label={slide.caption}>
      {nodes.map((value, i) => {
        const x = 20 + i * 92;
        const active = slide.active?.includes(i);
        return (
          <g key={`${value}-${i}`}>
            <rect
              x={x}
              y="28"
              width="58"
              height="34"
              fill={active ? "#e7eeed" : "#fffdf8"}
              stroke={active ? "#1d4e4e" : "#1c1917"}
            />
            <text x={x + 29} y="50" textAnchor="middle" fontSize="13">
              {value}
            </text>
            {i < nodes.length - 1 ? (
              <path d={`M${x + 58} 45 H${x + 92}`} stroke="#1c1917" />
            ) : (
              <text x={x + 66} y="50" fontSize="12">
                null
              </text>
            )}
          </g>
        );
      })}
      {(slide.pointers || []).map((ptr) => {
        const x = 49 + ptr.index * 92;
        return (
          <text key={ptr.label} x={x} y="84" textAnchor="middle" fontSize="12" fill="#1d4e4e">
            {ptr.label}
          </text>
        );
      })}
    </svg>
  );
}

function StackFigure({ slide }) {
  const items = slide.items || [];
  const height = Math.max(140, 40 + items.length * 30);
  return (
    <svg viewBox={`0 0 280 ${height}`} role="img" aria-label={slide.caption}>
      <text x="90" y="18" textAnchor="middle" fontSize="12">
        {slide.kind === "queue" ? "front → back" : "top"}
      </text>
      {items.map((item, i) => {
        const y = 28 + i * 30;
        return (
          <g key={`${item}-${i}`}>
            <rect
              x="50"
              y={y}
              width="80"
              height="28"
              fill={i === 0 ? "#e7eeed" : "#fffdf8"}
              stroke="#1c1917"
            />
            <text x="90" y={y + 19} textAnchor="middle" fontSize="13">
              {item}
            </text>
          </g>
        );
      })}
      {slide.meta?.[0] ? (
        <text x="150" y="48" fontSize="12" fill="#57534e">
          {slide.meta[0]}
        </text>
      ) : null}
    </svg>
  );
}

function BitsFigure({ slide }) {
  const bits = slide.bits || [];
  return (
    <svg viewBox="0 0 460 100" role="img" aria-label={slide.caption}>
      {bits.map((bit, i) => (
        <g key={i}>
          <text x={40 + i * 50} y="22" textAnchor="middle" fontSize="11" fill="#57534e">
            {bits.length - 1 - i}
          </text>
          <rect
            x={20 + i * 50}
            y="30"
            width="40"
            height="32"
            fill={slide.active?.includes(i) ? "#e7eeed" : "#fffdf8"}
            stroke="#1c1917"
          />
          <text x={40 + i * 50} y="51" textAnchor="middle" fontSize="13">
            {bit}
          </text>
        </g>
      ))}
      {slide.meta?.[0] ? (
        <text x="20" y="86" fontSize="12" fill="#57534e">
          {slide.meta[0]}
        </text>
      ) : null}
    </svg>
  );
}

function TableFigure({ slide }) {
  const rows = slide.rows || [];
  const cols = rows[0]?.length || 0;
  const cellW = 42;
  const cellH = 28;
  const width = Math.max(280, 50 + cols * cellW);
  const height = 40 + rows.length * cellH;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={slide.caption}>
      {rows.map((row, r) =>
        row.map((value, c) => {
          const active = slide.activeCells?.some(([ar, ac]) => ar === r && ac === c);
          return (
            <g key={`${r}-${c}`}>
              <rect
                x={24 + c * cellW}
                y={16 + r * cellH}
                width={cellW}
                height={cellH}
                fill={active ? "#e7eeed" : "#fffdf8"}
                stroke="#1c1917"
              />
              <text
                x={24 + c * cellW + cellW / 2}
                y={16 + r * cellH + 19}
                textAnchor="middle"
                fontSize="12"
              >
                {value}
              </text>
            </g>
          );
        }),
      )}
    </svg>
  );
}

function layoutTree(nodes) {
  const byParent = new Map();
  for (const node of nodes) {
    const key = node.parent ?? "root";
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(node);
  }
  const placed = [];
  function walk(node, depth, left, right) {
    const x = (left + right) / 2;
    const y = 28 + depth * 58;
    placed.push({ ...node, x, y });
    const children = byParent.get(node.id) || [];
    children.forEach((child, i) => {
      const span = (right - left) / children.length;
      walk(child, depth + 1, left + i * span, left + (i + 1) * span);
    });
  }
  const roots = nodes.filter((n) => n.parent == null);
  roots.forEach((root, i) => walk(root, 0, 20 + i * 240, 300 + i * 240));
  return placed;
}

function GraphFigure({ slide }) {
  const nodes = slide.kind === "tree" || slide.kind === "trie" || slide.kind === "heap"
    ? layoutTree(slide.nodes || [])
    : slide.nodes || [];
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const width = Math.max(320, ...nodes.map((n) => (n.x || 0) + 40));
  const height = Math.max(180, ...nodes.map((n) => (n.y || 0) + 40));
  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={slide.caption}>
      {(slide.edges || []).map((edge, i) => {
        const a = byId[edge.from];
        const b = byId[edge.to];
        if (!a || !b) return null;
        return (
          <g key={`${edge.from}-${edge.to}-${i}`}>
            <path d={`M${a.x} ${a.y} L${b.x} ${b.y}`} stroke="#1c1917" />
            {edge.label ? (
              <text x={(a.x + b.x) / 2 + 6} y={(a.y + b.y) / 2 - 4} fontSize="11" fill="#57534e">
                {edge.label}
              </text>
            ) : null}
          </g>
        );
      })}
      {nodes.map((node) => (
        <g key={node.id}>
          <circle
            cx={node.x}
            cy={node.y}
            r="16"
            fill={node.state === "active" || node.state === "done" ? "#e7eeed" : "#fffdf8"}
            stroke={node.state === "active" ? "#1d4e4e" : "#1c1917"}
          />
          <text x={node.x} y={node.y + 4} textAnchor="middle" fontSize="12">
            {node.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function TextFigure({ slide }) {
  return (
    <svg viewBox="0 0 520 120" role="img" aria-label={slide.caption}>
      {(slide.lines || []).map((line, i) => (
        <text key={line} x="20" y={32 + i * 22} fontSize="14">
          {line}
        </text>
      ))}
    </svg>
  );
}

function SlideFigure({ slide }) {
  if (slide.kind === "matrix" || slide.kind === "board") return <MatrixFigure slide={slide} />;
  if (slide.kind === "list") return <ListFigure slide={slide} />;
  if (slide.kind === "stack" || slide.kind === "queue") return <StackFigure slide={slide} />;
  if (slide.kind === "bits") return <BitsFigure slide={slide} />;
  if (slide.kind === "table") return <TableFigure slide={slide} />;
  if (["tree", "graph", "trie", "heap", "recursion"].includes(slide.kind)) {
    return <GraphFigure slide={slide} />;
  }
  if (slide.kind === "text") return <TextFigure slide={slide} />;
  return <ArrayFigure slide={slide} />;
}

export default function Diagram({ slides }) {
  const trackRef = useRef(null);
  const frames = slides?.length ? slides : [];

  function scrollByFrame(direction) {
    const track = trackRef.current;
    if (!track) return;
    const frame = track.querySelector(".slide-frame");
    const amount = frame ? frame.getBoundingClientRect().width : track.clientWidth;
    track.scrollBy({ left: direction * amount, behavior: "auto" });
  }

  if (!frames.length) return null;

  return (
    <section className="slideshow" aria-label="Algorithm diagrams">
      <div className="slideshow-toolbar">
        <span>
          {frames.length} figures
        </span>
        <div className="slideshow-controls">
          <button type="button" onClick={() => scrollByFrame(-1)}>
            Previous
          </button>
          <button type="button" onClick={() => scrollByFrame(1)}>
            Next
          </button>
        </div>
      </div>
      <div className="slideshow-track" ref={trackRef}>
        {frames.map((slide, index) => (
          <figure className="slide-frame" key={`${slide.caption}-${index}`}>
            <div className="slide-index">
              Figure {index + 1} of {frames.length}
            </div>
            <SlideFigure slide={slide} />
            <figcaption>{slide.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
