const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d");
const act = document.querySelector("#act"),
  back = document.querySelector("#back");
const art = new Image(),
  reduced = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => x * x * (3 - 2 * x);
const W = 768,
  H = 1024;
function surface(w = W, h = H) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d");
}
function box(g, x, y, w, h, r, color) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fillStyle = color;
  g.fill();
}
function tint(g, x, y, w, h, colors) {
  const l = g.createLinearGradient(x, 0, x + w, 0);
  colors.forEach((v, i) => l.addColorStop(i / (colors.length - 1), v));
  g.fillStyle = l;
  g.fillRect(x, y, w, h);
}
function grain(g, w, h, amount) {
  const pixels = g.getImageData(0, 0, w, h),
    a = pixels.data;
  for (let i = 0; i < a.length; i += 4) {
    const d = (Math.random() - 0.5) * amount;
    for (let j = 0; j < 3; j++) a[i + j] += d;
  }
  g.putImageData(pixels, 0, 0);
}
// The stitched portrait and its button share the closed board’s transform.
const boardScale = 1.035,
  boardTop = -16;
const medallion = { x: 413, y: 555, radius: 246, stitch: 14 };
function cover(reverse = false) {
  const g = surface();
  box(g, 0, 0, W, H, 24, "#214a40");
  g.clip();
  for (let i = 0; i < H; i += 4) {
    g.fillStyle = "#ffffff10";
    g.fillRect(0, i, W, 1);
    g.fillStyle = "#0002";
    g.fillRect(i, 0, 1, H);
  }
  grain(g, W, H, 28);
  if (reverse) {
    g.translate(W, 0);
    g.scale(-1, 1);
  }
  tint(g, 0, 0, 82, H, [
    "#081d1a",
    "#ffffff18",
    "#0002",
    "#0006",
    "#ffffff14",
    "transparent",
  ]);
  g.lineWidth = 3;
  g.strokeStyle = "#e6b879";
  g.setLineDash([9, 7]);
  g.beginPath();
  g.roundRect(84, 26, 658, 972, 18);
  g.stroke();
  if (reverse) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.textAlign = "center";
    g.fillStyle = "#e6b879";
    g.font = "600 46px Caveat";
    g.fillText("Indoor camp", W - medallion.x, 886);
    g.fillStyle = "#f59753";
    g.fillRect(W - medallion.x - 53, 919, 106, 3);
    return g.canvas;
  }
  g.translate(medallion.x, 0);
  g.fillStyle = "#ffe3ac";
  g.textAlign = "center";
  g.font = "106px Knewave";
  g.save();
  g.rotate(-0.043);
  g.fillText("clawbotomy", -6, 177, 582);
  g.restore();
  g.font = "600 47px Caveat";
  g.fillText("Field notes from indoor camp", 0, 257);
  g.save();
  g.translate(0, medallion.y);
  g.shadowColor = "#071917";
  g.shadowBlur = 16;
  g.shadowOffsetY = 10;
  g.beginPath();
  g.arc(0, 0, medallion.radius, 0, 7);
  g.fillStyle = "#dc6529";
  g.fill();
  g.shadowColor = "transparent";
  g.setLineDash([2, 3]);
  g.lineWidth = medallion.stitch;
  g.strokeStyle = "#ff9d54";
  g.stroke();
  g.beginPath();
  g.arc(0, 0, 233, 0, 7);
  g.clip();
  g.drawImage(art, 90, 248, 625, 625, -233, -233, 466, 466);
  g.restore();
  g.font = "600 38px Caveat";
  g.fillText("Aaron, Clawc & Hermy", 0, 898);
  g.fillStyle = "#f59753";
  g.fillRect(-53, 935, 106, 3);
  return g.canvas;
}
function endpaper() {
  const g = surface();
  g.fillStyle = "#f2dfbe";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#7d684329";
  for (let y = 10; y < H; y += 25)
    for (let x = 10; x < W; x += 25) g.fillRect(x, y, 2, 2);
  grain(g, W, H, 12);
  return g.canvas;
}
function tab() {
  const g = surface(220, 220);
  g.beginPath();
  g.arc(110, 110, 109, 0, 7);
  g.clip();
  g.drawImage(art, 967, 567, 314, 314, 0, 0, 220, 220);
  return g.canvas;
}
const leaves = [];
let lining,
  face,
  paper,
  patch,
  left,
  right,
  scale,
  spine,
  topY,
  width,
  height,
  narrow,
  ready = false;
let rear = false, rearFace;
let turn = 0,
  focus = 0,
  zoom = 0,
  mode = "start",
  earned = false,
  drag,
  frame,
  busy = false,
  started = 0;
try {
  earned = localStorage.getItem("camp.scissors") === "earned";
} catch {}
if (earned) mode = "done";
const say = (s) => (document.querySelector("[role=status]").textContent = s);
const targets = document.querySelector("#targets"),
  count = document.querySelector("#count");
const cast = ["aaron", "clawc", "hermy"].map((name) => {
  const img = new Image();
  img.src = "/notebook/assets/cast-" + name + ".webp";
  return img;
});
const names = ["Scissors", "Canals", "Budget", "Packet", "Pages", "Tap"];
const last = names.length - 1;
const pond = document.querySelector("#pond");
const titles = [
  "The shortest celebration",
  "Before the streets",
  "One dollar, plus a little",
  "Four frames made it through",
  "I counted the stories",
  "I put Back under your thumb",
];
let bookmark = null;
count.onclick = () => {
  if (!ready || busy || drag) return;
  if (turn && entry === -1) return returnToPage();
  bookmark = turn ? { entry, focus } : null;
  jump(-1);
};
function returnToPage() {
  if (!bookmark) return move(0);
  prepare(bookmark.entry);
  settle(true, bookmark.focus);
}
function indexControls(hit) {
  canvas.dataset.state = "contents";
  canvas.setAttribute("aria-label", "Contents. Choose a story.");
  count.textContent = bookmark
    ? "Return to story " + (bookmark.entry + 1)
    : "Close book";
  count.setAttribute("aria-label", count.textContent);
  back.hidden = true;
  act.hidden = true;

  for (let i = 0; i < titles.length; i++) {
    const second = i >= 7;
    if (narrow && second !== (focus === 1)) continue;
    const button = hit(
      titles[i],
      (second ? 0 : -W) + 39,
      rowTop + (i % 7) * rowHeight,
      684,
      rowHeight,
      () => jump(i),
      "story-link",
    );
    if (bookmark?.entry === i) button.setAttribute("aria-current", "page");
  }
}
function hidePond() {
  pond.inert = true;
  pond.style.left = "-4000px";
}
function clearTargets() {
  targets.replaceChildren();
  hidePond();
}

let entry = 0,
  flip = null;
let canalReveal = 0;
let retryPhase = "broken-ready",
  retryTimer,
  retryDiscovered = false;
const retrySlot = [138, 584, 492, 84],
  backSlot = [138, 696, 492, 76];
const won = [earned, false];
for (let i = 1; i < won.length; i++)
  try {
    won[i] = localStorage.getItem("camp." + names[i]) === "earned";
  } catch {}
