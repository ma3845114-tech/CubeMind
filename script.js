// الألوان القياسية: الأصفر (U) في الأعلى والأبيض (D) في الأسفل
const COLORS = {
  U: { name: "أصفر", hex: "#eab308" },
  R: { name: "أحمر", hex: "#ef4444" },
  F: { name: "أخضر", hex: "#22c55e" },
  D: { name: "أبيض", hex: "#ffffff" },
  L: { name: "برتقالي", hex: "#f97316" },
  B: { name: "أزرق", hex: "#3b82f6" }
};

const MOVE_NAMES_AR = {
  U: "أدِر الوجه العلوي (الأصفر) مع عقارب الساعة",
  "U'": "أدِر الوجه العلوي (الأصفر) عكس عقارب الساعة",
  U2: "أدِر الوجه العلوي (الأصفر) نصف لفة (180°)",
  D: "أدِر الوجه السفلي (الأبيض) مع عقارب الساعة",
  "D'": "أدِر الوجه السفلي (الأبيض) عكس عقارب الساعة",
  D2: "أدِر الوجه السفلي (الأبيض) نصف لفة (180°)",
  F: "أدِر الوجه الأمامي (الأخضر) مع عقارب الساعة",
  "F'": "أدِر الوجه الأمامي (الأخضر) عكس عقارب الساعة",
  F2: "أدِر الوجه الأمامي (الأخضر) نصف لفة (180°)",
  B: "أدِر الوجه الخلفي (الأزرق) مع عقارب الساعة",
  "B'": "أدِر الوجه الخلفي (الأزرق) عكس عقارب الساعة",
  B2: "أدِر الوجه الخلفي (الأزرق) نصف لفة (180°)",
  R: "أدِر الوجه الأيمن (الأحمر) مع عقارب الساعة",
  "R'": "أدِر الوجه الأيمن (الأحمر) عكس عقارب الساعة",
  R2: "أدِر الوجه الأيمن (الأحمر) نصف لفة (180°)",
  L: "أدِر الوجه الأيسر (البرتقالي) مع عقارب الساعة",
  "L'": "أدِر الوجه الأيسر (البرتقالي) عكس عقارب الساعة",
  L2: "أدِر الوجه الأيسر (البرتقالي) نصف لفة (180°)"
};

const ALL_MOVES = Object.keys(MOVE_NAMES_AR);
const INVERSE_MOVE = {
  U: "U'", "U'": "U", U2: "U2",
  D: "D'", "D'": "D", D2: "D2",
  F: "F'", "F'": "F", F2: "F2",
  B: "B'", "B'": "B", B2: "B2",
  R: "R'", "R'": "R", R2: "R2",
  L: "L'", "L'": "L", L2: "L2"
};

let selectedColor = "U";
let cube = createSolvedCube();
let historyStates = [];
let solutionMoves = [];
let currentStep = 0;
let playTimer = null;
let isAnimating = false;

let rotX = -28;
let rotY = -38;
let isDragging = false;
let dragMoved = false;
let pointerStartX = 0;
let pointerStartY = 0;

function createSolvedCube() {
  const c = {};
  for (const f of ["U", "R", "F", "D", "L", "B"]) {
    c[f] = Array(9).fill(f);
  }
  return c;
}

function cloneCube(c) {
  const copy = {};
  for (const f in c) copy[f] = [...c[f]];
  return copy;
}

function isSolved(c) {
  for (const f of ["U", "R", "F", "D", "L", "B"]) {
    if (c[f].some((s) => s !== f)) return false;
  }
  return true;
}

function rotateFaceCW(arr) {
  return [
    arr[6], arr[3], arr[0],
    arr[7], arr[4], arr[1],
    arr[8], arr[5], arr[2]
  ];
}

