const WORDS = [
  { word: "MEDIT", num: 1, dir: "A" },
  { word: "METODOLOGIA", num: 2, dir: "D" },
  { word: "PLANEACION", num: 3, dir: "A" },
  { word: "EVALUACION", num: 4, dir: "D" },
  { word: "EXPERIENCIAS", num: 5, dir: "A" },
  { word: "REALIDAD", num: 6, dir: "D" },
  { word: "PARTICIPACION", num: 7, dir: "A" },
  { word: "TECNOLOGIA", num: 8, dir: "D" },
  { word: "MOODLE", num: 9, dir: "A" },
  { word: "APRENDIZAJE", num: 10, dir: "D" },
  { word: "RETROALIMENTACION", num: 11, dir: "A" },
  { word: "COLABORATIVO", num: 12, dir: "A" },
  { word: "DATOS", num: 13, dir: "D" },
  { word: "CUNDINAMARCA", num: 14, dir: "A" },
  { word: "AUTONOMIA", num: 15, dir: "D" },
  { word: "GESTOR", num: 16, dir: "A" },
  { word: "PAD", num: 17, dir: "D" },
  { word: "LIBERTAD", num: 18, dir: "A" },
  { word: "INNOVACION", num: 19, dir: "D" },
  { word: "CIVILIDAD", num: 20, dir: "A" },
];

const SIZE = 45;

function cellsFor(w, r, c, dir) {
  const out = [];
  for (let i = 0; i < w.length; i++) {
    const rr = dir === "A" ? r : r + i;
    const cc = dir === "A" ? c + i : c;
    out.push({ r: rr, c: cc, ch: w[i] });
  }
  return out;
}

function buildGrid(placed) {
  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  for (const p of placed) {
    for (const { r, c, ch } of cellsFor(p.word, p.r, p.c, p.dir)) {
      if (grid[r][c] && grid[r][c] !== ch) return null;
      grid[r][c] = ch;
    }
  }
  return grid;
}

function canPlace(grid, w, r, c, dir) {
  // Check bounds for the word plus one cell buffer on each end
  if (dir === "A") {
    if (r < 1 || r >= SIZE - 1 || c < 1 || c + w.length >= SIZE) return false;
    // Check cell before and after
    if (grid[r][c - 1] !== null || (c + w.length < SIZE && grid[r][c + w.length] !== null)) return false;
  } else {
    if (c < 1 || c >= SIZE - 1 || r < 1 || r + w.length >= SIZE) return false;
    // Check cell before and after
    if (grid[r - 1][c] !== null || (r + w.length < SIZE && grid[r + w.length][c] !== null)) return false;
  }

  for (let i = 0; i < w.length; i++) {
    const rr = dir === "A" ? r : r + i;
    const cc = dir === "A" ? c + i : c;
    const ch = w[i];
    const ex = grid[rr][cc];

    // 1. Conflict check
    if (ex !== null && ex !== ch) return false;

    // 2. Adjacency check for new letters (not intersections)
    if (ex === null) {
      if (dir === "A") {
        // Horizontal word: check top and bottom neighbors
        if (grid[rr - 1][cc] !== null || grid[rr + 1][cc] !== null) return false;
      } else {
        // Vertical word: check left and right neighbors
        if (grid[rr][cc - 1] !== null || grid[rr][cc + 1] !== null) return false;
      }
    }
  }
  return true;
}

function touchesExisting(grid, w, r, c, dir) {
  let touch = false;
  for (const { r: rr, c: cc, ch } of cellsFor(w, r, c, dir)) {
    if (grid[rr][cc] === ch) touch = true;
  }
  return touch;
}

function placeNext(placed, remaining) {
  if (remaining.length === 0) return placed;
  const grid = buildGrid(placed);
  if (!grid) return null;

  const [next, ...rest] = remaining;
  const needTouch = placed.length > 0;
  const candidates = [];

  if (!needTouch) {
    const r0 = 20,
      c0 = 20;
    candidates.push({ r: r0, c: c0, dir: next.dir });
    for (let dr = -2; dr <= 2; dr++)
      for (let dc = -2; dc <= 2; dc++) candidates.push({ r: r0 + dr, c: c0 + dc, dir: next.dir });
  } else {
    for (const p of placed) {
      for (let i = 0; i < p.word.length; i++) {
        const br = p.dir === "A" ? p.r : p.r + i;
        const bc = p.dir === "A" ? p.c + i : p.c;
        const letter = p.word[i];
        if (p.dir === next.dir) continue;
        for (let j = 0; j < next.word.length; j++) {
          if (next.word[j] !== letter) continue;
          const r = next.dir === "A" ? br : br - j;
          const c = next.dir === "A" ? bc - j : bc;
          candidates.push({ r, c, dir: next.dir });
        }
      }
    }
  }

  for (const { r, c, dir } of candidates) {
    if (!canPlace(grid, next.word, r, c, dir)) continue;
    if (needTouch && !touchesExisting(grid, next.word, r, c, dir)) continue;
    const res = placeNext([...placed, { ...next, r, c, dir }], rest);
    if (res) return res;
  }
  return null;
}

function normalize(placed) {
  let minR = Infinity,
    minC = Infinity;
  for (const p of placed) {
    for (let i = 0; i < p.word.length; i++) {
      const r = p.dir === "A" ? p.r : p.r + i;
      const c = p.dir === "A" ? p.c + i : p.c;
      minR = Math.min(minR, r);
      minC = Math.min(minC, c);
    }
  }
  const dr = -minR,
    dc = -minC;
  return placed.map((p) => ({
    word: p.word,
    num: p.num,
    r: p.r + dr,
    c: p.c + dc,
    dir: p.dir,
  }));
}

const sorted = [...WORDS].sort((a, b) => b.word.length - a.word.length);
const first = sorted[0];
const rest = sorted.slice(1);

for (let batch = 0; batch < 20000; batch++) {
  const r = [...rest];
  for (let i = r.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [r[i], r[j]] = [r[j], r[i]];
  }
  const placed0 = [{ ...first, r: 22, c: 22 - Math.floor(first.word.length / 2), dir: first.dir }];
  const g0 = buildGrid(placed0);
  if (!g0) continue;
  const res = placeNext(placed0, r);
  if (res) {
    console.log(JSON.stringify(normalize(res), null, 2));
    process.exit(0);
  }
}

console.error("No layout with fixed directions");
process.exit(1);