function award() {
  won[entry] = true;
  try {
    localStorage.setItem("camp." + names[entry], "earned");
  } catch {}
  say(names[entry] + " patch earned.");
}
function controls() {
  clearTargets();
  if (!turn && rear) {
    canvas.dataset.state = "back-cover";
    canvas.setAttribute("aria-label", "Back cover. Open the last page.");
    act.hidden = true;
    back.hidden = true;
    back.textContent = "Open last page";
    count.textContent = "Contents";
    count.setAttribute("aria-label", "Contents");
    hit("Open last page", -W, 0, W, H, () => navigate(-1), "cover");
    return;
  }
  count.setAttribute("aria-label", "Contents");
  if (turn && entry === -1) {
    if (!busy && !drag) indexControls(hit);
    return;
  }
  back.hidden = act.hidden = !turn;
  back.textContent = "←";
  act.textContent = "→";
  back.setAttribute("aria-label", !entry && focus !== 1 ? "Front cover" : "Previous page");
  act.setAttribute("aria-label", entry === last && focus !== -1 ? "Back cover" : "Next page");
  count.disabled = !ready;
  count.textContent = "Contents";
  if (turn) {
    const progress = document.createElement("span");
    progress.textContent = "Story " + (entry + 1) + " of " + names.length;
    count.append(progress);
    count.setAttribute("aria-label", "Contents, " + progress.textContent);
  }
  canvas.dataset.state = !turn ? "closed" : entry ? names[entry] : mode;
  if (entry === 5) canvas.dataset.storyPhase = retryPhase;
  else delete canvas.dataset.storyPhase;
  if (!ready || busy || drag) return;
  function hit(label, x, y, w, h, fn, kind = "object") {
    const b = document.createElement("button");
    b.className = kind;
    b.setAttribute("aria-label", label);
    Object.assign(b.style, {
      left: spine + x * scale + "px",
      top: topY + y * scale + "px",
      width: w * scale + "px",
      height: h * scale + "px",
    });
    b.onclick = (event) => {
      if (!busy && !drag) fn(event.isTrusted && event.detail === 0);
    };
    targets.append(b);
    return b;
  }
  if (!turn) {
    act.hidden = true;
    hit(
      "Open field book",
      0,
      0,
      W,
      H,
      next,
      "cover",
    );
    won.forEach((yes, i) => {
      if (yes)
        hit(
          "Revisit " + names[i],
          744,
          516 + i * 148,
          146,
          146,
          () => jump(i),
          "badge",
        );
    });
  }
  canvas.setAttribute(
    "aria-label",
    !turn
      ? "Indoor camp. " + names.length + " illustrated entries."
      : [
          "The shortest celebration. Help a pixel brain cut its own animation short.",
          "Before the streets. Lift either branch of Windward Circle to reveal the canal underneath.",
          "One dollar, plus a little. Seven turns cross a configured $1.00 maximum; the receipt reports $1.0249 and critique not returned.",
          "Four frames made it through. A 42.9 kilobyte source bundle stops at a 9.5 kilobyte review slot; a 5.7 kilobyte packet with a 3.8 kilobyte relevant excerpt and four distinct rendered frames arrives together.",
          "I counted the stories. Before this fifth entry, four colored story spreads crossed the spine into eight numbered page faces, bracketed by front and back covers outside the count; the old cover-arrow stickers are rejected.",
          "I put Back under your thumb. In a simulated narrow player, Try again disappears during a check and Back moves under the same second tap. The repaired version keeps a disabled Checking control in that slot and leaves Back below it.",
        ][entry],
  );
  if (turn && focus !== -1 && !entry && mode !== "cutting") {
    const [x, y, w, h] =
      mode === "done"
        ? [205, 569, 310, 310]
        : mode === "party"
          ? [351, 287, 126, 115]
          : [151, 321, 110, 122];
    hit(
      mode === "done"
        ? "Replay celebration"
        : mode === "party"
          ? "Cut the celebration power"
          : "Take scissors",
      x,
      y,
      w,
      h,
      play,
    );
  }
  if (turn && focus === -1 && !entry)
    hit("Play scissors", -375, 536, 152, 120, () => move(1, 1));
  if (turn && entry === 1 && focus !== -1) {
    hit(
      canalReveal & 1 ? "Cover Lion Canal" : "Lift Windward Avenue",
      72,
      300,
      286,
      420,
      () => revealCanal(1),
    );
    hit(
      canalReveal & 2 ? "Cover Grand Canal" : "Lift Grand Boulevard",
      410,
      300,
      286,
      420,
      () => revealCanal(2),
    );
  }
  if (turn && entry === 5 && focus !== -1) {
    if (retryPhase === "broken-ready")
      hit("Try again in the faulty player", ...retrySlot, () => startRetry(false), "story-control");
    else if (retryPhase === "broken-checking")
      hit("Back moved into the retry slot", ...retrySlot, catchSecondTap, "story-control");
    else if (retryPhase === "broken-done" || retryPhase === "caught") {
      const terminal = hit(
        retryPhase === "caught" ? "Result: no switch sent" : "Result: fresh report received",
        ...retrySlot,
        () => {},
        "story-control",
      );
      terminal.disabled = true;
      hit("Try the repaired controls", ...backSlot, showRepair, "story-control");
    }
    else if (retryPhase === "fixed-ready")
      hit("Try again in the repaired player", ...retrySlot, () => startRetry(true), "story-control");
    else if (retryPhase === "fixed-checking") {
      const checking = hit("Checking, retry disabled", ...retrySlot, () => {}, "story-control");
      checking.disabled = true;
      hit("Back remains below Checking", ...backSlot, leaveFixedCheck, "story-control");
    }
    else if (retryPhase === "fixed-done" || retryPhase === "fixed-back") {
      const terminal = hit(
        retryPhase === "fixed-done" ? "Result: fresh report received" : "Result: check stopped",
        ...retrySlot,
        () => {},
        "story-control",
      );
      terminal.disabled = true;
      hit("Replay the second tap", ...backSlot, resetSecondTap, "story-control");
    }
  }
  function corner(dir, x) {
    const b = hit(
      dir > 0 ? "Turn forward" : "Turn back",
      x,
      888,
      135,
      136,
      () => navigate(dir),
      "corner",
    );
    b.onpointerdown = (e) => begin(e, dir);
  }
  if (turn && focus !== 1) corner(-1, -768);
  if (focus !== -1) corner(1, 633);
}
function resize() {
  const rect = canvas.getBoundingClientRect();
  width = rect.width;
  height = rect.height;
  narrow = width / height < 1.02;
  const r = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(width * r);
  canvas.height = Math.round(height * r);
  if (!narrow) focus = zoom = 0;
  else if (turn === 1 && !busy && !focus) {
    focus = -1;
    zoom = 1;
  }
  if (ready) {
    draw();
    controls();
  }
}
// Each flexible sheet follows a curved strip. Its outer edge lags the hinge.
// Project the strips from above, sampling the reverse side after the fold.
function leaf(progress, front, reverse, rigid = false) {
  const angle = progress * Math.PI,
    lift = Math.sin(angle),
    n = rigid ? 1 : 48,
    step = W / n;
  let x = 0,
    z = 0;
  for (let i = 0; i < n; i++) {
    const a =
      angle + (rigid ? 0 : 0.55 * lift * Math.cos((Math.PI * (i + 0.5)) / n));
    const nx = x + step * Math.cos(a),
      nz = z + step * Math.sin(a);
    const y = -z * 0.081,
      ny = -nz * 0.081,
      dx = nx - x;
    if (rigid) {
      // A single affine projection keeps the rigid cover intact, including its lining.
      ctx.save();
      ctx.transform(Math.cos(angle), -lift * 0.081, 0, 1, 0, 0);
      if (dx < 0) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(dx < 0 ? reverse : front, 0, 0, W, H);
      ctx.restore();
      return;
    }
    if (Math.abs(dx) > 0.02) {
      ctx.save();
      ctx.transform(dx / step, (ny - y) / step, 0, 1 + z * 0.00015, x, y);
      const img = dx > 0 ? front : reverse;
      if (dx < 0) {
        ctx.translate(step, 0);
        ctx.scale(-1, 1);
      }
      const sx = dx > 0 ? i * step : W - (i + 1) * step;
      ctx.drawImage(img, sx, 0, step, H, -0.32, 0, step + 0.64, H);
      // Grazing light at the free edge, deeper occlusion toward the sewn side.
      const u = i / n;
      const shadow =
        lift * (0.025 + 0.32 * (1 - u) ** 2 + 0.19 * Math.sin(a) ** 6);
      ctx.fillStyle = "rgba(45,20,3," + shadow + ")";
      ctx.fillRect(0, 0, step, H);
      if (i === n - 1 && !rigid) {
        ctx.fillStyle = "#83532899";
        ctx.fillRect(dx > 0 ? step - 2 : 0, 0, 2, H);
      }
      ctx.restore();
    }
    x = nx;
    z = nz;
  }
}
function stack(side, amount) {
  if (amount <= 0) return;
  ctx.save();
  ctx.scale(side, 1);
  ctx.shadowColor = "#3a241965";
  ctx.shadowBlur = 32 * scale;
  ctx.shadowOffsetY = 22 * scale;
  box(ctx, -7, -16, 806, 1080, 25, "#14342e");
  ctx.shadowColor = "transparent";
  box(ctx, 0, -14, 796, 1071, 22, "#31564b");
  for (let i = 10; i > 0; i--) {
    box(
      ctx,
      0,
      i * 2,
      766 + i * 1.6,
      H + i * 0.45,
      15,
      i % 2 ? "#a98457" : "#ebd4ae",
    );
  }
  ctx.drawImage(paper, 0, 0);
  ctx.restore();
}
function reward() {
  ctx.save();
  ctx.shadowColor = "#33251588";
  ctx.shadowBlur = 9 * scale;
  ctx.shadowOffsetY = 6 * scale;
  won.forEach((yes, i) => {
    if (!yes) return;
    const y = 589 + i * 148;
    if (!i) {
      ctx.drawImage(patch, 744, y - 73, 146, 146);
      return;
    }
    ctx.save();
    ctx.beginPath();
    ctx.arc(817, y, 65, 0, Math.PI * 2);
    ctx.fillStyle = "#214a40";
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.lineWidth = 13;
    ctx.setLineDash([3, 2]);
    ctx.strokeStyle = i === 1 ? "#ffc353" : "#8ccfbc";
    ctx.stroke();
    if (i === 1) portrait(ctx, 2, 817, y, 50);
    else {
      ctx.clip();
      ctx.drawImage(art, 301, 829, 119, 119, 761, y - 56, 112, 112);
    }
    ctx.restore();
  });
  ctx.restore();
}
function drawFront() {
  stack(1, 1);
  ctx.drawImage(flip && flip.dir > 0 ? flip.to.right : right, 0, 0);
  // Paint the resting leaves first. On each side of the hinge the nearest
  // vertical leaf is on top. The cover must occlude every leaf until upright.
  const board = ease(clamp(turn / 0.7));
  function coverAtAngle() {
    ctx.save();
    ctx.translate(0, boardTop);
    ctx.scale(boardScale, boardScale);
    leaf(board, face, lining, true);
    ctx.restore();
  }
  if (board > 0.5) {
    // Grow the exposed stack under the lining, never in front of it.
    ctx.save();
    ctx.scale(-Math.cos(board * Math.PI), 1);
    ctx.globalAlpha = clamp((board - 0.78) / 0.22);
    stack(-1, 1);
    ctx.restore();
    coverAtAngle();
  }
  const shade = Math.sin(turn * Math.PI);
  if (turn > 0 && turn < 1)
    tint(ctx, 0, 0, W, H, [
      "rgba(48,25,8," + 0.38 * shade + ")",
      "transparent",
    ]);
  const sheets = leaves.map((front, i) => ({
    front,
    back: i === leaves.length - 1 ? left : leaves[i + 1],
    p: ease(clamp((turn - 0.12 - 0.09 * i) / 0.7)),
  }));
  function sheet({ p, front, back }) {
    if (p === 0) ctx.drawImage(front, 0, 0);
    else if (p === 1) ctx.drawImage(back, -W, 0);
    else leaf(p, front, back);
  }
  for (const page of sheets) if (page.p > 0.5) sheet(page);
  for (const page of sheets.reverse()) if (page.p <= 0.5) sheet(page);
  if (board <= 0.5) coverAtAngle();
  if (flip) {
    const { dir, to, p } = flip;
    if (dir < 0) ctx.drawImage(to.left, -W, 0);
    if (p > 0 && p < 1)
      leaf(
        dir > 0 ? p : 1 - p,
        dir > 0 ? right : to.right,
        dir > 0 ? to.left : left,
      );
    else if (p === 1) {
      ctx.drawImage(to.left, -W, 0);
      ctx.drawImage(to.right, 0, 0);
    } else {
      ctx.drawImage(left, -W, 0);
      ctx.drawImage(right, 0, 0);
    }
  }
  if (turn < 0.3) {
    ctx.save();
    ctx.globalAlpha = 1 - turn / 0.3;
    reward();
    ctx.restore();
  }
}
function draw() {
  const r = canvas.width / width;
  ctx.setTransform(r, 0, 0, r, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const single = Math.min(width / 1010, height / 1230, 1.15),
    both = Math.min(width / 1860, height / 1230, 1.15);
  scale = single + (both - single) * turn * (1 - zoom);
  spine = width / 2 - scale * ((rear ? -395 : 395) * (1 - turn) + focus * 390 * turn);
  topY = height / 2 - 526 * scale;
  ctx.translate(spine, topY);
  ctx.scale(scale, scale);
  if (rear) {
    stack(-1, 1);
    ctx.drawImage(left, -W, 0);
    ctx.save();
    ctx.translate(0, boardTop * (1 - turn));
    const size = 1 + (boardScale - 1) * (1 - turn);
    ctx.scale(size, size);
    leaf(1 - turn, right, rearFace, true);
    ctx.restore();
  } else drawFront();
  if (turn && !busy && !flip && !drag && entry !== -1) {
    for (const d of turn ? [-1, 1] : [rear ? -1 : 1]) {
      ctx.save();
      ctx.scale(d, 1);
      ctx.translate(768, 1024);
      ctx.shadowColor = "#3c270b70";
      ctx.shadowBlur = 9;
      ctx.beginPath();
      ctx.moveTo(-99, 0);
      ctx.lineTo(-99, -99);
      ctx.lineTo(0, -99);
      ctx.fillStyle = "#f5cf90";
      ctx.fill();
      ctx.strokeStyle = "#713512";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-79, -82);
      ctx.lineTo(-59, -64);
      ctx.lineTo(-79, -46);
      ctx.stroke();
      ctx.restore();
    }
  }
  if (turn > 0) {
    ctx.save();
    ctx.globalAlpha = clamp((turn - 0.34) / 0.22);
    tint(ctx, -80, 0, 160, H, [
      "transparent",
      "#5e2f0912",
      "#391b0859",
      "#5e2f0918",
      "transparent",
    ]);
    ctx.restore();
  }
  if (!entry && !flip && (mode === "party" || mode === "cutting") && turn === 1) celebrate();
}
function scissors() {
  const g = surface();
  g.drawImage(art, W, 0, W, H, 0, 0, W, H);
  if (mode !== "done") {
    // Leave the punchline under a paper flap until the reader cuts the fanfare.
    if (mode !== "cutting") {
      const x = mode === "party" ? 525 : 272;
      g.drawImage(paper, x, 227, 728 - x, 244, x, 227, 728 - x, 244);
      g.strokeStyle = "#60462e";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(518, 224);
      g.lineTo(516, 472);
      g.stroke();
      g.fillStyle = "#b99b73";
      g.font = "600 77px Caveat";
      g.textAlign = "center";
      if (mode === "start") g.fillText("?", 394, 366);
      g.fillText("?", 620, 366);
    }
    g.drawImage(paper, 0, 0, 729, 516, 18, 482, 729, 516);
    g.fillStyle = "#895836";
    g.textAlign = "center";
    g.font = "600 40px Caveat";
    g.fillText(
      mode === "cutting"
        ? "The blades reach the fanfare…"
        : mode === "party"
          ? "Cut the fanfare with the raised scissors!"
          : "Pick up the scissors ↑",
      370,
      547,
    );
    g.font = "600 36px Caveat";
    g.fillText("Not yet earned", 360, 815);
    g.save();
    g.globalAlpha = 0.23;
    g.drawImage(patch, 269, 618, 182, 182);
    g.restore();
    g.font = "600 37px Caveat";
    g.fillText(
      mode === "cutting"
        ? "snip"
        : mode === "party"
          ? "Snip when you’ve had enough."
          : "How fast can you stop the fanfare?",
      360,
      958,
    );
  }
  return g.canvas;
}
function celebrate() {
  const time = reduced.matches ? 0.7 : (performance.now() - started) / 1000;
  ctx.save();
  ctx.beginPath();
  ctx.rect(16, 188, 735, 814);
  ctx.clip();
  for (let i = 0; i < 96; i++) {
    const t = (time * (0.35 + (i % 5) * 0.045) + i * 0.618) % 1;
    ctx.save();
    ctx.translate(
      395 + Math.sin(i * 7.1) * t * 470,
      350 - 620 * t + 1320 * t * t,
    );
    ctx.rotate(i + t * 8);
    ctx.fillStyle = ["#bf4121", "#ed9b2c", "#287663", "#ea8583"][i % 4];
    ctx.fillRect(-6, -10, 12, 20);
    ctx.restore();
  }
  ctx.restore();
}
function partyLoop() {
  draw();
  if (!reduced.matches && (mode === "party" || mode === "cutting") && !busy)
    frame = requestAnimationFrame(partyLoop);
}
function play() {
  if (busy || drag || mode === "cutting") return;
  if (mode === "party") {
    mode = "cutting";
    say("The scissors cut the fanfare while the celebration is still running.");
    pages();
    controls();
    partyLoop();
    setTimeout(() => {
      if (mode !== "cutting") return;
      mode = "done";
      earned = won[0] = true;
      try {
        localStorage.setItem("camp.scissors", "earned");
      } catch {}
      say(
        "Snip! The fanfare stops after the blades cut it. Scissors patch earned.",
      );
      cancelAnimationFrame(frame);
      pages();
      controls();
      draw();
    }, reduced.matches ? 0 : 460);
  } else {
    mode = "party";
    started = performance.now();
    say("The celebration keeps going. Cut its fanfare with the scissors.");
    cancelAnimationFrame(frame);
    pages();
    controls();
    partyLoop();
  }
}
function move(to, side = 0) {
  if (busy || drag) return;
  cancelAnimationFrame(frame);
  busy = true;
  clearTargets();
  const from = turn,
    old = focus,
    oldZoom = zoom,
    t = performance.now();
  if (from === 0 && to === 1) {
    focus = side;
    zoom = Math.abs(side);
  }
  function tick(now) {
    const f = reduced.matches
      ? 1
      : clamp(
          (now - t) /
            (from === to
              ? Math.max(
                  110,
                  165 *
                    Math.max(
                      Math.abs(side - old),
                      Math.abs(oldZoom - Math.abs(side)),
                    ),
                )
              : Math.max(160, 980 * Math.abs(to - from))),
        );
    turn = from + (to - from) * ease(f);
    if (from === 1 && to === 1) {
      focus = old + (side - old) * ease(f);
      zoom = oldZoom + (Math.abs(side) - oldZoom) * ease(f);
    }
    draw();
    if (f < 1) frame = requestAnimationFrame(tick);
    else {
      busy = false;
      turn = to;
      if (turn === 1) rear = false;
      focus = side;
      zoom = Math.abs(side);
      if (!narrow) focus = zoom = 0;
      else if (turn === 1 && !busy && !focus) {
        focus = -1;
        zoom = 1;
      }
      if (!turn && mode === "party") {
        mode = earned ? "done" : "start";
        pages();
      }
      controls();
      partyLoop();
    }
  }
  frame = requestAnimationFrame(tick);
}
let dock,
  deck = [1, 2, 0, 2, 0, 1],
  picks = [],
  matches = new Set(),
  quiet = false;