function applyBaseMove(c, move) {
  c[move] = rotateFaceCW(c[move]);
  let temp;
  switch (move) {
    case "U":
      temp = [c.F[0], c.F[1], c.F[2]];
      [c.F[0], c.F[1], c.F[2]] = [c.R[0], c.R[1], c.R[2]];
      [c.R[0], c.R[1], c.R[2]] = [c.B[0], c.B[1], c.B[2]];
      [c.B[0], c.B[1], c.B[2]] = [c.L[0], c.L[1], c.L[2]];
      [c.L[0], c.L[1], c.L[2]] = temp;
      break;
    case "D":
      temp = [c.F[6], c.F[7], c.F[8]];
      [c.F[6], c.F[7], c.F[8]] = [c.L[6], c.L[7], c.L[8]];
      [c.L[6], c.L[7], c.L[8]] = [c.B[6], c.B[7], c.B[8]];
      [c.B[6], c.B[7], c.B[8]] = [c.R[6], c.R[7], c.R[8]];
      [c.R[6], c.R[7], c.R[8]] = temp;
      break;
    case "F":
      temp = [c.U[6], c.U[7], c.U[8]];
      [c.U[6], c.U[7], c.U[8]] = [c.L[8], c.L[5], c.L[2]];
      [c.L[2], c.L[5], c.L[8]] = [c.D[0], c.D[1], c.D[2]];
      [c.D[0], c.D[1], c.D[2]] = [c.R[6], c.R[3], c.R[0]];
      [c.R[0], c.R[3], c.R[6]] = temp;
      break;
    case "B":
      temp = [c.U[0], c.U[1], c.U[2]];
      [c.U[0], c.U[1], c.U[2]] = [c.R[2], c.R[5], c.R[8]];
      [c.R[2], c.R[5], c.R[8]] = [c.D[8], c.D[7], c.D[6]];
      [c.D[6], c.D[7], c.D[8]] = [c.L[0], c.L[3], c.L[6]];
      [c.L[0], c.L[3], c.L[6]] = [temp[2], temp[1], temp[0]];
      break;
    case "R":
      temp = [c.U[2], c.U[5], c.U[8]];
      [c.U[2], c.U[5], c.U[8]] = [c.F[2], c.F[5], c.F[8]];
      [c.F[2], c.F[5], c.F[8]] = [c.D[2], c.D[5], c.D[8]];
      [c.D[2], c.D[5], c.D[8]] = [c.B[6], c.B[3], c.B[0]];
      [c.B[0], c.B[3], c.B[6]] = [temp[2], temp[1], temp[0]];
      break;
    case "L":
      temp = [c.U[0], c.U[3], c.U[6]];
      [c.U[0], c.U[3], c.U[6]] = [c.B[8], c.B[5], c.B[2]];
      [c.B[2], c.B[5], c.B[8]] = [c.D[6], c.D[3], c.D[0]];
      [c.D[0], c.D[3], c.D[6]] = [c.F[0], c.F[3], c.F[6]];
      [c.F[0], c.F[3], c.F[6]] = temp;
      break;
  }
}

function applyMove(c, token) {
  const base = token[0];
  const mod = token.slice(1);
  const times = mod === "'" ? 3 : mod === "2" ? 2 : 1;
  for (let i = 0; i < times; i++) applyBaseMove(c, base);
}

function applySequence(c, seqStr, log = null) {
  const tokens = seqStr.trim().split(/\s+/).filter(Boolean);
  for (const t of tokens) {
    applyMove(c, t);
    if (log) log.push(t);
  }
}

function simplifyMoves(moves) {
  const stack = [];
  for (const m of moves) {
    const face = m[0];
    const power = m.endsWith("2") ? 2 : m.endsWith("'") ? 3 : 1;
    if (stack.length && stack[stack.length - 1].face === face) {
      stack[stack.length - 1].power = (stack[stack.length - 1].power + power) % 4;
      if (stack[stack.length - 1].power === 0) stack.pop();
    } else {
      stack.push({ face, power });
    }
  }
  return stack.map(({ face, power }) =>
    power === 1 ? face : power === 2 ? face + "2" : face + "'"
  );
}

