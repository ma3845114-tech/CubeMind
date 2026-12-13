// تعريف الألوان والأوجه القياسية
const COLORS = {
  U: { name: "أبيض", hex: "#ffffff" },
  R: { name: "أحمر", hex: "#ef4444" },
  F: { name: "أخضر", hex: "#22c55e" },
  D: { name: "أصفر", hex: "#eab308" },
  L: { name: "برتقالي", hex: "#f97316" },
  B: { name: "أزرق", hex: "#3b82f6" }
};

// ترتيب عرض الشبكة (4 أعمدة × 3 صفوف)
const NET_LAYOUT = [
  null, "U", null, null,
  "L",  "F", "R",  "B",
  null, "D", null, null
];

const MOVE_NAMES_AR = {
  U: "أدِر الوجه العلوي (الأبيض) مع عقارب الساعة",
  "U'": "أدِر الوجه العلوي (الأبيض) عكس عقارب الساعة",
  U2: "أدِر الوجه العلوي (الأبيض) نصف لفة (180°)",
  D: "أدِر الوجه السفلي (الأصفر) مع عقارب الساعة",
  "D'": "أدِر الوجه السفلي (الأصفر) عكس عقارب الساعة",
  D2: "أدِر الوجه السفلي (الأصفر) نصف لفة (180°)",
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

let selectedColor = "U";
let cube = createSolvedCube();
let historyStates = [];
let solutionMoves = [];
let currentStep = 0;
let playTimer = null;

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

// تدوير وجه واحد 90 درجة مع عقارب الساعة
function rotateFaceCW(arr) {
  return [
    arr[6], arr[3], arr[0],
    arr[7], arr[4], arr[1],
    arr[8], arr[5], arr[2]
  ];
}

// تنفيذ حركة أساسية واحدة (U, D, F, B, R, L)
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

// تبسيط الحركات المتتالية من نفس الوجه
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

// التحقق من صحة عدد الألوان (9 لكل لون)
function validateColors(c) {
  const counts = { U: 0, R: 0, F: 0, D: 0, L: 0, B: 0 };
  for (const f of Object.keys(counts)) {
    for (const sticker of c[f]) counts[sticker]++;
  }
  for (const [k, v] of Object.entries(counts)) {
    if (v !== 9) {
      return `اللون ${COLORS[k].name} مكرر ${v} مرات (يجب أن يكون 9 مربعات بالضبط).`;
    }
  }
  return null;
}

// خوارزمية حل المكعب بطريقة الطبقات (CFOP / Beginner)
function solveCubeState(initialCube) {
  const c = cloneCube(initialCube);
  const log = [];
  const run = (seq) => applySequence(c, seq, log);

  // 1. صليب الوجه الأبيض العلوي (White Cross)
  const crossEdges = [
    { targetFace: "F", sideIdx: 1, upIdx: 7, setup: "", back: "" },
    { targetFace: "R", sideIdx: 1, upIdx: 5, setup: "U", back: "U'" },
    { targetFace: "B", sideIdx: 1, upIdx: 1, setup: "U2", back: "U2" },
    { targetFace: "L", sideIdx: 1, upIdx: 3, setup: "U'", back: "U" }
  ];

  const edgePositions = [
    ["U", 7, "F", 1], ["U", 5, "R", 1], ["U", 1, "B", 1], ["U", 3, "L", 1],
    ["D", 1, "F", 7], ["D", 5, "R", 7], ["D", 7, "B", 7], ["D", 3, "L", 7],
    ["F", 5, "R", 3], ["R", 5, "B", 3], ["B", 5, "L", 3], ["L", 5, "F", 3]
  ];

  for (const edge of crossEdges) {
    let guard = 0;
    while (!(c.U[edge.upIdx] === "U" && c[edge.targetFace][edge.sideIdx] === edge.targetFace) && guard++ < 12) {
      // إيجاد موقع الحافة المطلوبة
      let found = null;
      for (const [f1, i1, f2, i2] of edgePositions) {
        if ((c[f1][i1] === "U" && c[f2][i2] === edge.targetFace) ||
            (c[f2][i2] === "U" && c[f1][i1] === edge.targetFace)) {
          found = [f1, i1, f2, i2];
          break;
        }
      }
      if (!found) return null;
      const [f1, i1, f2, i2] = found;

      // إذا كانت في الطبقة العلوية لكن في مكان أو اتجاه خاطئ ننزلها للأسفل
      if (f1 === "U") {
        const dropMap = { F: "F2", R: "R2", B: "B2", L: "L2" };
        run(dropMap[f2]);
        continue;
      }
      // إذا كانت في الطبقة الوسطى ننزلها للأسفل دون تخريب المحلول
      if (f1 !== "D") {
        const midDrop = {
          "F-R": "R' D' R",
          "R-B": "B' D' B",
          "B-L": "L' D' L",
          "L-F": "F' D' F"
        };
        run(midDrop[`${f1}-${f2}`]);
        continue;
      }
      // الآن هي في الطبقة السفلية D؛ نلف D لتصبح تحت الوجه المستهدف
      const order = ["F", "R", "B", "L"];
      const curIdx = order.indexOf(f2);
      const dstIdx = order.indexOf(edge.targetFace);
      const diff = (dstIdx - curIdx + 4) % 4;
      if (diff === 1) run("D");
      else if (diff === 2) run("D2");
      else if (diff === 3) run("D'");

      // نرفعها للأعلى حسب اتجاه الأبيض
      const liftMap = {
        F: c.D[1] === "U" ? "F2" : "F' U' R U",
        R: c.D[5] === "U" ? "R2" : "R' U' B U",
        B: c.D[7] === "U" ? "B2" : "B' U' L U",
        L: c.D[3] === "U" ? "L2" : "L' U' F U"
      };
      run(liftMap[edge.targetFace]);
    }
  }

  // 2. زوايا الطبقة الأولى (White Corners)
  const corners = [
    { f1: "F", f2: "R", uIdx: 8, c1: 2, c2: 0, dIdx: 2, alg: "R' D' R D" },
    { f1: "R", f2: "B", uIdx: 2, c1: 2, c2: 0, dIdx: 8, alg: "B' D' B D" },
    { f1: "B", f2: "L", uIdx: 0, c1: 2, c2: 0, dIdx: 6, alg: "L' D' L D" },
    { f1: "L", f2: "F", uIdx: 6, c1: 2, c2: 0, dIdx: 0, alg: "F' D' F D" }
  ];

  const cornerSlots = [
    { pos: "U-F-R", stickers: () => [c.U[8], c.F[2], c.R[0]], kick: "R' D' R D" },
    { pos: "U-R-B", stickers: () => [c.U[2], c.R[2], c.B[0]], kick: "B' D' B D" },
    { pos: "U-B-L", stickers: () => [c.U[0], c.B[2], c.L[0]], kick: "L' D' L D" },
    { pos: "U-L-F", stickers: () => [c.U[6], c.L[2], c.F[0]], kick: "F' D' F D" },
    { pos: "D-F-R", stickers: () => [c.D[2], c.F[8], c.R[6]], under: "F-R" },
    { pos: "D-R-B", stickers: () => [c.D[8], c.R[8], c.B[6]], under: "R-B" },
    { pos: "D-B-L", stickers: () => [c.D[6], c.B[8], c.L[6]], under: "B-L" },
    { pos: "D-L-F", stickers: () => [c.D[0], c.L[8], c.F[6]], under: "L-F" }
  ];

  for (const cr of corners) {
    let guard = 0;
    while (!(c.U[cr.uIdx] === "U" && c[cr.f1][cr.c1] === cr.f1 && c[cr.f2][cr.c2] === cr.f2) && guard++ < 15) {
      const targetSet = ["U", cr.f1, cr.f2].sort().join("");
      const slot = cornerSlots.find((s) => [...s.stickers()].sort().join("") === targetSet);
      if (!slot) return null;

      if (slot.kick) {
        run(slot.kick);
        continue;
      }
      const order = ["F-R", "R-B", "B-L", "L-F"];
      const diff = (order.indexOf(`${cr.f1}-${cr.f2}`) - order.indexOf(slot.under) + 4) % 4;
      if (diff === 1) run("D");
      else if (diff === 2) run("D2");
      else if (diff === 3) run("D'");

      while (!(c.U[cr.uIdx] === "U" && c[cr.f1][cr.c1] === cr.f1) && guard++ < 22) {
        run(cr.alg);
      }
    }
  }

  // نقلب المكعب نظرياً عبر حل الطبقة الوسطى والأخيرة حول الوجه السفلي الأصفر (D)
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

  // 3. الطبقة الوسطى (Middle Layer Edges)
  for (const me of midEdges) {
    let guard = 0;
    while (!(c[me.f1][me.i1] === me.f1 && c[me.f2][me.i2] === me.f2) && guard++ < 12) {
      // البحث في الطبقة السفلية
      let bFound = bottomEdges.find(
        (be) =>
          (c[be.side][be.sIdx] === me.f1 && c.D[be.dIdx] === me.f2) ||
          (c[be.side][be.sIdx] === me.f2 && c.D[be.dIdx] === me.f1)
      );

      if (!bFound) {
        // إخراج القطعة العالقة في الطبقة الوسطى
        const stuck = midEdges.find(
          (other) =>
            (c[other.f1][other.i1] === me.f1 && c[other.f2][other.i2] === me.f2) ||
            (c[other.f1][other.i1] === me.f2 && c[other.f2][other.i2] === me.f1)
        );
        if (!stuck) return null;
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

  // 4. صليب الوجه الأصفر السفلي (Yellow Cross on D)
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
      while (!(c.D[7] === "D" && c.D[5] === "D") && guard++ < 12) run("D");
      run("F L D L' D' F'");
    }
  }

  // 5. توجيه زوايا الوجه الأصفر (Orient Yellow Corners - Sune)
  guard = 0;
  while (!(c.D[0] === "D" && c.D[2] === "D" && c.D[6] === "D" && c.D[8] === "D") && guard++ < 14) {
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

  // 6. تبديل زوايا الطبقة الأخيرة (Permute Last Layer Corners)
  guard = 0;
  while (!(c.F[6] === c.F[8] && c.R[6] === c.R[8] && c.B[6] === c.B[8] && c.L[6] === c.L[8]) && guard++ < 6) {
    let aligned = false;
    for (let i = 0; i < 4; i++) {
      if (c.B[6] === c.B[8]) {
        aligned = true;
        break;
      }
      run("D");
    }
    run("L' F L' B2 L F' L' B2 L2");
  }

  // 7. تبديل حواف الطبقة الأخيرة (Permute Last Layer Edges)
  guard = 0;
  while (!(c.F[7] === c.F[6] && c.R[7] === c.R[6] && c.B[7] === c.B[6] && c.L[7] === c.L[6]) && guard++ < 6) {
    for (let i = 0; i < 4; i++) {
      if (c.B[7] === c.B[6]) break;
      run("D");
    }
    run("F2 D L R' F2 L' R D F2");
  }

  // محاذاة الطبقة الأخيرة مع المراكز
  guard = 0;
  while (c.F[7] !== "F" && guard++ < 4) run("D");

  // التحقق من اكتمال الحل
  for (const f of ["U", "R", "F", "D", "L", "B"]) {
    if (c[f].some((s) => s !== f)) return null;
  }

  return simplifyMoves(log);
}

// بناء واجهة لوحة الألوان
function initPalette() {
  const paletteEl = document.getElementById("palette");
  paletteEl.innerHTML = "";
  for (const [key, info] of Object.entries(COLORS)) {
    const btn = document.createElement("button");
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

// رسم المكعب المفرود
function renderCube(displayCube = cube) {
  const netEl = document.getElementById("cube-net");
  netEl.innerHTML = "";
  for (const faceKey of NET_LAYOUT) {
    if (!faceKey) {
      const empty = document.createElement("div");
      empty.className = "face-empty";
      netEl.appendChild(empty);
      continue;
    }
    const faceEl = document.createElement("div");
    faceEl.className = "face";
    displayCube[faceKey].forEach((colorKey, idx) => {
      const st = document.createElement("div");
      const isCenter = idx === 4;
      st.className = "sticker" + (isCenter ? " center" : "");
      st.style.backgroundColor = COLORS[colorKey].hex;
      if (isCenter) st.textContent = faceKey;
      st.onclick = () => {
        if (isCenter || solutionMoves.length > 0) return;
        cube[faceKey][idx] = selectedColor;
        renderCube(cube);
      };
      faceEl.appendChild(st);
    });
    netEl.appendChild(faceEl);
  }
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

function updateStepUI() {
  const total = solutionMoves.length;
  document.getElementById("step-counter").textContent = `الخطوة ${currentStep} / ${total}`;
  document.getElementById("btn-prev").disabled = total === 0 || currentStep === 0;
  document.getElementById("btn-next").disabled = total === 0 || currentStep === total;
  document.getElementById("btn-play").disabled = total === 0;

  if (total === 0) {
    document.getElementById("current-move").textContent = "جاهز";
    document.getElementById("move-desc").textContent = "اضغط «خلط عشوائي» أو لوّن مكعبك ثم اضغط «احسب الحل».";
    renderCube(cube);
  } else if (currentStep === 0) {
    document.getElementById("current-move").textContent = "البداية";
    document.getElementById("move-desc").textContent = "اضغط «التالي» لبدء تنفيذ خطوات الحل.";
    renderCube(historyStates[0]);
  } else {
    const mv = solutionMoves[currentStep - 1];
    document.getElementById("current-move").textContent = mv;
    document.getElementById("move-desc").textContent = MOVE_NAMES_AR[mv] || mv;
    renderCube(historyStates[currentStep]);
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

// ربط الأزرار
document.getElementById("btn-reset").onclick = () => {
  cube = createSolvedCube();
  clearSolution();
  setStatus("تمت إعادة المكعب إلى الوضع المحلول.", "ok");
};

document.getElementById("btn-scramble").onclick = () => {
  cube = createSolvedCube();
  clearSolution();
  const allMoves = Object.keys(MOVE_NAMES_AR);
  const seq = [];
  let lastFace = "";
  for (let i = 0; i < 20; i++) {
    let pick;
    do {
      pick = allMoves[Math.floor(Math.random() * allMoves.length)];
    } while (pick[0] === lastFace);
    lastFace = pick[0];
    seq.push(pick);
  }
  applySequence(cube, seq.join(" "));
  renderCube(cube);
  setStatus("تم خلط المكعب عشوائياً. اضغط «احسب الحل» الآن.", "ok");
};

document.getElementById("btn-solve").onclick = () => {
  stopAutoPlay();
  const err = validateColors(cube);
  if (err) {
    setStatus(err, "error");
    return;
  }
  const moves = solveCubeState(cube);
  if (!moves) {
    setStatus("ترتيب الألوان الحالي غير قابل للحل فيزيائياً؛ راجع تلوين القطع.", "error");
    return;
  }
  if (moves.length === 0) {
    setStatus("المكعب محلول بالفعل!", "ok");
    clearSolution();
    return;
  }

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
      stopAutoPlay();
      currentStep = idx + 1;
      updateStepUI();
    };
    listEl.appendChild(chip);
  });

  setStatus(`تم إيجاد الحل في ${moves.length} خطوة!`, "ok");
  updateStepUI();
};

document.getElementById("btn-prev").onclick = () => {
  stopAutoPlay();
  if (currentStep > 0) {
    currentStep--;
    updateStepUI();
  }
};

document.getElementById("btn-next").onclick = () => {
  stopAutoPlay();
  if (currentStep < solutionMoves.length) {
    currentStep++;
    updateStepUI();
  }
};

document.getElementById("btn-play").onclick = () => {
  if (playTimer) {
    stopAutoPlay();
    return;
  }
  if (currentStep >= solutionMoves.length) currentStep = 0;
  document.getElementById("btn-play").textContent = "إيقاف مؤقت";
  playTimer = setInterval(() => {
    if (currentStep < solutionMoves.length) {
      currentStep++;
      updateStepUI();
    } else {
      stopAutoPlay();
    }
  }, 900);
};

// تشغيل مبدئي
initPalette();
renderCube(cube);
