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

let rotX = -28;
let rotY = -38;
let isDragging = false;
let hasMoved = false;
let startX = 0;
let startY = 0;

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

function cubeKey(c) {
  return c.U.join("") + c.R.join("") + c.F.join("") + c.D.join("") + c.L.join("") + c.B.join("");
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
      return `حافة بألوان غير صحيحة (${COLORS[c[f1][i1]].name} مع ${COLORS[c[f2][i2]].name}).`;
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
      return `زاوية بألوان غير صحيحة (${cols.map((x) => COLORS[x].name).join(" - ")}).`;
    }
    if (seenCorners.has(key)) {
      return `زاوية (${cols.map((x) => COLORS[x].name).join(" - ")}) مكررة مرتين.`;
    }
    seenCorners.add(key);
  }

  return null;
}

// حساب درجة قرب المكعب من الحالة المحلولة للاستخدام في البحث الموجّه
function scoreCube(c) {
  let score = 0;
  for (const f of ["U", "R", "F", "D", "L", "B"]) {
    for (let i = 0; i < 9; i++) {
      if (c[f][i] === f) score += i === 4 ? 2 : 1;
    }
  }
  return score;
}

// بحث ثنائي الاتجاه / موجّه لإيجاد تسلسل الحل بسرعة
function findSolutionDirected(startCube) {
  if (isSolved(startCube)) return [];

  // 1. بحث BFS سريع للخلطات القريبة (حتى 7 حركات)
  const queue = [{ state: cloneCube(startCube), path: [] }];
  const visited = new Set([cubeKey(startCube)]);
  let head = 0;
  const maxBfsNodes = 25000;

  while (head < queue.length && head < maxBfsNodes) {
    const { state, path } = queue[head++];
    if (path.length >= 7) continue;

    for (const mv of ALL_MOVES) {
      if (path.length > 0 && path[path.length - 1][0] === mv[0]) continue;
      const next = cloneCube(state);
      applyMove(next, mv);
      if (isSolved(next)) return simplifyMoves([...path, mv]);

      const k = cubeKey(next);
      if (!visited.has(k)) {
        visited.add(k);
        queue.push({ state: next, path: [...path, mv] });
      }
    }
  }

  // 2. بحث Beam Search موجّه للخلطات الأعمق
  let beam = [{ state: cloneCube(startCube), path: [], score: scoreCube(startCube) }];
  const seenBeam = new Set([cubeKey(startCube)]);
  const beamWidth = 350;
  const maxDepth = 38;

  for (let depth = 1; depth <= maxDepth; depth++) {
    const candidates = [];
    for (const node of beam) {
      const lastFace = node.path.length ? node.path[node.path.length - 1][0] : "";
      for (const mv of ALL_MOVES) {
        if (mv[0] === lastFace) continue;
        const next = cloneCube(node.state);
        applyMove(next, mv);
        if (isSolved(next)) {
          return simplifyMoves([...node.path, mv]);
        }
        const k = cubeKey(next);
        if (!seenBeam.has(k)) {
          seenBeam.add(k);
          candidates.push({
            state: next,
            path: [...node.path, mv],
            score: scoreCube(next) + Math.random() * 0.4
          });
        }
      }
    }
    if (candidates.length === 0) break;
    candidates.sort((a, b) => b.score - a.score);
    beam = candidates.slice(0, beamWidth);
  }

  return null;
}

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

function renderCube3D(displayCube = cube) {
  const cubeEl = document.getElementById("cube-3d");
  cubeEl.innerHTML = "";

  for (const faceKey of ["F", "B", "R", "L", "U", "D"]) {
    const faceEl = document.createElement("div");
    faceEl.className = `face-3d face-${faceKey}`;

    displayCube[faceKey].forEach((colorKey, idx) => {
      const st = document.createElement("div");
      const isCenter = idx === 4;
      st.className = "sticker-3d" + (isCenter ? " center" : "");
      st.style.backgroundColor = COLORS[colorKey].hex;
      if (isCenter) st.textContent = faceKey;

      st.addEventListener("pointerup", (e) => {
        if (hasMoved || isCenter) return;
        e.stopPropagation();
        if (solutionMoves.length > 0) clearSolution();
        cube[faceKey][idx] = selectedColor;
        renderCube3D(cube);
      });

      faceEl.appendChild(st);
    });

    cubeEl.appendChild(faceEl);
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
    hasMoved = false;
    startX = e.clientX;
    startY = e.clientY;
    sceneEl.setPointerCapture(e.pointerId);
  });

  sceneEl.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) hasMoved = true;

    rotY += dx * 0.55;
    rotX -= dy * 0.55;
    rotX = Math.max(-85, Math.min(85, rotX));

    startX = e.clientX;
    startY = e.clientY;
    updateCubeTransform(false);
  });

  const endDrag = () => {
    isDragging = false;
  };
  sceneEl.addEventListener("pointerup", endDrag);
  sceneEl.addEventListener("pointercancel", endDrag);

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

function updateStepUI() {
  const total = solutionMoves.length;
  document.getElementById("step-counter").textContent = `الخطوة ${currentStep} / ${total}`;
  document.getElementById("btn-prev").disabled = total === 0 || currentStep === 0;
  document.getElementById("btn-next").disabled = total === 0 || currentStep === total;
  document.getElementById("btn-play").disabled = total === 0;

  if (total === 0) {
    document.getElementById("current-move").textContent = "جاهز";
    document.getElementById("move-desc").textContent = "اضغط «خلط عشوائي» أو لوّن مكعبك ثم اضغط «احسب الحل».";
    renderCube3D(cube);
  } else if (currentStep === 0) {
    document.getElementById("current-move").textContent = "البداية";
    document.getElementById("move-desc").textContent = "اضغط «التالي» لبدء تنفيذ خطوات الحل.";
    renderCube3D(historyStates[0]);
  } else {
    const mv = solutionMoves[currentStep - 1];
    document.getElementById("current-move").textContent = mv;
    document.getElementById("move-desc").textContent = MOVE_NAMES_AR[mv] || mv;
    renderCube3D(historyStates[currentStep]);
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
  cube = createSolvedCube();
  clearSolution();
  setStatus("تمت إعادة المكعب إلى الوضع المحلول.", "ok");
};

document.getElementById("btn-scramble").onclick = () => {
  cube = createSolvedCube();
  clearSolution();
  const seq = [];
  let lastFace = "";
  for (let i = 0; i < 12; i++) {
    let pick;
    do {
      pick = ALL_MOVES[Math.floor(Math.random() * ALL_MOVES.length)];
    } while (pick[0] === lastFace);
    lastFace = pick[0];
    seq.push(pick);
  }
  applySequence(cube, seq.join(" "));
  renderCube3D(cube);
  setStatus(`تم خلط المكعب (${seq.length} حركات). اضغط «احسب الحل» الآن.`, "ok");
};

document.getElementById("btn-solve").onclick = () => {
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

  setStatus("جاري حساب خطوات الحل...", "");
  setTimeout(() => {
    const moves = findSolutionDirected(cube);
    if (!moves) {
      setStatus("الحالة معقدة جداً أو غير قابلة للحل؛ جرّب خلطاً أقل أو راجع الألوان.", "error");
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
  }, 30);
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

initPalette();
renderCube3D(cube);
init3DControls();