// فحص صحة الألوان والقطع قبل الحل
function validateCubeDetailed(c) {
  const counts = { U: 0, R: 0, F: 0, D: 0, L: 0, B: 0 };
  for (const f of Object.keys(counts)) {
    for (const s of c[f]) counts[s]++;
  }
  for (const [k, v] of Object.entries(counts)) {
    if (v !== 9) {
      return `اللون ${COLORS[k].name} عدد مربعاته ${v} بدلاً من 9.`;
    }
  }

  const edgeDefs = [
    ["U", 7, "F", 1], ["U", 5, "R", 1], ["U", 1, "B", 1], ["U", 3, "L", 1],
    ["D", 1, "F", 7], ["D", 5, "R", 7], ["D", 7, "B", 7], ["D", 3, "L", 7],
    ["F", 5, "R", 3], ["R", 5, "B", 3], ["B", 5, "L", 3], ["L", 5, "F", 3]
  ];
  const validEdges = new Set([
    "FU", "RU", "BU", "LU", "DF", "DR", "BD", "DL", "FR", "BR", "BL", "FL"
  ]);
  const seenEdges = new Set();
  for (const [f1, i1, f2, i2] of edgeDefs) {
    const key = [c[f1][i1], c[f2][i2]].sort().join("");
    if (!validEdges.has(key)) {
      return `حافة بألوان مستحيلة (${COLORS[c[f1][i1]].name} مع ${COLORS[c[f2][i2]].name}).`;
    }
    if (seenEdges.has(key)) {
      return `حافة (${COLORS[c[f1][i1]].name} و${COLORS[c[f2][i2]].name}) مكررة مرتين.`;
    }
    seenEdges.add(key);
  }

  const cornerDefs = [
    ["U", 8, "F", 2, "R", 0], ["U", 2, "R", 2, "B", 0],
    ["U", 0, "B", 2, "L", 0], ["U", 6, "L", 2, "F", 0],
    ["D", 2, "F", 8, "R", 6], ["D", 8, "R", 8, "B", 6],
    ["D", 6, "B", 8, "L", 6], ["D", 0, "L", 8, "F", 6]
  ];
  const validCorners = new Set([
    "FRU", "BRU", "BLU", "FLU", "DFR", "BDR", "BDL", "DFL"
  ]);
  const seenCorners = new Set();
  for (const [f1, i1, f2, i2, f3, i3] of cornerDefs) {
    const cols = [c[f1][i1], c[f2][i2], c[f3][i3]];
    const key = [...cols].sort().join("");
    if (!validCorners.has(key)) {
      return `زاوية بألوان مستحيلة (${cols.map((x) => COLORS[x].name).join(" - ")}).`;
    }
    if (seenCorners.has(key)) {
      return `زاوية (${cols.map((x) => COLORS[x].name).join(" - ")}) مكررة مرتين.`;
    }
    seenCorners.add(key);
  }

  return null;
}

