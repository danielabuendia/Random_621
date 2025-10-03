let bg, SCENE_W, SCENE_H;

//Variables
let persons = [];
let hats = [];
let glasses = [];
let shirts = [];
let sweaters = [];
let jeans = [];
let shoes = [];

// índices: -1 = oculto (empieza sin ropa)
let iPerson = 0;
let iHat = -1;
let iGlasses = -1;
let iShirt = -1;
let iSweater = -1;
let iJeans = -1;
let iShoe = -1;

let factorModel = 0.85;
let offsetX = 45;
let offsetY = 60;

// evitar ReferenceError en keyPressed
let editingCat = "";

let offsets = {
  persons: [],
  hats: [],
  glasses: [],
  shirts: [],
  sweaters: [],
  jeans: [],
  shoes: [],
};

function loadOffsets() {
  try {
    let raw = localStorage.getItem("outfitOffsets");
    if (raw) {
      let obj = JSON.parse(raw);
      for (let k in obj) offsets[k] = obj[k];
    }
  } catch {}
}
loadOffsets();

function ensureOffsets(categoria, n) {
  if (!offsets[categoria]) offsets[categoria] = [];
  for (let i = 0; i < n; i++) {
    if (!offsets[categoria][i]) offsets[categoria][i] = { dx: 0, dy: 0, s: 1 };
  }
}

function saveOffsets() {
  try {
    localStorage.setItem("outfitOffsets", JSON.stringify(offsets));
  } catch {}
}

function currentIndexFor(cat) {
  if (cat === "persons") return iPerson;
  if (cat === "hats") return iHat;
  if (cat === "glasses") return iGlasses;
  if (cat === "shirts") return iShirt;
  if (cat === "sweaters") return iSweater;
  if (cat === "jeans") return iJeans;
  if (cat === "shoes") return iShoe;
  return -1;
}

function cat(name) {
  editingCat = name;
  let idx = currentIndexFor(name);
  if (idx < 0) return null;
  ensureOffsets(name, idx + 1);
  if (!offsets[name][idx]) offsets[name][idx] = { dx: 0, dy: 0, s: 1 };
  return offsets[name][idx];
}

function edit(dx, dy, ds) {
  if (!editingCat) return;
  let idx = currentIndexFor(editingCat);
  if (idx < 0) return;
  ensureOffsets(editingCat, idx + 1);
  let o =
    offsets[editingCat][idx] ||
    (offsets[editingCat][idx] = { dx: 0, dy: 0, s: 1 });
  o.dx += dx || 0;
  o.dy += dy || 0;
  if (ds) o.s = Math.max(0.1, o.s + ds);
  saveOffsets();
}

function resetCurrent() {
  if (!editingCat) return;
  let idx = currentIndexFor(editingCat);
  if (idx < 0) return;
  offsets[editingCat][idx] = { dx: 0, dy: 0, s: 1 };
  saveOffsets();
}

function preload() {
  bg = loadImage("IMG_8036.JPG", (img) => {
    SCENE_W = img.width;
    SCENE_H = img.height;
  });

  persons = loadBatch("person", 1, 3, "PNG");
  hats = loadBatch("gorro", 1, 4, "PNG");
  glasses = loadBatch("lentes", 1, 5, "PNG");
  shirts = loadBatch("shirt", 1, 9, "PNG");
  sweaters = loadBatch("sueter", 1, 5, "PNG");
  jeans = loadBatch("jeans", 1, 5, "PNG");
  shoes = loadBatch("shoe", 1, 4, "PNG");
}

function setup() {
  createCanvas(700, 900);
  imageMode(CORNER);
  iPerson = floor(random(persons.length));
  iHat = iGlasses = iShirt = iSweater = iJeans = iShoe = -1;
}

function drawBackgroundCover(img) {
  let cw = width,
    ch = height;
  let iw = img.width,
    ih = img.height;

  let scale = Math.max(cw / iw, ch / ih);
  let w = iw * scale;
  let h = ih * scale;
  image(img, cw / 2, ch / 2, w, h);
}