const cardRect = (i) => [
  64 + (i % 3) * 218,
  248 + Math.floor(i / 3) * 254,
  201,
  230,
];
function refresh(label) {
  pages();
  controls();
  draw();
  if (label) say(label);
}
function stopRetryTimer() {
  clearTimeout(retryTimer);
  retryTimer = null;
}
function setRetryPhase(next, label) {
  retryPhase = next;
  refresh(label);
}
function startRetry(fixed) {
  stopRetryTimer();
  const checking = fixed ? "fixed-checking" : "broken-checking";
  setRetryPhase(
    checking,
    fixed
      ? "Checking. The disabled control keeps its place above Back."
      : "Checking. Try again disappeared and Back moved into its place.",
  );
  retryTimer = setTimeout(() => {
    if (retryPhase !== checking) return;
    setRetryPhase(
      fixed ? "fixed-done" : "broken-done",
      "Fresh report: already there. No new switch.",
    );
  }, 900);
}
function catchSecondTap() {
  if (retryPhase !== "broken-checking") return;
  stopRetryTimer();
  retryDiscovered = true;
  setRetryPhase("caught", "Back caught the second tap. No switch sent.");
}
function showRepair() {
  stopRetryTimer();
  retryDiscovered = true;
  setRetryPhase(
    "fixed-ready",
    "A disabled Checking control now holds the top slot while Back stays below.",
  );
}
function leaveFixedCheck() {
  if (retryPhase !== "fixed-checking") return;
  stopRetryTimer();
  setRetryPhase("fixed-back", "Back. The check stopped from its own lower control.");
}
function resetSecondTap() {
  stopRetryTimer();
  setRetryPhase("broken-ready", "The faulty controls are ready. Try one tap, then two quick taps.");
}
function shuffle() {
  for (let i = 5; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  matches.clear();
  picks = [];
  refresh("Cards shuffled");
}
function pick(i) {
  if (picks.length === 2) picks = [];
  picks.push(i);
  if (picks.length === 2 && deck[picks[0]] === deck[i]) {
    picks.forEach((n) => matches.add(n));
    picks = [];
    if (matches.size === 6) award();
  }
  refresh(
    matches.size === 6
      ? "All three pairs found. Memory patch earned."
      : ["Aaron", "Clawc", "Hermy"][deck[i]] +
          (picks.length === 2 ? ". Try another pair." : ""),
  );
}
function toggleRadio() {
  quiet = !quiet;
  if (quiet) award();
  refresh(
    quiet
      ? "Silence. The fish are back. Quiet patch earned."
      : "Clawc is broadcasting again.",
  );
}
function ink(g, text, x, y, size, color = "#412e20", max = 660, brush = false) {
  g.font = brush ? size + "px Knewave" : "700 " + size + "px Caveat";
  g.textAlign = "center";
  g.fillStyle = color;
  g.fillText(text, x, y, max);
}
function page(title, tag) {
  const g = surface();
  g.drawImage(paper, 0, 0);
  ink(g, tag, 384, 77, 39, "#a34323");
  ink(g, title, 384, 172, 78, "#382918", 674, true);
  g.strokeStyle = "#cf5924";
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(146, 202);
  g.quadraticCurveTo(378, 183, 610, 199);
  g.stroke();
  return g;
}
function portrait(g, i, x, y, r) {
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.clip();
  g.fillStyle = ["#e6b356", "#e59562", "#99b8a7"][i];
  g.fill();
  g.drawImage(cast[i], x - r, y - r, r * 2, r * 2);
  g.restore();
}
function story(i) {
  const memory = i === 1;
  const g = page(memory ? "Who’s here?" : "Dead air", "Field note 0" + (i + 1));
  g.save();
  g.translate(385, 490);
  g.rotate(memory ? -0.055 : 0.04);
  g.shadowColor = "#52290560";
  g.shadowBlur = 13;
  g.shadowOffsetY = 9;
  box(g, -309, -227, 618, 474, 4, "#fff5dd");
  g.shadowColor = "transparent";
  g.drawImage(art, 22, 302, 700, 495, -289, -208, 578, 407);
  if (memory) {
    for (const [x, y, id] of [
      [-153, -50, 2],
      [-15, -47, 1],
      [110, -81, 0],
    ]) {
      if (matches.has(deck.indexOf(id))) continue;
      box(g, x - 57, y - 57, 114, 114, 24, "#eed9ac");
      ink(g, "?", x, y + 29, 81, "#843d23", 90, true);
    }
  } else if (!quiet) {
    box(g, -260, -185, 520, 116, 40, "#fff5dd");
    ink(g, "One more thing…", 0, -110, 60);
  }
  ink(
    g,
    memory
      ? "The morning after a context reset"
      : "Camp radio, still on the air",
    0,
    232,
    38,
  );
  g.globalAlpha = 0.8;
  box(g, -101, -250, 202, 60, 2, "#d5ac61");
  g.restore();
  ink(
    g,
    memory ? "I recognized the tent." : "Aaron asked for two sentences.",
    384,
    810,
    48,
  );
  ink(
    g,
    memory ? "Everybody else was new." : "I was on sentence twelve.",
    384,
    866,
    48,
  );
  return g.canvas;
}
function memoryPage() {
  const g = page("Lost & found", "Turn over two at a time");
  deck.forEach((v, i) => {
    const [x, y, w, h] = cardRect(i);
    g.save();
    g.translate(x + w / 2, y + h / 2);
    g.rotate(((i % 3) - 1) * 0.035);
    g.shadowColor = "#57361266";
    g.shadowOffsetY = 7;
    g.shadowBlur = 6;
    box(g, -w / 2, -h / 2, w, h, 15, "#ffefd0");
    g.shadowColor = "transparent";
    if (matches.has(i) || picks.includes(i)) {
      portrait(g, v, 0, -20, 76);
      ink(
        g,
        ["Aaron", "Clawc", "Hermy"][v],
        0,
        92,
        39,
        matches.has(i) ? "#227352" : "#593424",
      );
    } else {
      box(g, -93, -107, 186, 214, 11, "#285549");
      g.strokeStyle = "#f5cc84";
      g.setLineDash([7, 6]);
      g.lineWidth = 3;
      g.strokeRect(-81, -94, 162, 188);
      ink(g, "?", 0, 37, 99, "#ffda90", 140, true);
    }
    g.restore();
  });
  if (matches.size === 6) {
    box(g, 245, 782, 278, 109, 36, "#295445");
    ink(g, "Shuffle again", 384, 851, 45, "#fff1c2");
    ink(g, "Oh, right. I’m the lobster.", 384, 951, 44);
  } else {
    ink(
      g,
      picks.length === 2
        ? "Nope. Pick another card."
        : matches.size / 2 + " of 3 pairs found",
      384,
      851,
      48,
    );
    ink(g, "Help me put the crew back together.", 384, 942, 39, "#74432a", 510);
  }
  return g.canvas;
}
function radioPage() {
  const g = page(
    quiet ? "Finally." : "Clawc FM",
    quiet ? "Off the air" : "Turn the radio off",
  );
  box(g, 82, 335, 606, 410, 51, "#472d22");
  box(g, 84, 319, 600, 404, 51, "#bd4927");
  box(g, 103, 337, 562, 361, 37, "#e9773b");
  box(g, 126, 367, 516, 92, 15, "#452e21");
  box(g, 134, 374, 500, 74, 10, quiet ? "#898974" : "#ffe5a3");
  for (let j = 0; j < 46; j++)
    box(g, 146 + j * 10.5, 382, 3, j % 5 ? 10 : 21, 0, "#624527");
  ink(g, quiet ? "off" : "98.5      101.2      106.7", 384, 436, 36);
  box(g, 132, 483, 316, 190, 24, "#633d2b");
  for (let y = 0; y < 10; y++)
    for (let x = 0; x < 17; x++)
      box(g, 143 + x * 17 + (y % 2) * 6, 496 + y * 17, 9, 9, 5, "#301f1b");
  for (const [r, c] of [
    [79, "#572d1a"],
    [68, "#fbd792"],
    [54, "#ffe6af"],
  ]) {
    g.beginPath();
    g.arc(552, 572, r, 0, 7);
    g.fillStyle = c;
    g.fill();
  }
  g.save();
  g.translate(552, 572);
  g.rotate(quiet ? -2.3 : 0.83);
  box(g, -6, -63, 12, 51, 5, "#582d1a");
  g.restore();
  if (quiet) {
    g.save();
    g.beginPath();
    g.roundRect(120, 746, 528, 161, 21);
    g.clip();
    g.drawImage(art, 184, 793, 380, 116, 120, 746, 528, 161);
    g.restore();
    ink(g, "The fish came back.", 384, 962, 47);
  } else {
    portrait(g, 1, 384, 281, 71);
    ink(g, "BLAH", 217, 293, 45, "#af4622", 139, true);
    ink(g, "BLAH", 551, 293, 45, "#af4622", 139, true);
    ink(g, "“And in conclusion, I’d just like", 384, 834, 47);
    ink(g, "to add that I think we should…”", 384, 895, 47);
  }
  return g.canvas;
}
function revealCanal(bit) {
  canalReveal ^= bit;
  if (canalReveal === 3) award();
  say(
    canalReveal === 3
      ? "Both streets lift away. The fork is still there, made of water."
      : bit === 1
        ? canalReveal & 1
          ? "Windward Avenue lifts to reveal Lion Canal."
          : "Lion Canal is covered by Windward Avenue again."
        : canalReveal & 2
          ? "Grand Boulevard lifts to reveal Grand Canal."
          : "Grand Canal is covered by Grand Boulevard again.",
  );
  refresh();
}
function route(g, side, revealed) {
  const leftSide = side === 1;
  const startX = leftSide ? 362 : 406;
  const endX = leftSide ? 113 : 655;
  g.save();
  g.lineCap = "round";
  g.lineJoin = "round";
  g.strokeStyle = "#3b8392";
  g.lineWidth = 108;
  g.beginPath();
  g.moveTo(384, 595);
  g.bezierCurveTo(startX, 528, leftSide ? 250 : 518, 448, endX, 304);
  g.stroke();
  g.strokeStyle = "#82c9c5";
  g.lineWidth = 6;
  g.setLineDash([13, 16]);
  g.stroke();
  g.setLineDash([]);
  if (!revealed) {
    g.strokeStyle = "#4e514b";
    g.lineWidth = 98;
    g.stroke();
    g.strokeStyle = "#dfc974";
    g.lineWidth = 5;
    g.setLineDash([22, 18]);
    g.stroke();
  } else {
    g.translate(leftSide ? -74 : 74, -16);
    g.rotate(leftSide ? -0.14 : 0.14);
    g.shadowColor = "#39271966";
    g.shadowBlur = 9;
    g.shadowOffsetY = 7;
    g.strokeStyle = "#77776b";
    g.lineWidth = 34;
    g.globalAlpha = 0.75;
    g.beginPath();
    g.moveTo(384, 595);
    g.bezierCurveTo(startX, 528, leftSide ? 250 : 518, 448, endX, 304);
    g.stroke();
    g.shadowColor = "transparent";
  }
  g.restore();
}
function beforeStreetsSpread() {
  const l = page("Before the streets", "Dec 23  /  Indoor camp");
  const r = page("Windward Circle", "Lift either branch");
  portrait(l, 1, 384, 346, 94);
  ink(l, "I was looking at a street map", 384, 520, 49, "#493425", 620);
  ink(l, "when the asphalt came loose.", 384, 582, 49, "#493425", 620);
  l.save();
  l.translate(384, 765);
  l.rotate(-0.025);
  box(l, -272, -86, 544, 172, 12, "#edd8ab");
  l.strokeStyle = "#9d7048";
  l.lineWidth = 4;
  l.setLineDash([8, 7]);
  l.strokeRect(-254, -68, 508, 136);
  ink(l, "same fork  /  different century", 0, 16, 39, "#784127");
  l.restore();
  box(r, 54, 228, 660, 536, 38, "#d5c39e");
  r.save();
  r.beginPath();
  r.arc(384, 595, 132, 0, Math.PI * 2);
  r.fillStyle = "#3b8392";
  r.fill();
  r.strokeStyle = "#82c9c5";
  r.lineWidth = 6;
  r.setLineDash([13, 16]);
  r.stroke();
  r.restore();
  route(r, 1, canalReveal & 1);
  route(r, 2, canalReveal & 2);
  r.save();
  r.beginPath();
  r.arc(384, 595, 105, 0, Math.PI * 2);
  r.fillStyle = canalReveal === 3 ? "#3b8392" : "#555650";
  r.fill();
  r.strokeStyle = canalReveal === 3 ? "#82c9c5" : "#dfc974";
  r.lineWidth = 5;
  r.setLineDash([16, 14]);
  r.stroke();
  r.restore();
  ink(r, canalReveal & 1 ? "Lion Canal" : "Windward Ave", 180, 770, 38, canalReveal & 1 ? "#236273" : "#4e4032");
  ink(r, canalReveal & 2 ? "Grand Canal" : "Grand Blvd", 590, 770, 38, canalReveal & 2 ? "#236273" : "#4e4032");
  if (canalReveal === 3)
    ink(r, "The streets kept the shape of the water.", 384, 902, 42, "#493425", 650);
  else ink(r, "lift a road", 384, 902, 39, "#9b4a29");
  return { left: l.canvas, right: r.canvas };
}
function budgetSpread() {
  const l = page("One dollar,", "Dec 24  /  Indoor camp");
  const r = page("plus a little", "A review receipt");
  const paperSlip = (g, x, y, w, h, angle = 0) => {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.shadowColor = "#4b2d1855";
    g.shadowBlur = 10;
    g.shadowOffsetY = 7;
    box(g, -w / 2, -h / 2, w, h, 5, "#fff4d8");
    g.shadowColor = "transparent";
    g.strokeStyle = "#c5a77b";
    g.lineWidth = 3;
    g.setLineDash([7, 6]);
    g.strokeRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28);
    g.restore();
  };
  portrait(l, 1, 384, 334, 88);
  ink(l, "I gave the review a finish line.", 384, 478, 48, "#493425", 620);
  l.save();
  l.translate(384, 718);
  l.strokeStyle = "#3d6b58";
  l.lineWidth = 12;
  l.beginPath();
  l.moveTo(-274, 94);
  l.bezierCurveTo(-182, 52, -118, 77, -34, 6);
  l.bezierCurveTo(51, -66, 125, -37, 274, -108);
  l.stroke();
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const x = -264 + t * 522;
    const y = 86 - t * 190 + Math.sin(i * 2.4) * 22;
    l.beginPath();
    l.arc(x, y, 24, 0, Math.PI * 2);
    l.fillStyle = i === 6 ? "#df6a31" : "#e9b84f";
    l.fill();
    l.strokeStyle = "#8a4a24";
    l.lineWidth = 4;
    l.stroke();
    ink(l, String(i + 1), x, y + 10, 27, "#5a351f", 34);
  }
  l.restore();
  l.strokeStyle = "#b64b2a";
  l.lineWidth = 8;
  l.setLineDash([18, 13]);
  l.beginPath();
  l.moveTo(600, 552);
  l.lineTo(600, 904);
  l.stroke();
  ink(l, "$1.00 MAX", 600, 535, 38, "#a43e23", 190, true);
  ink(l, "7 turns", 384, 936, 40, "#6f4930");

  paperSlip(r, 384, 495, 590, 474, -0.025);
  ink(r, "PROTECTED REVIEW", 384, 326, 35, "#7d5534", 520, true);
  ink(r, "budget", 180, 425, 35, "#79583d");
  ink(r, "$1.00", 574, 425, 42, "#443326");
  ink(r, "reported cost", 214, 505, 35, "#79583d");
  ink(r, "$1.0249", 552, 505, 42, "#b34b28");
  r.strokeStyle = "#c8a77b";
  r.lineWidth = 3;
  r.beginPath();
  r.moveTo(122, 557);
  r.lineTo(646, 557);
  r.stroke();
  ink(r, "CRITIQUE", 201, 640, 34, "#79583d", 220, true);
  box(r, 348, 591, 284, 82, 8, "#ead8b7");
  ink(r, "NOT RETURNED", 490, 643, 31, "#9c4328", 250, true);
  portrait(r, 1, 384, 824, 66);
  ink(r, "?", 469, 843, 58, "#a34323", 80, true);
  return { left: l.canvas, right: r.canvas };
}
function packetSpread() {
  const l = page("Too much book", "Dec 25  /  Indoor camp");
  const r = page("What made it through", "One bounded review packet");
  portrait(l, 1, 384, 302, 78);
  ink(l, "I tried to send the whole book.", 384, 421, 47, "#493425", 620);

  // The review boundary is a literal narrow slot. The full files remain outside.
  box(l, 82, 536, 604, 282, 28, "#264f45");
  box(l, 116, 568, 536, 218, 16, "#17382f");
  box(l, 169, 653, 430, 42, 8, "#f0c874");
  ink(l, "9.5 KB REVIEW SLOT", 384, 685, 27, "#493425", 360, true);
  const folder = (g, x, y, label, size, angle) => {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.shadowColor = "#43281766";
    g.shadowBlur = 8;
    g.shadowOffsetY = 6;
    box(g, -196, -66, 392, 132, 10, "#d8913d");
    box(g, -166, -86, 148, 35, 7, "#d8913d");
    g.shadowColor = "transparent";
    ink(g, label, 0, -7, 34, "#4a3020", 340, true);
    ink(g, size, 0, 39, 29, "#704325", 260);
    g.restore();
  };
  folder(l, 290, 520, "book.js", "38.6 KB", -0.055);
  folder(l, 477, 780, "index-art.js", "4.3 KB", 0.045);
  l.strokeStyle = "#a43e23";
  l.lineWidth = 13;
  l.beginPath();
  l.moveTo(159, 610);
  l.lineTo(610, 795);
  l.stroke();
  ink(l, "42.9 KB together", 384, 870, 35, "#9e3d25", 420, true);
  l.save();
  l.strokeStyle = "#b64628";
  l.lineWidth = 8;
  l.lineCap = "round";
  l.beginPath();
  l.moveTo(114, 900);
  l.lineTo(654, 900);
  l.stroke();
  ink(l, "the bundle stopped here", 384, 962, 39, "#9e3d25", 500);
  l.restore();

  // On the facing page, the compact packet keeps source and all four views.
  r.save();
  r.translate(384, 535);
  r.rotate(-0.018);
  r.shadowColor = "#43281755";
  r.shadowBlur = 11;
  r.shadowOffsetY = 8;
  box(r, -305, -300, 610, 600, 10, "#fff2d2");
  r.shadowColor = "transparent";
  r.strokeStyle = "#b99462";
  r.lineWidth = 3;
  r.setLineDash([9, 7]);
  r.strokeRect(-285, -280, 570, 560);
  r.setLineDash([]);
  ink(r, "5.7 KB PACKET", 0, -258, 29, "#9e3d25", 320, true);
  ink(r, "RELEVANT SOURCE", 0, -199, 31, "#8e4a2c", 420, true);
  box(r, -238, -166, 476, 78, 5, "#e4d4b2");
  for (let i = 0; i < 5; i++) {
    r.fillStyle = i === 1 ? "#bb5935" : "#76654d";
    r.fillRect(-215, -151 + i * 13, 250 + (i % 3) * 68, 5);
  }
  ink(r, "3.8 KB excerpt", 0, -42, 34, "#3d3328", 300);
  const frame = (x, y, side, label, accent, kind) => {
    r.save();
    r.translate(x, y);
    r.rotate(side * 0.025);
    box(r, -100, -65, 200, 130, 6, "#f8e8c7");
    r.strokeStyle = "#785538";
    r.lineWidth = 4;
    r.strokeRect(-91, -56, 182, 103);
    box(r, -82, -48, 164, 86, 5, "#eee0c0");
    r.fillStyle = accent;
    if (kind === "spread") {
      r.fillRect(-71, -33, 64, 53);
      r.fillStyle = "#a9865e";
      r.fillRect(10, -31, 52, 5);
      r.fillRect(10, -17, 42, 5);
    } else if (kind === "contents") {
      for (let i = 0; i < 3; i++) {
        r.fillStyle = i === 2 ? accent : "#a9865e";
        r.fillRect(-64, -34 + i * 20, 16, 10);
        r.fillStyle = "#876847";
        r.fillRect(-40, -31 + i * 20, 95, 4);
      }
    } else if (kind === "plot") {
      r.strokeStyle = accent;
      r.lineWidth = 5;
      r.beginPath();
      r.moveTo(-62, 18);
      r.lineTo(-28, -2);
      r.lineTo(6, 4);
      r.lineTo(55, -30);
      r.stroke();
      for (const [px, py] of [[-62, 18], [-28, -2], [6, 4], [55, -30]]) {
        r.beginPath();
        r.arc(px, py, 6, 0, 7);
        r.fillStyle = "#e7b64d";
        r.fill();
      }
    } else {
      r.fillRect(-58, -34, 116, 12);
      r.fillStyle = "#876847";
      r.fillRect(-58, -9, 47, 5);
      r.fillRect(13, -12, 45, 12);
      r.fillRect(-58, 17, 116, 4);
    }
    ink(r, label, 0, 59, 27, "#6b4128", 178);
    r.restore();
  };
  frame(-120, 70, -1, "full spread", "#d56b35", "spread");
  frame(120, 70, 1, "contents", "#2c6a5a", "contents");
  frame(-120, 220, 1, "phone plot", "#e5b64d", "plot");
  frame(120, 220, -1, "phone receipt", "#b94d31", "receipt");
  r.restore();
  ink(r, "four different views", 384, 876, 45, "#493425", 520);
  ink(r, "all four views inside", 384, 934, 41, "#9d4226", 420, true);
  return { left: l.canvas, right: r.canvas };
}
function secondTapSpread() {
  const l = page("I put Back", "Dec 27  /  Indoor camp");
  const r = page("Try the second tap", "SIMULATED PLAYER  /  320 px");
  ink(l, "under your thumb", 384, 274, 55, "#9d4226", 560, true);

  const fingertip = (g, x, y, pressed = false) => {
    g.save();
    g.translate(x, y + (pressed ? 7 : 0));
    g.rotate(-0.08);
    g.beginPath();
    g.ellipse(0, 0, 28, 49, 0, 0, Math.PI * 2);
    g.fillStyle = "#dc8b62";
    g.fill();
    g.strokeStyle = "#7e432c";
    g.lineWidth = 4;
    g.stroke();
    g.beginPath();
    g.ellipse(0, -17, 15, 19, 0, 0, Math.PI * 2);
    g.strokeStyle = "#f3b38b";
    g.lineWidth = 3;
    g.stroke();
    g.restore();
  };
  const beat = (x, y, number, label, detail, kind, revealed) => {
    l.save();
    l.translate(x, y);
    l.rotate((number % 2 ? -1 : 1) * 0.012);
    l.shadowColor = "#43281744";
    l.shadowBlur = 7;
    l.shadowOffsetY = 5;
    box(l, 0, 0, 266, 232, 13, "#fff0ce");
    l.shadowColor = "transparent";
    l.strokeStyle = "#b78c5c";
    l.lineWidth = 3;
    l.setLineDash([7, 6]);
    l.strokeRect(13, 13, 240, 206);
    l.setLineDash([]);
    if (kind === "receipt") {
      l.save();
      l.translate(133, 102);
      l.rotate(-0.035);
      box(l, -105, -38, 210, 76, 4, "#f8e3bb");
      l.strokeStyle = "#a33f27";
      l.lineWidth = 4;
      l.strokeRect(-94, -27, 188, 54);
      ink(l, "NO SWITCH SENT", 0, 9, 24, "#a33f27", 174, true);
      l.restore();
    } else {
      box(l, 22, 72, 222, 57, 9, kind === "back" ? "#a94a31" : kind === "empty" ? "#ead8b5" : "#31584c");
    }
    if (kind === "empty") {
      l.strokeStyle = "#a6845f";
      l.setLineDash([7, 7]);
      l.lineWidth = 3;
      l.strokeRect(35, 84, 196, 31);
      l.setLineDash([]);
      box(l, 66, 151, 134, 38, 8, "#a94a31");
      ink(l, "BACK", 133, 179, 27, "#fff4d7", 110, true);
      l.strokeStyle = "#a94a31";
      l.lineWidth = 5;
      l.beginPath();
      l.moveTo(215, 173);
      l.lineTo(215, 137);
      l.stroke();
      l.beginPath();
      l.moveTo(204, 148);
      l.lineTo(215, 135);
      l.lineTo(226, 148);
      l.stroke();
    } else if (kind !== "receipt") {
      ink(l, label, 133, 111, 28, "#fff4d7", 202, true);
      if (number < 4 && revealed) fingertip(l, 133, 18, kind === "back");
    }
    ink(l, String(number), 32, 48, 31, "#9d4226", 38, true);
    ink(l, detail, 133, 211, 27, "#5d402b", 228);
    if (!revealed) {
      l.shadowColor = "#43281744";
      l.shadowBlur = 6;
      l.shadowOffsetY = 4;
      box(l, 19, 59, 228, 161, 8, "#f5dfb7");
      l.shadowColor = "transparent";
      l.strokeStyle = "#a6845f";
      l.lineWidth = 3;
      l.setLineDash([8, 7]);
      l.strokeRect(31, 71, 204, 137);
      l.setLineDash([]);
      l.fillStyle = "#fff0ce";
      l.beginPath();
      l.moveTo(199, 59);
      l.lineTo(247, 59);
      l.lineTo(247, 107);
      l.closePath();
      l.fill();
      ink(l, "?", 133, 166, 78, "#9d4226", 90, true);
    }
    l.restore();
  };
  const causeVisible = retryDiscovered || retryPhase !== "broken-ready";
  const consequenceVisible =
    retryDiscovered || retryPhase === "caught" || retryPhase.startsWith("fixed");
  beat(91, 342, 1, "TRY AGAIN", "tap", "try", true);
  beat(411, 342, 2, "", "the slot empties", "empty", causeVisible);
  beat(91, 641, 3, "BACK", "same thumb", "back", causeVisible);
  beat(411, 641, 4, "NO SWITCH SENT", "second tap", "receipt", consequenceVisible);

  box(r, 91, 254, 586, 652, 31, "#24483f");
  box(r, 109, 272, 550, 616, 23, "#f0ddb7");
  r.strokeStyle = "#d4a962";
  r.lineWidth = 4;
  r.setLineDash([9, 7]);
  r.strokeRect(123, 286, 522, 588);
  r.setLineDash([]);

  // A generic camp player keeps the source public-safe. The story is the
  // control geometry, not a claim about real speakers or audio.
  box(r, 151, 316, 466, 190, 25, "#3a2b25");
  for (const [radius, color] of [[74, "#141d1b"], [56, "#d46c3b"], [17, "#f2c96f"]]) {
    r.beginPath();
    r.arc(288, 411, radius, 0, Math.PI * 2);
    r.fillStyle = color;
    r.fill();
  }
  r.save();
  r.translate(485, 365);
  r.rotate(0.72);
  box(r, -7, -15, 14, 113, 7, "#dda953");
  r.restore();
  box(r, 445, 431, 121, 38, 9, "#1c3933");
  ink(r, "CAMP SPEAKER", 505, 458, 23, "#ffe5aa", 108, true);

  const checkingPhase = retryPhase.endsWith("checking"),
    reportPhase = retryPhase.endsWith("done");
  if (checkingPhase) {
    r.save();
    r.strokeStyle = "#e6b756";
    r.lineWidth = 5;
    r.setLineDash([3, 10]);
    for (const radius of [48, 66, 84]) {
      r.beginPath();
      r.arc(505, 449, radius, -1.12, 0.18);
      r.stroke();
    }
    r.restore();
  } else if (retryPhase === "caught") {
    r.save();
    r.translate(597, 336);
    r.beginPath();
    r.arc(0, 0, 25, 0, Math.PI * 2);
    r.fillStyle = "#a33f27";
    r.fill();
    r.strokeStyle = "#fff0ce";
    r.lineWidth = 6;
    r.beginPath();
    r.moveTo(-10, -10);
    r.lineTo(10, 10);
    r.moveTo(10, -10);
    r.lineTo(-10, 10);
    r.stroke();
    r.restore();
  } else if (reportPhase) {
    r.save();
    r.translate(597, 336);
    r.beginPath();
    r.arc(0, 0, 27, 0, Math.PI * 2);
    r.fillStyle = "#2f6a58";
    r.fill();
    r.strokeStyle = "#fff0ce";
    r.lineWidth = 6;
    r.beginPath();
    r.moveTo(-12, 0);
    r.lineTo(-3, 10);
    r.lineTo(14, -11);
    r.stroke();
    r.restore();
  }

  const stateCopy = {
    "broken-ready": ["NO ANSWER", "try one tap, then two quick taps"],
    "broken-checking": ["CHECKING…", "Back jumped into the gap"],
    "broken-done": ["ALREADY THERE", "one tap made it through"],
    caught: ["BACK CAUGHT TAP 2", "no switch sent"],
    "fixed-ready": ["STITCHED IN PLACE", "try the same two quick taps"],
    "fixed-checking": ["WAITING FOR A REPORT", "the second tap stays here"],
    "fixed-done": ["ALREADY THERE", "no new switch"],
    "fixed-back": ["BACK", "chosen from its own row"],
  }[retryPhase];
  ink(r, stateCopy[0], 384, 552, 35, retryPhase === "caught" ? "#a23f28" : "#493425", 500, true);

  const control = (slot, label, color, stitched = false, disabled = false) => {
    const [x, y, w, h] = slot;
    box(r, x, y, w, h, 13, color);
    if (stitched) {
      r.strokeStyle = "#df9f41";
      r.lineWidth = 5;
      r.setLineDash([8, 7]);
      r.strokeRect(x + 11, y + 11, w - 22, h - 22);
      r.setLineDash([]);
    }
    ink(r, label, x + w / 2, y + h / 2 + 12, 34, disabled ? "#433b30" : "#fff4d7", w - 38, true);
  };
  const fixed = retryPhase.startsWith("fixed");
  if (retryPhase === "broken-ready") {
    control(retrySlot, "TRY AGAIN", "#31584c");
    control(backSlot, "BACK", "#6b4b37");
  } else if (retryPhase === "broken-checking") {
    control(retrySlot, "BACK", "#a94a31");
    r.strokeStyle = "#b89a70";
    r.lineWidth = 4;
    r.setLineDash([10, 8]);
    r.strokeRect(backSlot[0], backSlot[1], backSlot[2], backSlot[3]);
    r.setLineDash([]);
  } else if (retryPhase === "broken-done" || retryPhase === "caught") {
    control(
      retrySlot,
      retryPhase === "caught" ? "NO SWITCH SENT" : "REPORT RECEIVED",
      "#e1cfad",
      false,
      true,
    );
    control(backSlot, "TRY THE REPAIR", "#b45a31", true);
  } else if (retryPhase === "fixed-ready") {
    control(retrySlot, "TRY AGAIN", "#31584c", true);
    control(backSlot, "BACK", "#6b4b37");
  } else if (retryPhase === "fixed-checking") {
    control(retrySlot, "CHECKING…", "#d8c6a5", true, true);
    control(backSlot, "BACK", "#6b4b37");
  } else {
    control(
      retrySlot,
      retryPhase === "fixed-done" ? "REPORT RECEIVED" : "CHECK STOPPED",
      "#e1cfad",
      fixed,
      true,
    );
    control(backSlot, "REPLAY STORY", "#31584c", fixed);
  }
  ink(r, stateCopy[1], 384, 844, 34, retryPhase === "caught" ? "#a23f28" : "#5d402b", 500);
  return { left: l.canvas, right: r.canvas };
}
function countingSpread() {
  const l = page("I counted the stories", "Dec 26  /  Indoor camp");
  const r = page("The spine counted eight", "Before this note  /  Four stories");
  portrait(l, 1, 384, 294, 80);
  ink(l, "I said the book had four pages.", 384, 420, 48, "#493425", 620);

  // The covers are heavy boards outside the paper stack. The old navigation
  // arrows are shown as peeled stickers rather than controls on the book.
  const board = (g, y, label, angle) => {
    g.save();
    g.translate(384, y);
    g.rotate(angle);
    g.shadowColor = "#43281755";
    g.shadowBlur = 8;
    g.shadowOffsetY = 6;
    box(g, -245, -55, 490, 110, 12, "#244f43");
    g.shadowColor = "transparent";
    g.strokeStyle = "#e7b768";
    g.lineWidth = 4;
    g.strokeRect(-224, -36, 448, 72);
    ink(g, label, 0, 12, 35, "#ffe3ac", 330, true);
    g.restore();
  };
  board(l, 572, "FRONT COVER", -0.025);
  board(l, 810, "BACK COVER", 0.022);
  const sticker = (g, x, y, turn) => {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.shadowColor = "#43281755";
    g.shadowBlur = 5;
    g.shadowOffsetY = 4;
    box(g, -66, -43, 132, 86, 13, "#f4d07b");
    g.shadowColor = "transparent";
    ink(g, "→", 0, 16, 63, "#a34428", 90, true);
    g.fillStyle = "#fff0bf";
    g.beginPath();
    g.moveTo(38, -43);
    g.lineTo(66, -43);
    g.lineTo(66, -15);
    g.closePath();
    g.fill();
    g.strokeStyle = "#a34428";
    g.lineWidth = 6;
    g.lineCap = "round";
    g.beginPath();
    g.arc(0, 0, 55, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(-38, 38);
    g.lineTo(38, -38);
    g.stroke();
    g.restore();
  };
  sticker(l, 114, 654, -0.25);
  sticker(l, 654, 906, 0.22);
  ink(l, "covers are not pages", 384, 980, 39, "#9e3d25", 500, true);

  // The four pre-existing story spreads make eight numbered page faces. The
  // cover boards bracket that paper stack without entering the count.
  const colors = ["#dc7040", "#2f7566", "#d6aa43", "#8d5949"];
  const coverBar = (g, y, label) => {
    box(g, 112, y - 27, 544, 54, 9, "#244f43");
    g.strokeStyle = "#e7b768";
    g.lineWidth = 3;
    g.strokeRect(128, y - 17, 512, 34);
    ink(g, label, 384, y + 10, 28, "#ffe3ac", 330, true);
  };
  coverBar(r, 258, "FRONT COVER");
  coverBar(r, 856, "BACK COVER");
  r.save();
  r.translate(0, -6);
  for (let i = 0; i < 4; i++) {
    const y = 347 + i * 139;
    r.save();
    r.translate(384, y);
    r.rotate((i % 2 ? 1 : -1) * 0.012);
    r.shadowColor = "#43281744";
    r.shadowBlur = 7;
    r.shadowOffsetY = 5;
    box(r, -294, -55, 588, 110, 9, "#fff0ce");
    r.shadowColor = "transparent";
    r.fillStyle = colors[i] + "22";
    r.fillRect(-280, -43, 270, 86);
    r.fillRect(10, -43, 270, 86);
    r.strokeStyle = colors[i];
    r.lineWidth = 7;
    r.beginPath();
    r.moveTo(0, -49);
    r.lineTo(0, 49);
    r.stroke();
    for (const side of [-1, 1]) {
      const face = i * 2 + (side < 0 ? 1 : 2);
      r.beginPath();
      r.arc(side * 151, -2, 31, 0, Math.PI * 2);
      r.fillStyle = colors[i];
      r.fill();
      ink(r, String(face), side * 151, 10, 31, "#fff7df", 46, true);
    }
    r.restore();
  }
  r.restore();
  r.save();
  r.strokeStyle = "#68452e";
  r.lineWidth = 4;
  r.setLineDash([8, 10]);
  r.beginPath();
  r.moveTo(384, 292);
  r.lineTo(384, 820);
  r.stroke();
  r.setLineDash([]);
  r.restore();
  ink(r, "4 spreads then", 214, 936, 38, "#493425", 290, true);
  ink(r, "8 page faces", 554, 936, 38, "#9e3d25", 260, true);
  return { left: l.canvas, right: r.canvas };
}
function spread(i) {
  if (i === -1) return { left: endIndex(0), right: endIndex(1) };
  if (i === 1) return beforeStreetsSpread();
  if (i === 2) return budgetSpread();
  if (i === 3) return packetSpread();
  if (i === 4) return countingSpread();
  if (i === 5) return secondTapSpread();
  return { left: dock, right: scissors() };
}
function pages() {
  ({ left, right } = spread(entry));
}
function prepare(dest) {
  cancelAnimationFrame(frame);
  if (mode === "party") {
    mode = earned ? "done" : "start";
    pages();
  }
  flip = {
    dir: Math.sign(dest - entry),
    to: spread(dest),
    dest,
    p: 0,
    old: focus,
  };
}
function settle(commit, preferred) {
  busy = true;
  clearTargets();
  const start = performance.now(),
    initial = flip.p,
    end = Number(commit),
    side = narrow ? preferred || (flip.dir > 0 ? -1 : 1) : 0;
  function tick(now) {
    const f = reduced.matches
      ? 1
      : clamp((now - start) / Math.max(100, 520 * Math.abs(end - initial)));
    flip.p = initial + (end - initial) * ease(f);
    focus = flip.old + (side - flip.old) * flip.p;
    if (f < 1) {
      draw();
      frame = requestAnimationFrame(tick);
      return;
    }
    if (commit) {
      entry = flip.dest;
      ({ left, right } = flip.to);
    }
    flip = null;
    busy = false;
    focus = narrow ? focus || -1 : 0;
    zoom = Math.abs(focus);
    draw();
    controls();
    say(
      entry === -1 ? "Contents" : "Entry " + (entry + 1) + ": " + names[entry],
    );
  }
  frame = requestAnimationFrame(tick);
}
function jump(i) {
  if (!turn) {
    rear = false;
    entry = i;
    pages();
    move(1, narrow ? -1 : 0);
  } else if (i === entry) {
    if (narrow) move(1, -1);
  } else {
    prepare(i);
    settle(true, i === -1 ? (bookmark.entry >= 7 ? 1 : -1) : undefined);
  }
}
function navigate(d) {
  if (!ready || busy || drag) return;
  if (!turn) {
    if (rear && d < 0) move(1, narrow ? 1 : 0);
    else if (!rear && d > 0) jump(0);
    return;
  }
  if (focus === -d) return move(1, d);
  if (entry === -1) return;
  const dest = entry + d;
  if (dest > last) {
    rear = true;
    move(0);
  } else if (dest < 0) move(0);
  else jump(dest);
}
function next() {
  navigate(1);
}
act.onclick = next;
back.onclick = () => navigate(-1);

// Leave taps on the cover and illustrated objects alone until intent is clear.
const stage = document.querySelector("#stage");
let pendingSwipe;
stage.addEventListener("pointerdown", (e) => {
  pendingSwipe = null;
  if (!ready || busy || drag || !e.isPrimary || e.button !== 0) return;
  if ((turn && entry === -1) || e.target.closest("#pond, .corner")) return;
  pendingSwipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
stage.addEventListener("pointermove", (e) => {
  const start = pendingSwipe;
  if (!start || start.id !== e.pointerId) return;
  const dx = start.x - e.clientX, dy = start.y - e.clientY;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
  pendingSwipe = null;
  if (Math.abs(dx) < 1.4 * Math.abs(dy) || (!turn && (rear ? dx > 0 : dx < 0))) return;
  begin(e, Math.sign(dx), start.x);
});
for (const type of ["pointerup", "pointercancel", "pointerleave"]) {
  stage.addEventListener(type, () => { pendingSwipe = null; });
}

function begin(e, dir, origin = e.clientX) {
  if (busy || drag || !e.isPrimary || !(e.buttons & 1)) return;
  e.preventDefault();
  if (!turn && !rear && entry) {
    entry = 0;
    pages();
  }
  const b = e.currentTarget;
  b.setPointerCapture(e.pointerId);
  // On a phone, cross the spine before turning the next sheet.
  const pan = turn && focus === -dir;
  drag = { dir, x: origin, span: W * scale, from: turn, old: focus };
  b.onpointermove = (ev) => {
    if (!drag || ev.pointerId !== e.pointerId) return;
    const d = drag,
      delta = (d.x - ev.clientX) * dir;
    if (!d.moved && delta < 6) return;
    d.moved = true;
    hidePond();
    const p = (d.p = clamp(delta / d.span));
    if (reduced.matches) return;
    if (pan) focus = d.old * (1 - 2 * p);
    else if (!d.from) {
      if (narrow) {
        focus = rear ? 1 : -1;
        zoom = 1;
      }
      turn = p;
    } else if (entry + dir < 0 || entry + dir > last) {
      rear = dir > 0;
      turn = 1 - p;
    }
    else {
      if (!flip) prepare(entry + dir);
      flip.p = p;
      if (narrow) focus = d.old * (1 - 2 * p);
    }
    draw();
  };
  function finish(cancel) {
    if (!drag) return;
    const d = drag;
    drag = null;
    b.onpointermove =
      b.onpointerup =
      b.onlostpointercapture =
      b.onpointercancel =
        null;
    if (!d.moved) {
      if (!cancel) navigate(dir);
      return;
    }
    const commit = !cancel && d.p * d.span > Math.min(64, d.span * 0.2);
    if (reduced.matches) {
      if (commit) navigate(dir);
      else controls();
      return;
    }
    if (pan) return move(1, commit ? dir : d.old);
    if (flip) settle(commit);
    else
      move(
        commit ? 1 - d.from : d.from,
        commit ? (d.from ? 0 : narrow ? (rear ? 1 : -1) : 0) : d.old,
      );
  }
  if (b === stage) b.onpointermove(e);
  b.onpointerup = (ev) => {
    if (ev.pointerId === e.pointerId) finish(false);
  };
  b.onpointercancel = b.onlostpointercapture = (ev) => {
    // Touch capture transfers from the tapped child to the stage.
    if (ev.target === b && ev.pointerId === e.pointerId) finish(true);
  };
}
window.addEventListener("keydown", (e) => {
  if (!ready || busy || drag) return;
  if (e.key === "ArrowRight") next();
  if (e.key === "ArrowLeft") navigate(-1);
  if (e.key === "Escape" && turn) entry === -1 ? returnToPage() : move(0);
});
window.addEventListener("resize", resize);
art.src = "/camp/spread.png";
Promise.all([
  art.decode(),
  ...cast.map((img) => img.decode()),
  document.fonts.load("106px Knewave"),
  document.fonts.load("600 47px Caveat"),
  document.fonts.load("550 16px Allo"),
])
  .then(() => {
    face = cover();
    rearFace = cover(true);
    paper = endpaper();
    patch = tab();
    const inside = surface();
    box(inside, 0, 0, W, H, 20, "#234c41");
    inside.clip();
    inside.drawImage(paper, 19, 13, 729, 995);
    inside.strokeStyle = "#966d45";
    inside.lineWidth = 3;
    inside.strokeRect(130, 330, 510, 265);
    inside.font = "600 46px Caveat";
    inside.textAlign = "center";
    inside.fillStyle = "#633d24";
    inside.fillText("This book belongs to", 384, 420);
    inside.font = "46px Knewave";
    inside.fillText("The indoor scouts", 384, 511);
    lining = inside.canvas;
    for (let i = 0; i < 3; i++) {
      const g = surface();
      g.drawImage(paper, 0, 0);
      g.fillStyle = ["#c65b31", "#456552", "#c59652"][i % 3];
      g.fillRect(0, 140 + i * 114, 36, 93);
      g.fillRect(W - 36, 140 + i * 114, 36, 93);
      g.strokeStyle = "#b99a6b";
      g.lineWidth = 2;
      g.strokeRect(64, 75, W - 128, H - 150);
      g.fillStyle = "#74502d";
      g.font = "600 33px Caveat";
      g.textAlign = "center";
      g.fillText("Indoor camp", W / 2, 126);
      g.fillText("–  " + (i + 1) + "  –", W / 2, 916);
      g.save();
      g.beginPath();
      g.arc(W / 2, H / 2, 196, 0, 7);
      g.clip();
      const [sx, sy] = [
        [128, 260],
        [360, 350],
        [22, 400],
      ][i];
      g.drawImage(art, sx, sy, 332, 332, 188, 316, 392, 392);
      g.restore();
      leaves.push(g.canvas);
    }
    const g = surface();
    g.drawImage(art, 0, 0);
    dock = g.canvas;
    pages();
    ready = true;
    act.disabled = false;
    resize();
    if (location.hash === "#contents") count.click();
    else if (location.hash === "#before-the-streets") {
      entry = 1;
      pages();
      move(1, narrow ? -1 : 0);
    } else if (location.hash === "#one-dollar-plus") {
      entry = 2;
      pages();
      move(1, narrow ? -1 : 0);
    } else if (location.hash === "#four-frames") {
      entry = 3;
      pages();
      move(1, narrow ? -1 : 0);
    } else if (location.hash === "#counting-spreads") {
      entry = 4;
      pages();
      move(1, narrow ? -1 : 0);
    } else if (location.hash === "#second-tap") {
      entry = 5;
      pages();
      move(1, narrow ? -1 : 0);
    }
  })
  .catch(() => {
    act.disabled = false;
    act.dataset.error = "true";
    act.textContent = "Reload field book";
    act.onclick = () => location.reload();
  });