// محرك الحل المضمون (Layer-by-Layer الكامل والمُحكم)
function solveCubeGuaranteed(initialCube) {
  const c = cloneCube(initialCube);
  const log = [];
  const run = (seq) => applySequence(c, seq, log);

  // 1. صليب الوجه العلوي (U)
  const crossEdges = [
    { targetFace: "F", sideIdx: 1, upIdx: 7 },
    { targetFace: "R", sideIdx: 1, upIdx: 5 },
    { targetFace: "B", sideIdx: 1, upIdx: 1 },
    { targetFace: "L", sideIdx: 1, upIdx: 3 }
  ];

  const edgePositions = [
    ["U", 7, "F", 1], ["U", 5, "R", 1], ["U", 1, "B", 1], ["U", 3, "L", 1],
    ["D", 1, "F", 7], ["D", 5, "R", 7], ["D", 7, "B", 7], ["D", 3, "L", 7],
    ["F", 5, "R", 3], ["R", 5, "B", 3], ["B", 5, "L", 3], ["L", 5, "F", 3]
  ];

  for (const edge of crossEdges) {
    let guard = 0;
    while (!(c.U[edge.upIdx] === "U" && c[edge.targetFace][edge.sideIdx] === edge.targetFace) && guard++ < 15) {
      let found = null;
      for (const [f1, i1, f2, i2] of edgePositions) {
        if ((c[f1][i1] === "U" && c[f2][i2] === edge.targetFace) ||
            (c[f2][i2] === "U" && c[f1][i1] === edge.targetFace)) {
          found = [f1, i1, f2, i2];
          break;
        }
      }
      if (!found) return { error: "تعذر إيجاد إحدى حواف الصليب العلوي." };
      const [f1, i1, f2, i2] = found;

      if (f1 === "U") {
        run({ F: "F2", R: "R2", B: "B2", L: "L2" }[f2]);
        continue;
      }
      if (f1 !== "D") {
        run({ "F-R": "R' D' R", "R-B": "B' D' B", "B-L": "L' D' L", "L-F": "F' D' F" }[`${f1}-${f2}`]);
        continue;
      }
      const order = ["F", "R", "B", "L"];
      const diff = (order.indexOf(edge.targetFace) - order.indexOf(f2) + 4) % 4;
      if (diff === 1) run("D");
      else if (diff === 2) run("D2");
      else if (diff === 3) run("D'");

      run({
        F: c.D[1] === "U" ? "F2" : "F' U' R U",
        R: c.D[5] === "U" ? "R2" : "R' U' B U",
        B: c.D[7] === "U" ? "B2" : "B' U' L U",
        L: c.D[3] === "U" ? "L2" : "L' U' F U"
      }[edge.targetFace]);
    }
  }

  // 2. زوايا الطبقة الأولى (U)
  const corners = [
    { f1: "F", f2: "R", uIdx: 8, c1: 2, c2: 0, alg: "R' D' R D" },
    { f1: "R", f2: "B", uIdx: 2, c1: 2, c2: 0, alg: "B' D' B D" },
    { f1: "B", f2: "L", uIdx: 0, c1: 2, c2: 0, alg: "L' D' L D" },
    { f1: "L", f2: "F", uIdx: 6, c1: 2, c2: 0, alg: "F' D' F D" }
  ];

  const cornerSlots = [
    { stickers: () => [c.U[8], c.F[2], c.R[0]], kick: "R' D' R D" },
    { stickers: () => [c.U[2], c.R[2], c.B[0]], kick: "B' D' B D" },
    { stickers: () => [c.U[0], c.B[2], c.L[0]], kick: "L' D' L D" },
    { stickers: () => [c.U[6], c.L[2], c.F[0]], kick: "F' D' F D" },
    { stickers: () => [c.D[2], c.F[8], c.R[6]], under: "F-R" },
    { stickers: () => [c.D[8], c.R[8], c.B[6]], under: "R-B" },
    { stickers: () => [c.D[6], c.B[8], c.L[6]], under: "B-L" },
    { stickers: () => [c.D[0], c.L[8], c.F[6]], under: "L-F" }
  ];

  for (const cr of corners) {
    let guard = 0;
    while (!(c.U[cr.uIdx] === "U" && c[cr.f1][cr.c1] === cr.f1 && c[cr.f2][cr.c2] === cr.f2) && guard++ < 15) {
      const targetSet = ["U", cr.f1, cr.f2].sort().join("");
      const slot = cornerSlots.find((s) => [...s.stickers()].sort().join("") === targetSet);
      if (!slot) return { error: "تعذر إيجاد إحدى زوايا الطبقة العلوية." };

      if (slot.kick) {
        run(slot.kick);
        continue;
      }
      const order = ["F-R", "R-B", "B-L", "L-F"];
      const diff = (order.indexOf(`${cr.f1}-${cr.f2}`) - order.indexOf(slot.under) + 4) % 4;
      if (diff === 1) run("D");
      else if (diff === 2) run("D2");
      else if (diff === 3) run("D'");

      let inner = 0;
      while (!(c.U[cr.uIdx] === "U" && c[cr.f1][cr.c1] === cr.f1) && inner++ < 8) {
        run(cr.alg);
      }
    }
  }

  // 3. الطبقة الوسطى
  const midEdges = [
    { f1: "F", f2: "R", i1: 5, i2: 3, rightAlg: "D' R' D R D F D' F'", leftAlg: "D F D' F' D' R' D R" },
    { f1: "R", f2: "B", i1: 5, i2: 3, rightAlg: "D' B' D B D R D' R'", leftAlg: "D R D' R' D' B' D B" },
    { f1: "B", f2: "L", i1: 5, i2: 3, rightAlg: "D' L' D L D B D' B'", leftAlg: "D B D' B' D' L' D L" },
    { f1: "L", f2: "F", i1: 5, i2: 3, rightAlg: "D' F' D F D L D' L'", leftAlg: "D L D' L' D' F' D F" }
  ];

  const bottomEdges = [
    { side: "F", sIdx: 7, dIdx: 1 },
    { side: "R", sIdx: 7, dIdx: 5 },
    { side: "B", sIdx: 7, dIdx: 7 },
    { side: "L", sIdx: 7, dIdx: 3 }
  ];

  for (const me of midEdges) {
    let guard = 0;
    while (!(c[me.f1][me.i1] === me.f1 && c[me.f2][me.i2] === me.f2) && guard++ < 15) {
      let bFound = bottomEdges.find(
        (be) =>
          (c[be.side][be.sIdx] === me.f1 && c.D[be.dIdx] === me.f2) ||
          (c[be.side][be.sIdx] === me.f2 && c.D[be.dIdx] === me.f1)
      );

      if (!bFound) {
        const stuck = midEdges.find(
          (other) =>
            (c[other.f1][other.i1] === me.f1 && c[other.f2][other.i2] === me.f2) ||
            (c[other.f1][other.i1] === me.f2 && c[other.f2][other.i2] === me.f1)
        );
        if (!stuck) return { error: "تعذر إيجاد إحدى قطع الطبقة الوسطى." };
        run(stuck.rightAlg);
        continue;
      }

      const frontColor = c[bFound.side][bFound.sIdx];
      const order = ["F", "R", "B", "L"];
      const diff = (order.indexOf(frontColor) - order.indexOf(bFound.side) + 4) % 4;
      if (diff === 1) run("D");
      else if (diff === 2) run("D2");
      else if (diff === 3) run("D'");

      if (frontColor === me.f1) run(me.rightAlg);
      else run(me.leftAlg);
    }
  }

  // 4. صليب الوجه السفلي (D)
  let guard = 0;
  while (!(c.D[1] === "D" && c.D[3] === "D" && c.D[5] === "D" && c.D[7] === "D") && guard++ < 8) {
    const d1 = c.D[1] === "D";
    const d5 = c.D[5] === "D";
    const d7 = c.D[7] === "D";
    const d3 = c.D[3] === "D";
    if (!d1 && !d5 && !d7 && !d3) {
      run("F L D L' D' F'");
    } else if (d3 && d5) {
      run("F L D L' D' F'");
    } else if (d1 && d7) {
      run("D F L D L' D' F'");
    } else {
      let rot = 0;
      while (!(c.D[7] === "D" && c.D[5] === "D") && rot++ < 4) run("D");
      run("F L D L' D' F'");
    }
  }
  if (!(c.D[1] === "D" && c.D[3] === "D" && c.D[5] === "D" && c.D[7] === "D")) {
    return { error: "حافة مقلوبة (Edge Flip) — المكعب مفكوك ومركب خطأ." };
  }

  // 5. توجيه زوايا الوجه السفلي (D) باستخدام Sune
  // L D L' D L D2 L' تحافظ على D[0] وتلفّ D[2], D[6], D[8]
  guard = 0;
  while (!(c.D[0] === "D" && c.D[2] === "D" && c.D[6] === "D" && c.D[8] === "D") && guard++ < 12) {
    const count = [0, 2, 6, 8].filter((i) => c.D[i] === "D").length;
    if (count === 1) {
      while (c.D[0] !== "D") run("D");
    } else if (count === 0) {
      while (c.L[8] !== "D") run("D");
    } else {
      while (c.F[6] !== "D") run("D");
    }
    run("L D L' D L D2 L'");
  }
  if (!(c.D[0] === "D" && c.D[2] === "D" && c.D[6] === "D" && c.D[8] === "D")) {
    return { error: "زاوية مفتولة (Corner Twist) — لفّ إحدى الزوايا فيزيائياً ثم أعد المحاولة." };
  }

  // 6. تبديل زوايا الطبقة الأخيرة (Aa-Perm حول D)
  // L' F L' B2 L F' L' B2 L2 تبدّل 3 زوايا وتترك زاوية D[6] (خلف-يسار) ثابتة
  guard = 0;
  while (!(c.F[6] === c.F[8] && c.R[6] === c.R[8] && c.B[6] === c.B[8] && c.L[6] === c.L[8]) && guard++ < 6) {
    for (let i = 0; i < 4; i++) {
      if (c.B[6] === c.B[8]) break;
      run("D");
    }
    run("L' F L' B2 L F' L' B2 L2");
  }

  // 7. تبديل حواف الطبقة الأخيرة (Ua-Perm حول D)
  // F2 D L R' F2 L' R D F2 تترك الحافة الخلفية B[7] ثابتة وتبدّل الثلاث الباقية
  guard = 0;
  while (!(c.F[7] === c.F[6] && c.R[7] === c.R[6] && c.B[7] === c.B[6] && c.L[7] === c.L[6]) && guard++ < 6) {
    for (let i = 0; i < 4; i++) {
      if (c.B[7] === c.B[6]) break;
      run("D");
    }
    run("F2 D L R' F2 L' R D F2");
  }

  guard = 0;
  while (c.F[7] !== "F" && guard++ < 4) run("D");

  if (!isSolved(c)) {
    return { error: "تبديل غير قانوني بين قطعتين (Parity) — راجع تلوين القطع." };
  }

  return { moves: simplifyMoves(log) };
}

