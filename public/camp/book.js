const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d");
const act = document.querySelector("#act"),
  back = document.querySelector("#back"),
  view = document.querySelector("#view");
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
function cover() {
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
  g.translate(413, 0);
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
  g.translate(0, 555);
  g.shadowColor = "#071917";
  g.shadowBlur = 16;
  g.shadowOffsetY = 10;
  g.beginPath();
  g.arc(0, 0, 246, 0, 7);
  g.fillStyle = "#dc6529";
  g.fill();
  g.shadowColor = "transparent";
  g.setLineDash([2, 3]);
  g.lineWidth = 14;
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
let best = "",
  turn = 0,
  focus = 0,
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
function controls() {
  back.hidden = turn === 0;
  view.hidden = turn === 0 || !narrow;
  back.textContent = focus === 1 && narrow ? "← Camp" : "Close";
  view.textContent = focus === 0 ? "Zoom in" : "Spread";
  act.textContent =
    turn === 0
      ? "Open field book  →"
      : focus === -1
        ? "The comic  →"
        : {
            start: "Take the scissors",
            party: "✂  Cut it short",
            done:
              (narrow ? best.replace("Snipped in ", "") : best) + "Play again",
          }[mode];
  canvas.dataset.state = turn === 0 ? "closed" : mode;
}
function resize() {
  const rect = canvas.getBoundingClientRect();
  width = rect.width;
  height = rect.height;
  narrow = width / height < 1.02;
  const r = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(width * r);
  canvas.height = Math.round(height * r);
  if (!narrow) focus = 0;
  if (ready) {
    controls();
    draw();
  }
}
// Each flexible sheet follows a curved strip. Its outer edge lags the hinge.
// Project the strips from above, sampling the reverse side after the fold.
function leaf(progress, front, reverse, rigid = false) {
  const angle = progress * Math.PI,
    lift = Math.sin(angle),
    n = 80,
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
  ctx.drawImage(patch, 725, 672, 163, 163);
  ctx.restore();
}
function draw() {
  const r = canvas.width / width;
  ctx.setTransform(r, 0, 0, r, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const single = Math.min(width / 1010, height / 1230, 1.15),
    both = Math.min(width / 1860, height / 1230, 1.15);
  scale = single + (both - single) * turn * (1 - Math.abs(focus));
  spine = width / 2 - scale * (395 * (1 - turn) + focus * 390 * turn);
  topY = height / 2 - 526 * scale;
  ctx.translate(spine, topY);
  ctx.scale(scale, scale);
  if (earned) reward();
  stack(1, 1);
  // Small woven index flags sit between cover and fore-edge.
  for (const [y, color] of [
    [155, "#bd5324"],
    [272, "#ce9938"],
    [386, "#577e75"],
  ]) {
    box(ctx, 748, y, 80, 75, 8, color);
    tint(ctx, 760, y, 68, 75, ["#0005", "transparent", "#fff1"]);
    for (let j = 0; j < 8; j++)
      box(ctx, 815, y + 6 + j * 8, 2, 4, 1, "#ffebcb");
  }
  ctx.drawImage(turn > 0 && turn < 0.33 ? paper : right, 0, 0);
  if (turn === 1) {
    stack(-1, 1);
    ctx.drawImage(left, -W, 0);
  } else if (turn === 0) {
    ctx.save();
    ctx.translate(-16, -16);
    ctx.scale(1.035, 1.035);
    ctx.drawImage(face, 0, 0);
    ctx.restore();
  } else {
    // Back of the moving cover supports the left stack before any leaf lands.
    const board = clamp(turn * 1.75);
    ctx.save();
    ctx.translate(0, -16);
    ctx.scale(1.035, 1.035);
    if (board < 1) leaf(board, face, lining, true);
    ctx.restore();
    if (board === 1) {
      stack(-1, 1);
      ctx.drawImage(lining, -W, 0);
    }
    const shade = Math.sin(turn * Math.PI);
    tint(ctx, 0, 0, W, H, ["rgba(48,25,8," + 0.4 * shade + ")", "transparent"]);
    // Draw the two stacks from the bottom toward the highest leaf.
    const order = [0, 1, 2, 3, 4, 5].sort(
      (a, b) =>
        Math.abs(turn - 0.39 - 0.055 * b) - Math.abs(turn - 0.39 - 0.055 * a),
    );
    for (const i of order) {
      const p = clamp((turn - 0.055 * (i + 1)) / 0.67);
      if (p === 0) {
        // Remaining leaves are under the ones already turning.
        continue;
      }
      if (p === 1) {
        ctx.drawImage(i === 5 ? left : leaves[i], -W, 0);
        continue;
      }
      leaf(p, leaves[i], i === 5 ? left : leaves[i]);
    }
  }
  if (turn > 0.01) {
    tint(ctx, -80, 0, 160, H, [
      "transparent",
      "#5e2f0912",
      "#391b0859",
      "#5e2f0918",
      "transparent",
    ]);
  }
  if (mode === "party" && turn === 1) celebrate();
}
function pages() {
  const g = surface();
  g.drawImage(art, W, 0, W, H, 0, 0, W, H);
  if (mode !== "done") {
    // Leave the punchline under a paper flap until the reader cuts the fanfare.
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
    g.drawImage(paper, 0, 0, 729, 516, 18, 482, 729, 516);
    g.strokeStyle = "#8e6441";
    g.setLineDash([6, 7]);
    g.lineWidth = 2;
    g.beginPath();
    g.arc(360, 748, 158, 0, 7);
    g.stroke();
    g.fillStyle = "#895836";
    g.textAlign = "center";
    g.font = "600 40px Caveat";
    g.fillText(
      mode === "party" ? "How long does this go on?" : "One skill, one patch.",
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
      mode === "party"
        ? "Snip when you’ve had enough."
        : "How fast can you stop the fanfare?",
      360,
      958,
    );
  }
  right = g.canvas;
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
  if (!reduced.matches && mode === "party" && !busy)
    frame = requestAnimationFrame(partyLoop);
}
function play() {
  if (busy || drag) return;
  if (mode === "party") {
    best = reduced.matches
      ? ""
      : "Snipped in " +
        ((performance.now() - started) / 1000).toFixed(2) +
        "s. ";
    mode = "done";
    earned = true;
    try {
      localStorage.setItem("camp.scissors", "earned");
    } catch {}
    say(
      "Snip! Celebration cut short. Scissors patch earned. Close the book to see it on the edge.",
    );
  } else {
    mode = "party";
    started = performance.now();
    say("The celebration keeps going. Cut it short with the scissors.");
  }
  cancelAnimationFrame(frame);
  pages();
  controls();
  partyLoop();
}
function move(to, side = 0) {
  if (busy || drag) return;
  cancelAnimationFrame(frame);
  busy = true;
  const from = turn,
    old = focus,
    t = performance.now();
  if (from === 0) focus = side;
  function tick(now) {
    const f = reduced.matches
      ? 1
      : clamp(
          (now - t) /
            (from === to ? 430 : Math.max(240, 1200 * Math.abs(to - from))),
        );
    turn = from + (to - from) * ease(f);
    if (from === 1 && to === 1) focus = old + (side - old) * ease(f);
    draw();
    if (f < 1) frame = requestAnimationFrame(tick);
    else {
      busy = false;
      turn = to;
      focus = side;
      if (!narrow) focus = 0;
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
function next() {
  if (!ready || busy || drag) return;
  if (!turn) move(1, narrow ? -1 : 0);
  else if (focus === -1) move(1, 1);
  else play();
}
act.onclick = next;
back.onclick = () => (focus === 1 ? move(1, -1) : move(0));
view.onclick = () => move(1, focus === 0 ? 1 : 0);
canvas.onpointerdown = (e) => {
  if (busy || !ready || !e.isPrimary || drag) return;
  const x = (e.clientX - spine) / scale,
    y = (e.clientY - topY) / scale;
  if (y < -20 || y > 1070 || x < (turn ? -800 : -30) || x > 895) return;
  canvas.setPointerCapture(e.pointerId);
  drag = { start: e.clientX, x, y, from: turn, span: W * scale, old: focus };
};
canvas.onpointermove = (e) => {
  if (!drag || !e.isPrimary) return;
  const delta = drag.start - e.clientX;
  if (Math.abs(delta) < 7 && !drag.moved) return;
  drag.moved = true;
  if (narrow && drag.old !== 0 && drag.from) return;
  if (!drag.from && narrow) focus = -1;
  turn = clamp(drag.from + delta / drag.span);
  draw();
};
function finish(e, cancel) {
  if (!drag || !e.isPrimary) return;
  const d = drag;
  drag = null;
  const delta = d.start - e.clientX;
  if (cancel) return move(d.from, d.old);
  if (d.moved) {
    if (narrow && d.old !== 0 && d.from) {
      if (Math.abs(delta) < 30) return;
      if (delta > 0) move(1, 1);
      else back.click();
    } else {
      const target =
        Math.abs(delta) > d.span * 0.22 ? Number(delta > 0) : d.from;
      move(target, target && narrow ? (d.from ? 0 : -1) : 0);
    }
  } else if (!turn) move(1, narrow ? (earned && d.x > 710 ? 1 : -1) : 0);
  else if (focus === -1) next();
  else if (d.x < 0) move(0);
  else next();
}
canvas.onpointerup = (e) => finish(e, false);
canvas.onpointercancel = (e) => finish(e, true);
window.addEventListener("keydown", (e) => {
  if (!ready || busy || drag) return;
  if (e.key === "ArrowRight") next();
  if (e.key === "ArrowLeft" && turn) back.click();
  if (e.key === "Escape" && turn) move(0);
});
window.addEventListener("resize", resize);
art.src = "/camp/spread.png";
Promise.all([
  art.decode(),
  document.fonts.load("106px Knewave"),
  document.fonts.load("600 47px Caveat"),
  document.fonts.load("550 16px Allo"),
])
  .then(() => {
    face = cover();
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
    for (let i = 0; i < 6; i++) {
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
        [222, 490],
        [145, 652],
        [351, 182],
      ][i];
      g.drawImage(art, sx, sy, 332, 332, 188, 316, 392, 392);
      g.restore();
      leaves.push(g.canvas);
    }
    const g = surface();
    g.drawImage(art, 0, 0);
    left = g.canvas;
    pages();
    ready = true;
    act.disabled = false;
    resize();
  })
  .catch(() => {
    act.disabled = false;
    act.textContent = "Reload field book";
    act.onclick = () => location.reload();
  });