function draw() {
  clear();

  let IW = SCENE_W || (bg ? bg.width : width);
  let IH = SCENE_H || (bg ? bg.height : height);

  let scale = Math.min(width / IW, height / IH);
  let drawW = IW * scale;
  let drawH = IH * scale;
  let ox = (width - drawW) / 2;
  let oy = (height - drawH) / 2;

  if (bg) image(bg, ox, oy, drawW, drawH);

  let drawOnModel = (img, dx = 0, dy = 0, scaleMul = 1) => {
    if (!img) return;
    image(
      img,
      ox + offsetX + dx,
      oy + offsetY + dy,
      drawW * factorModel * scaleMul,
      drawH * factorModel * scaleMul
    );
  };

  function drawWithOffsets(img, catName, idx) {
    if (!img || idx < 0) return;
    ensureOffsets(catName, idx + 1);
    let o = offsets[catName][idx] || { dx: 0, dy: 0, s: 1 };
    drawOnModel(img, o.dx, o.dy, o.s);
  }

  if (iPerson >= 0) drawWithOffsets(persons[iPerson], "persons", iPerson);
  if (iShoe >= 0) drawWithOffsets(shoes[iShoe], "shoes", iShoe);
  if (iJeans >= 0) drawWithOffsets(jeans[iJeans], "jeans", iJeans);
  if (iShirt >= 0) drawWithOffsets(shirts[iShirt], "shirts", iShirt);
  if (iSweater >= 0) drawWithOffsets(sweaters[iSweater], "sweaters", iSweater);
  if (iGlasses >= 0) drawWithOffsets(glasses[iGlasses], "glasses", iGlasses);
  if (iHat >= 0) drawWithOffsets(hats[iHat], "hats", iHat);
}

// controles (reemplazado para integrar cat + edición + guardado)
function keyPressed() {
  if (key === " ") {
    saveCanvas("outfit", "png");
    return;
  }

  if (keyCode === UP_ARROW) {
    iHat = next(iHat, hats.length, +1);
    cat("hats");
    return;
  }
  if (key === "w" || key === "W") {
    iGlasses = next(iGlasses, glasses.length, +1);
    cat("glasses");
    return;
  }
  if (keyCode === DOWN_ARROW) {
    iJeans = next(iJeans, jeans.length, +1);
    cat("jeans");
    return;
  }
  if (keyCode === LEFT_ARROW) {
    iShirt = next(iShirt, shirts.length, +1);
    cat("shirts");
    return;
  }
  if (keyCode === RIGHT_ARROW) {
    iSweater = next(iSweater, sweaters.length, +1);
    cat("sweaters");
    return;
  }
  if (key === "s" || key === "S") {
    iShoe = next(iShoe, shoes.length, +1);
    cat("shoes");
    return;
  }

  if (key === "r" || key === "R") {
    iPerson = floor(random(persons.length));
    iHat = iGlasses = iShirt = iSweater = iJeans = iShoe = -1;
    cat("persons");
    return;
  }

  let step = keyIsDown(SHIFT) ? 10 : 2; // mover
  let sstep = keyIsDown(SHIFT) ? 0.1 : 0.02; // escala

  // Mover con IJKL
  if (key === "j" || key === "J") {
    edit(-step, 0, 0);
    return;
  }
  if (key === "l" || key === "L") {
    edit(step, 0, 0);
    return;
  }
  if (key === "i" || key === "I") {
    edit(0, -step, 0);
    return;
  }
  if (key === "k" || key === "K") {
    edit(0, step, 0);
    return;
  }

  // Escalar con - y =/+
  if (key === "-" || key === "_") {
    edit(0, 0, -sstep);
    return;
  }
  if (key === "=" || key === "+") {
    edit(0, 0, +sstep);
    return;
  }

  // Reset del item actual
  if (key === "x" || key === "X") {
    resetCurrent();
    return;
  }

  if (key === "p" || key === "P") {
    saveOffsets();
    return;
  }
}

function loadBatch(prefix, from, to, ext) {
  let arr = [];
  for (let i = from; i <= to; i++) {
    arr.push(loadImage(`${prefix}${i}.${ext}`));
  }
  return arr;
}

function next(i, n, step) {
  if (n <= 0) return -1;
  if (i < 0) return 0;
  let k = i + step;
  while (k < 0) k += n;
  while (k >= n) k -= n;
  return k;
}