// ==========================================
// بناء المكعب ثلاثي الأبعاد من 26 قطعة فعلية
// ==========================================
// خريطة ربط كل وجه من القطع الـ 26 بمؤشر المصفوفة في state
function getStickerIndex(face, x, y, z) {
  // x: -1 (L), 0, +1 (R)
  // y: -1 (U), 0, +1 (D)
  // z: +1 (F), 0, -1 (B)
  if (face === "U" && y === -1) return (z + 1) * 3 + (x + 1);
  if (face === "D" && y === 1)  return (1 - z) * 3 + (x + 1);
  if (face === "F" && z === 1)  return (y + 1) * 3 + (x + 1);
  if (face === "B" && z === -1) return (y + 1) * 3 + (1 - x);
  if (face === "R" && x === 1)  return (y + 1) * 3 + (1 - z);
  if (face === "L" && x === -1) return (y + 1) * 3 + (z + 1);
  return -1;
}

function renderCube3D(displayCube = cube, pivotInfo = null) {
  const staticEl = document.getElementById("cube-static");
  const pivotEl = document.getElementById("cube-pivot");
  staticEl.innerHTML = "";
  pivotEl.innerHTML = "";
  pivotEl.style.transition = "none";
  pivotEl.style.transform = "none";

  const step = 64;

  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue;

        const cubie = document.createElement("div");
        cubie.className = "cubie";
        cubie.style.transform = `translate3d(${x * step}px, ${y * step}px, ${z * step}px)`;

        const faces = [
          { key: "U", cls: "top",    cond: y === -1 },
          { key: "D", cls: "bottom", cond: y === 1 },
          { key: "F", cls: "front",  cond: z === 1 },
          { key: "B", cls: "back",   cond: z === -1 },
          { key: "R", cls: "right",  cond: x === 1 },
          { key: "L", cls: "left",   cond: x === -1 }
        ];

        for (const f of faces) {
          const faceDiv = document.createElement("div");
          faceDiv.className = `cubie-face ${f.cls}`;

          if (f.cond) {
            const idx = getStickerIndex(f.key, x, y, z);
            const colorKey = displayCube[f.key][idx];
            const isCenter = idx === 4;

            const sticker = document.createElement("div");
            sticker.className = "sticker" + (isCenter ? " center" : "");
            sticker.style.backgroundColor = COLORS[colorKey].hex;
            if (isCenter) sticker.textContent = f.key;

            // التلوين عند النقر المباشر
            sticker.addEventListener("click", (e) => {
              e.stopPropagation();
              if (dragMoved || isCenter || isAnimating) return;
              if (solutionMoves.length > 0) clearSolution();
              cube[f.key][idx] = selectedColor;
              renderCube3D(cube);
            });

            faceDiv.appendChild(sticker);
          }

          cubie.appendChild(faceDiv);
        }

        // تحديد هل القطعة تنتمي للطبقة المتحركة أم الثابتة
        let inPivot = false;
        if (pivotInfo) {
          const f = pivotInfo.face;
          if (f === "U" && y === -1) inPivot = true;
          if (f === "D" && y === 1)  inPivot = true;
          if (f === "F" && z === 1)  inPivot = true;
          if (f === "B" && z === -1) inPivot = true;
          if (f === "R" && x === 1)  inPivot = true;
          if (f === "L" && x === -1) inPivot = true;
        }

        if (inPivot) pivotEl.appendChild(cubie);
        else staticEl.appendChild(cubie);
      }
    }
  }
}

// تحريك دوران الطبقة ثلاثية الأبعاد فعلياً قبل الانتقال للحالة التالية
function animateLayerMove(fromState, moveToken, toState, onComplete) {
  if (isAnimating) return;
  isAnimating = true;

  const face = moveToken[0];
  const mod = moveToken.slice(1);
  const mult = mod === "'" ? -1 : mod === "2" ? 2 : 1;

  // زوايا الدوران الصحيحة في نظام CSS 3D
  const axisMap = {
    U: { axis: "Y", deg: -90 * mult },
    D: { axis: "Y", deg: 90 * mult },
    R: { axis: "X", deg: 90 * mult },
    L: { axis: "X", deg: -90 * mult },
    F: { axis: "Z", deg: 90 * mult },
    B: { axis: "Z", deg: -90 * mult }
  };

  const { axis, deg } = axisMap[face];
  renderCube3D(fromState, { face });

  const pivotEl = document.getElementById("cube-pivot");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      pivotEl.style.transition = "transform 0.42s cubic-bezier(0.25, 0.9, 0.35, 1)";
      pivotEl.style.transform = `rotate${axis}(${deg}deg)`;
    });
  });

  setTimeout(() => {
    isAnimating = false;
    renderCube3D(toState);
    if (onComplete) onComplete();
  }, 440);
}

function initPalette() {
  const paletteEl = document.getElementById("palette");
  paletteEl.innerHTML = "";
  for (const [key, info] of Object.entries(COLORS)) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "swatch" + (key === selectedColor ? " active" : "");
    btn.style.backgroundColor = info.hex;
    btn.title = info.name;
    btn.onclick = () => {
      selectedColor = key;
      document.querySelectorAll(".swatch").forEach((el) => el.classList.remove("active"));
      btn.classList.add("active");
    };
    paletteEl.appendChild(btn);
  }
}

function updateCubeTransform(smooth = false) {
  const cubeEl = document.getElementById("cube-3d");
  cubeEl.classList.toggle("smooth-view", smooth);
  cubeEl.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
}

function init3DControls() {
  const sceneEl = document.getElementById("scene");

  sceneEl.addEventListener("pointerdown", (e) => {
    isDragging = true;
    dragMoved = false;
    pointerStartX = e.clientX;
    pointerStartY = e.clientY;
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - pointerStartX;
    const dy = e.clientY - pointerStartY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) dragMoved = true;

    rotY += dx * 0.55;
    rotX -= dy * 0.55;
    rotX = Math.max(-85, Math.min(85, rotX));

    pointerStartX = e.clientX;
    pointerStartY = e.clientY;
    updateCubeTransform(false);
  });

  window.addEventListener("pointerup", () => {
    isDragging = false;
    setTimeout(() => { dragMoved = false; }, 30);
  });

  document.querySelectorAll(".chip-btn").forEach((btn) => {
    btn.onclick = () => {
      const [x, y] = btn.dataset.rot.split(",").map(Number);
      rotX = x;
      rotY = y;
      updateCubeTransform(true);
    };
  });
}

function setStatus(msg, type = "") {
  const el = document.getElementById("status");
  el.textContent = msg;
  el.className = "status " + type;
}

function stopAutoPlay() {
  if (playTimer) {
    clearInterval(playTimer);
    playTimer = null;
    document.getElementById("btn-play").textContent = "تشغيل تلقائي";
  }
}

function updateStepUI(skipRender = false) {
  const total = solutionMoves.length;
  document.getElementById("step-counter").textContent = `الخطوة ${currentStep} / ${total}`;
  document.getElementById("btn-prev").disabled = total === 0 || currentStep === 0;
  document.getElementById("btn-next").disabled = total === 0 || currentStep === total;
  document.getElementById("btn-play").disabled = total === 0;

  if (total === 0) {
    document.getElementById("current-move").textContent = "جاهز";
    document.getElementById("move-desc").textContent = "اضغط «خلط عشوائي» أو لوّن مكعبك ثم اضغط «احسب الحل».";
    if (!skipRender) renderCube3D(cube);
  } else if (currentStep === 0) {
    document.getElementById("current-move").textContent = "البداية";
    document.getElementById("move-desc").textContent = "اضغط «تشغيل تلقائي» أو «التالي» لبدء تحريك المكعب وحلّه.";
    if (!skipRender) renderCube3D(historyStates[0]);
  } else {
    const mv = solutionMoves[currentStep - 1];
    document.getElementById("current-move").textContent = mv;
    document.getElementById("move-desc").textContent = MOVE_NAMES_AR[mv] || mv;
    if (!skipRender) renderCube3D(historyStates[currentStep]);
  }

  document.querySelectorAll(".move-chip").forEach((chip, i) => {
    chip.classList.toggle("active", i + 1 === currentStep);
  });
}

function clearSolution() {
  stopAutoPlay();
  solutionMoves = [];
  historyStates = [];
  currentStep = 0;
  document.getElementById("moves-list").innerHTML = "";
  updateStepUI();
}

document.getElementById("btn-reset").onclick = () => {
  if (isAnimating) return;
  cube = createSolvedCube();
  clearSolution();
  setStatus("تمت إعادة المكعب إلى الوضع المحلول.", "ok");
};

document.getElementById("btn-scramble").onclick = () => {
  if (isAnimating) return;
  cube = createSolvedCube();
  clearSolution();
  const seq = [];
  let lastFace = "";
  for (let i = 0; i < 20; i++) {
    let pick;
    do {
      pick = ALL_MOVES[Math.floor(Math.random() * ALL_MOVES.length)];
    } while (pick[0] === lastFace);
    lastFace = pick[0];
    seq.push(pick);
  }
  applySequence(cube, seq.join(" "));
  renderCube3D(cube);
  setStatus("تم خلط المكعب عشوائياً. اضغط «احسب الحل» الآن.", "ok");
};

document.getElementById("btn-solve").onclick = () => {
  if (isAnimating) return;
  stopAutoPlay();

  const validationError = validateCubeDetailed(cube);
  if (validationError) {
    setStatus(validationError, "error");
    return;
  }
  if (isSolved(cube)) {
    setStatus("المكعب محلول بالفعل!", "ok");
    clearSolution();
    return;
  }

  const result = solveCubeGuaranteed(cube);
  if (result.error) {
    setStatus(result.error, "error");
    return;
  }

  const moves = result.moves;
  solutionMoves = moves;
  historyStates = [cloneCube(cube)];
  const temp = cloneCube(cube);
  for (const mv of moves) {
    applyMove(temp, mv);
    historyStates.push(cloneCube(temp));
  }
  currentStep = 0;

  const listEl = document.getElementById("moves-list");
  listEl.innerHTML = "";
  moves.forEach((mv, idx) => {
    const chip = document.createElement("span");
    chip.className = "move-chip";
    chip.textContent = mv;
    chip.onclick = () => {
      if (isAnimating) return;
      stopAutoPlay();
      currentStep = idx + 1;
      updateStepUI();
    };
    listEl.appendChild(chip);
  });

  setStatus(`تم إيجاد الحل في ${moves.length} خطوة! اضغط «تشغيل تلقائي».`, "ok");
  updateStepUI();
};

function stepForward(onDone) {
  if (isAnimating || currentStep >= solutionMoves.length) return;
  const fromState = historyStates[currentStep];
  const mv = solutionMoves[currentStep];
  const toState = historyStates[currentStep + 1];
  currentStep++;
  updateStepUI(true);
  animateLayerMove(fromState, mv, toState, onDone);
}

function stepBackward() {
  if (isAnimating || currentStep <= 0) return;
  const fromState = historyStates[currentStep];
  const mv = INVERSE_MOVE[solutionMoves[currentStep - 1]];
  const toState = historyStates[currentStep - 1];
  currentStep--;
  updateStepUI(true);
  animateLayerMove(fromState, mv, toState);
}

document.getElementById("btn-prev").onclick = () => {
  stopAutoPlay();
  stepBackward();
};

document.getElementById("btn-next").onclick = () => {
  stopAutoPlay();
  stepForward();
};

document.getElementById("btn-play").onclick = () => {
  if (playTimer) {
    stopAutoPlay();
    return;
  }
  if (currentStep >= solutionMoves.length) {
    currentStep = 0;
    updateStepUI();
  }
  document.getElementById("btn-play").textContent = "إيقاف مؤقت";

  const playNext = () => {
    if (currentStep < solutionMoves.length) {
      stepForward(() => {
        if (playTimer) {
          playTimer = setTimeout(playNext, 260);
        }
      });
    } else {
      stopAutoPlay();
    }
  };
  playTimer = setTimeout(playNext, 100);
};

// تشغيل مبدئي
initPalette();
renderCube3D(cube);
init3DControls();
