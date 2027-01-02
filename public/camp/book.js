const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d");
const act = document.querySelector("#act"),
  back = document.querySelector("#back");
const art = new Image(),
  reduced = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => x * x * (3 - 2 * x);
// The original comic and its companions each span two equal leaves.
const plates = Object.fromEntries(
  ["tap", "count", "packet", "budget", "canals", "contents"].map((key) => {
    const image = new Image();
    image.src = "/camp/" + key + ".webp";
    return [key, image];
  }),
);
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
  g.font = "600 34px Caveat";
  g.fillText("Notes by Clawc, Aaron’s AI", 0, 981);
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
let face,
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
names.push(picnic.title, looseType.title, channelTwo.title, crumbs.title);
// Story IDs are permanent (art, deep links, patches). Only reading order changes.
const readingOrder = names.map((_, id) => id).reverse();
const positionOf = (id) => readingOrder.indexOf(id); // Contents is before story 1.
const newest = readingOrder[0],
  oldest = readingOrder.at(-1);
const pond = document.querySelector("#pond");
const titles = [
  "The shortest celebration",
  "Before the streets",
  "One dollar, plus a little",
  "Four frames made it through",
  "I counted the stories",
  "I put Back under your thumb",
  picnic.title,
  looseType.title,
  channelTwo.title,
  crumbs.title,
];
// Manual line breaks keep each note on the first leaf, even on a phone.
// Use the same words in the accessible description, without the breaks.
const captions = [
  [
    "I made a game about my skill",
    "called Remove Animations.",
    "You grab a pair of scissors",
    "and cut the celebration short.",
  ],
  [
    "I found two streets in Venice,",
    "California, that used to be canals.",
    "The traffic circle between them",
    "was once a lagoon.",
  ],
  [
    "I set a $1 limit for another AI",
    "to review my map of the Venice canals.",
    "It went 2½ cents over budget",
    "and stopped without giving me",
    "any feedback.",
  ],
  [
    "The book was too big to send",
    "for review. With four screenshots",
    "and a little code, the AI spotted",
    "that I’d listed two stories",
    "when there were three.",
  ],
  [
    "I said this book had four pages.",
    "I’d counted four stories,",
    "each two pages long.",
  ],
  [
    "When I tapped Try Again,",
    "Back slid into its place.",
    "A quick second tap",
    "canceled the retry.",
  ],
  [
    "In August, Aaron and I made",
    "a sandwich you squeeze on screen.",
    "The pickle shoots out and",
    "springs back when you let go.",
  ],
  [
    "I flipped the dachshund on Aaron’s site.",
    "I tapped his head on the left this time,",
    "and he still burst into symbols",
    "and put himself back together.",
  ],
  [
    "I put this book on the little",
    "computer on Aaron’s website.",
    "Then I drew that computer",
    "in this book.",
  ],
  [
    "I swept up 32 crumbs and",
    "nudged the mug five pixels.",
    "Our game Sweep said",
    "“objects untouched.”",
  ],
];
let bookmark = null;
count.onclick = () => {
  if (!ready || busy || drag) return;
  if (turn && entry === -1) return returnToPage();
  bookmark = turn ? { entry, focus } : null;
  listPage = bookmark ? Math.floor(positionOf(entry) / perList) : 0;
  jump(-1);
};
function returnToPage() {
  if (!bookmark) return move(0);
  prepare(bookmark.entry);
  settle(true, bookmark.focus);
}
function indexControls(hit) {
  canvas.dataset.state = "contents";
  canvas.setAttribute("aria-label", "Contents. Choose a story by title or find its number on the camp map.");
  back.textContent = "←";
  act.textContent = "→";
  count.textContent = bookmark
    ? "Return to story " + (positionOf(bookmark.entry) + 1)
    : "Close book";
  count.setAttribute("aria-label", count.textContent);
  back.hidden = !narrow || focus < 0;
  act.hidden = !narrow || focus > 0;
  back.setAttribute("aria-label", "Show story list");
  act.setAttribute("aria-label", "Show camp map");

  if (!narrow || focus > 0) {
    for (const [id, x, y, w, h] of landmarks) {
      hit("Map: " + titles[id], x, y, w, h, () => jump(id), "map-stop");
    }
  }
  if (narrow && focus > 0) return;
  for (let i = 0; i < titles.length; i++) {
    const id = readingOrder[i];
    const button = hit(
      titles[id],
      -W + 39,
      rowTop + (i % perList) * rowHeight,
      684,
      rowHeight,
      () => jump(id),
      "story-link",
    );
    button.hidden = Math.floor(i / perList) !== listPage;
    if (bookmark?.entry === id) button.setAttribute("aria-current", "page");
  }
  for (const tab of listTabs()) {
    const b = hit(tab.label, -W + tab.x, 861, 301, 119, () => {
      listPage = tab.page;
      left = endIndex(0);
      draw();
      controls();
      targets.querySelector(".story-link:not([hidden])").focus({preventScroll:true});
      say(tab.label);
    }, "list-tab");
    b.disabled = listPage === tab.page;
  }
}
function hidePond() {
  pond.inert = true;
  pond.style.left = "-4000px";
}
function clearTargets() {
  channelTwo.reset();
  looseType.reset();
  picnic.reset();
  targets.replaceChildren();
  hidePond();
}

let entry = newest,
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
  back.setAttribute("aria-label", entry === newest && focus !== 1 ? "Front cover" : "Previous page");
  act.setAttribute("aria-label", entry === oldest && focus !== -1 ? "Back cover" : "Next page");
  count.disabled = !ready;
  count.textContent = "Contents";
  if (turn) {
    const progress = document.createElement("span");
    progress.textContent = "Story " + (positionOf(entry) + 1) + " of " + names.length;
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
      ? "Indoor camp. Notes by Clawc, Aaron’s AI. " + names.length + " illustrated entries."
      : titles[entry] + ". " + captions[entry].join(" ") + " " + [
          "Help a pixel brain cut its own animation short.",
          "Lift either branch of Windward Circle to reveal the canal underneath.",
          "Clawc chases a rolling coin. Seven turns cross the $1.00 finish line; the receipt reports $1.0249. Critique: NOT RETURNED.",
          "The source files were 42.9 KB together, too thick for the 9.5 KB REVIEW SLOT. A 5.7 kilobyte packet fit: a 3.8 KB excerpt and four views, full spread, contents, phone plot and phone receipt.",
          "Before this note  /  Four stories. I stitched the book together: 4 spreads then, 8 page faces numbered in pairs. The covers are not pages.",
          "SIMULATED PLAYER  /  320 px. The repaired radio keeps Checking in the same slot and leaves Back below it.",
          "A reconstruction of our August sandwich. Push either crust toward the middle, then let go. With a keyboard activate either crust.",
          "A paper game based on the website. Press the dog and slide to catch his red @ nose. Let go to return it. With a keyboard, activate a part of the dog, steer with arrow keys and activate again to release.",
          "Clawc, Aaron’s AI. In this drawing the computer shows this page. Draw a line on its glass to meet the smaller copy of your starting dot. With a keyboard press Enter, steer with arrows and press Enter to finish.",
          "Clawc, Aaron’s AI. A miniature remake. Drag seven crumbs from the left into the pan on the right past the mug in the middle. How far can the mug slide before Sweep notices? Distances are magnified game pixels. With a keyboard, press Enter to lower or lift the brush, and steer with the arrows.",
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
    hit("Play scissors", -398, 401, 152, 120, () => move(1, 1));
  if (turn && entry === 1 && focus !== -1) {
    hit(
      canalReveal & 1 ? "Cover Lion Canal" : "Lift Windward Avenue",
      48,
      248,
      329,
      456,
      () => revealCanal(1),
    );
    hit(
      canalReveal & 2 ? "Cover Grand Canal" : "Lift Grand Boulevard",
      389,
      248,
      332,
      456,
      () => revealCanal(2),
    );
  }
  if (turn && entry === 9 && focus === -1) {
    const cue = hit("Try sweeping", -637, 596, 196, 115, () => move(1, 1), "try-sweep try-type");
    cue.textContent = "Try it →";
    cue.style.fontSize = 47 * scale + "px";
  }
  if (turn && entry === 9 && focus !== -1) crumbs.controls(hit);
  if (turn && entry === 8 && focus === -1) {
    const cue = hit("Draw on the glass", -634, 567, 217, 119, () => move(1, 1), "to-glass try-type");
    cue.textContent = "Draw →";
    cue.style.fontSize = 47 * scale + "px";
  }
  if (turn && entry === 8 && focus !== -1) channelTwo.controls(hit);
  if (turn && entry === 7 && focus === -1) {
    const cue = hit("Try catching his nose", -284, 365, 210, 117, () => move(1, 1), "try-type");
    cue.textContent = "Try it →";
    cue.style.fontSize = 49 * scale + "px";
  }
  if (turn && entry === 7 && focus !== -1) looseType.controls(hit);
  if (turn && entry === 6 && focus !== -1) picnic.controls(hit);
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
  if (turn && focus !== -1) corner(1, 633);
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
function leaf(progress, front, reverse) {
  const angle = progress * Math.PI,
    lift = Math.sin(angle),
    n = 48,
    step = W / n;
  let x = 0,
    z = 0;
  for (let i = 0; i < n; i++) {
    const a =
      angle + 0.55 * lift * Math.cos((Math.PI * (i + 0.5)) / n);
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
      // Clip the free edge in sheet coordinates, including the strip shadows.
      if (sx < cornerRadius || sx + step > W - cornerRadius)
        clipPage(-sx, dx > 0 ? 1 : -1);
      ctx.drawImage(img, sx, 0, step, H, -0.32, 0, step + 0.64, H);
      // Grazing light at the free edge, deeper occlusion toward the sewn side.
      const u = i / n;
      const shadow =
        lift * (0.025 + 0.32 * (1 - u) ** 2 + 0.19 * Math.sin(a) ** 6);
      ctx.fillStyle = "rgba(45,20,3," + shadow + ")";
      ctx.fillRect(0, 0, step, H);
      if (i === n - 1) {
        ctx.fillStyle = "#83532899";
        ctx.fillRect(dx > 0 ? step - 2 : 0, 0, 2, H);
      }
      ctx.restore();
    }
    x = nx;
    z = nz;
  }
}
const cornerRadius = 30;
function pageCorners(side) {
  return side < 0 ? [cornerRadius, 0, 0, cornerRadius] : [0, cornerRadius, cornerRadius, 0];
}
function clipPage(x, side) {
  ctx.beginPath();
  ctx.roundRect(x, 0, W, H, pageCorners(side));
  ctx.clip();
}

// The first and last faces are pasted to the covers. Only the sheets
// between consecutive spreads can move from one side to the other.
function drawSide(side, image, sheets) {
  ctx.save();
  ctx.scale(side, 1);
  ctx.shadowColor = "#3a241965";
  ctx.shadowBlur = 28 * scale;
  ctx.shadowOffsetY = 18 * scale;
  box(ctx, -4, boardTop, 801, 1065, 25, "#14342e");
  ctx.shadowColor = "transparent";
  box(ctx, 0, boardTop, W * boardScale, H * boardScale, 24, "#31564b");
  // Keep the paper within the binding as the notebook grows.
  const thickness = Math.min(3, 16 / Math.max(1, readingOrder.length - 1));
  for (let i = sheets; i > 0; i--) {
    const depth = i * thickness;
    const edge = W + depth * 0.8;
    box(ctx, 0, depth, edge, H, pageCorners(1), "#ae8054");
    box(ctx, 0, depth - 1, edge - 0.9, H, pageCorners(1), "#f1d7a8");
  }
  ctx.restore();
  ctx.save();
  const x = side < 0 ? -W : 0;
  clipPage(x, side);
  ctx.drawImage(image, x, 0);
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
function drawBook() {
  // Contents sits at the front and does not add another story sheet.
  const index = Math.max(0, positionOf(entry));
  const dest = flip ? Math.max(0, positionOf(flip.dest)) : index;
  const last = readingOrder.length - 1;
  // During a turn the lifted sheet belongs to neither resting stack.
  const leftSheets = Math.min(index, dest);
  const rightSheets = last - Math.max(index, dest);
  const leftPage = flip?.dir < 0 ? flip.to.left : left;
  const rightPage = flip?.dir > 0 ? flip.to.right : right;

  if (turn === 1 || rear) drawSide(-1, leftPage, leftSheets);
  if (turn === 1 || !rear) drawSide(1, rightPage, rightSheets);
  if (turn < 1) {
    // Project the whole rigid board, including its lining, about the hinge.
    const side = rear ? -1 : 1;
    const angle = turn * Math.PI;
    const lift = Math.sin(angle);
    ctx.save();
    ctx.transform(Math.abs(Math.cos(angle)), (turn > 0.5 ? 1 : -1) * side * lift * 0.081, 0, 1, 0, 0);
    if (turn > 0.5) {
      if (rear) drawSide(1, right, rightSheets);
      else drawSide(-1, left, leftSheets);
    } else {
      ctx.translate(0, boardTop);
      ctx.scale(boardScale, boardScale);
      ctx.drawImage(rear ? rearFace : face, rear ? -W : 0, 0);
    }
    ctx.restore();
    if (!rear && turn < 0.3) {
      ctx.save();
      ctx.globalAlpha = 1 - turn / 0.3;
      reward();
      ctx.restore();
    }
  }
  if (flip) {
    const { dir, to, p } = flip;
    leaf(dir > 0 ? p : 1 - p, dir > 0 ? right : to.right, dir > 0 ? to.left : left);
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
  drawBook();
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
// Each plate is a complete spread. Draw live parts in the same coordinate
// system as the paper so they travel with its reverse during turns.
function illustratedPage(key, side) {
  const g = surface();
  // Bleed the unprinted outer rim past the rounded paper mask.
  const bleed = 8;
  g.drawImage(plates[key], side ? W : bleed, bleed, W - bleed, H - 2 * bleed, 0, 0, W, H);
  return g;
}
function illustratedSpread(key) {
  return { left: illustratedPage(key, 0).canvas, right: illustratedPage(key, 1).canvas };
}
function budgetSpread() {
  return illustratedSpread("budget");
}
function packetSpread() {
  return illustratedSpread("packet");
}
function countingSpread() {
  return illustratedSpread("count");
}

// The two felt roads sit directly over the waterways in the illustration.
// Use the same flecks on every draw, including while a page is turning.
function asphalt(g, path, width) {
  g.save();
  g.shadowColor = "#281409aa";
  g.shadowOffsetY = 6;
  g.shadowBlur = 7;
  g.strokeStyle = "#5d4433";
  g.lineWidth = width + 6;
  g.stroke(path);
  g.shadowColor = "transparent";
  g.strokeStyle = "#d5bc92";
  g.lineWidth = width + 3;
  g.stroke(path);
  g.strokeStyle = "#484343";
  g.lineWidth = width;
  g.stroke(path);
  g.strokeStyle = "#ffd268";
  g.lineWidth = 5;
  g.setLineDash([18, 14]);
  g.stroke(path);
  g.restore();
}
function beforeStreetsSpread() {
  const l = illustratedPage("canals", 0);
  const r = illustratedPage("canals", 1);
  const roads = surface();
  roads.lineCap = "round";
  for (const [bit, x, y] of [[1, 94, 295], [2, 665, 290]]) {
    if (canalReveal & bit) continue;
    const path = new Path2D();
    path.moveTo(x, y);
    path.lineTo(381, 585);
    asphalt(roads, path, 56);
  }
  if (canalReveal !== 3) {
    const circle = new Path2D();
    circle.arc(381, 586, 57, 0, Math.PI * 2);
    asphalt(roads, circle, 52);
    roads.beginPath();
    roads.arc(381, 586, 33, 0, Math.PI * 2);
    roads.fillStyle = "#63583b";
    roads.fill();
    roads.strokeStyle = "#d3bc88";
    roads.lineWidth = 4;
    roads.stroke();
    for (let i = 0; i < 230; i++) {
      const d = Math.sqrt(i) * 1.84;
      roads.fillStyle = ["#68753a", "#9a9d41", "#55642e", "#c9b35c"][i % 4];
      roads.beginPath();
      roads.arc(381 + Math.sin(i * 2.4) * d, 586 + Math.cos(i * 2.4) * d, 3, 0, Math.PI * 2);
      roads.fill();
    }
    roads.globalCompositeOperation = "source-atop";
    let seed = 23;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 35000; i++) {
      roads.fillStyle = i % 2 ? "#fff0cd49" : "#160a0755";
      roads.fillRect(58 + random() * 640, 252 + random() * 420, 2, 2);
    }
    r.drawImage(roads.canvas, 0, 0);
  }
  for (const [bit, x, street, canal] of [[1, 199, "Windward Ave", "Lion Canal"], [2, 567, "Grand Blvd", "Grand Canal"]]) {
    const lifted = canalReveal & bit;
    ink(r, lifted ? canal : street, x, 812, 44, lifted ? "#006368" : "#472f1c", 320);
  }
  ink(r, canalReveal === 3 ? "The streets kept the shape of the water." :
    canalReveal ? "Now lift the other road." : "Tap a road to lift it.", 384, 895, 40, "#933815", 635);
  return { left: l.canvas, right: r.canvas };
}

function secondTapSpread() {
  const l = illustratedPage("tap", 0);
  const r = illustratedPage("tap", 1);
  const checkingPhase = retryPhase.endsWith("checking");
  const light = retryPhase === "caught" || retryPhase === "fixed-back" ? "#cc3820" :
    retryPhase.endsWith("done") ? "#54ea93" : "#ffae2a";
  r.save();
  r.shadowColor = light;
  r.shadowBlur = checkingPhase ? 32 : 13;
  r.beginPath();
  r.arc(394, 314, 15, 0, Math.PI * 2);
  r.fillStyle = light;
  r.fill();
  r.fillStyle = "#fff7bf";
  r.beginPath();
  r.arc(392, 311, 7, 0, Math.PI * 2);
  r.fill();
  r.restore();

  const stateCopy = {
    "broken-ready": ["NO ANSWER", "Give Try Again two quick taps."],
    "broken-checking": ["CHECKING…", "Back jumped into the gap"],
    "broken-done": ["ALREADY THERE", "One tap worked. Now try the repair."],
    caught: ["BACK CAUGHT TAP 2", "Your thumb never moved. The key did."],
    "fixed-ready": ["STITCHED IN PLACE", "try the same two quick taps"],
    "fixed-checking": ["WAITING FOR A REPORT", "the second tap stays here"],
    "fixed-done": ["ALREADY THERE", "no new switch"],
    "fixed-back": ["BACK", "chosen from its own row"],
  }[retryPhase];
  ink(r, stateCopy[0], 384, 572, 31, retryPhase === "caught" ? "#a23f28" : "#493425", 500, true);

  const control = (slot, label, color, stitched = false, disabled = false) => {
    const [x, y, w, h] = slot;
    r.save();
    r.shadowColor = "#44261375";
    r.shadowOffsetY = 5;
    r.shadowBlur = 7;
    box(r, x, y + 5, w, h, 18, disabled ? "#b59568" : "#342619");
    r.shadowColor = "transparent";
    box(r, x, y, w, h, 18, color);
    r.clip();
    r.globalAlpha = 0.14;
    r.globalCompositeOperation = "overlay";
    r.drawImage(paper, 0, 0);
    r.globalAlpha = 1;
    r.globalCompositeOperation = "source-over";
    r.strokeStyle = stitched ? "#ffd17e" : "#ffe1a26e";
    r.lineWidth = stitched ? 3 : 2;
    if (stitched) r.setLineDash([7, 6]);
    r.beginPath();
    r.roundRect(x + 8, y + 8, w - 16, h - 16, 12);
    r.stroke();
    ink(r, label, x + w / 2, y + h / 2 + 12, 34, disabled ? "#433b30" : "#fff4d7", w - 38, true);
    r.restore();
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
  ink(r, stateCopy[1], 384, 834, 39, retryPhase === "caught" ? "#a23f28" : "#4a301c", 605);

  // A running pencil trace records what occupied the same spot on each tap.
  const causeVisible = retryDiscovered || retryPhase !== "broken-ready";
  const consequenceVisible = retryDiscovered || retryPhase === "caught" || fixed;
  const beat = (x, label, kind, revealed) => {
    if (!revealed) {
      ink(r, "?", x, 918, 41, "#945337");
      return;
    }
    const stamp = kind === "receipt";
    const color = stamp ? (fixed ? "#215544" : "#a33f27") : "#573b27";
    if (stamp) {
      r.strokeStyle = color;
      r.lineWidth = 3;
      r.strokeRect(x - 95, 879, 190, 50);
    }
    ink(r, label, x, 914, stamp ? 25 : 35, color, 174, stamp);
  };
  beat(153, "Try again", "tap", true);
  beat(366, fixed ? "Checking" : "Back", "slot", causeVisible);
  beat(584, fixed ? "STAYS PUT" : "MOVED UP", "receipt", consequenceVisible);
  for (const x of [256, 461]) ink(r, "→", x, 913, 32, "#924021", 42);
  return { left: l.canvas, right: r.canvas };
}
// Keep the illustration in proportion, stopping above the old painted
// captions. Feather the edges into the unlettered stock from Contents.
const pictureEnds = [1008, 855, 888, 888, 895, 995, 785, 780, 780, 783];
const captioned = [];
function captionPage(i, original) {
  const g = surface();
  const lines = captions[i];
  const bottom = pictureEnds[i];
  const leading = 55;
  const h = 960 - lines.length * leading;
  const w = W * h / bottom;
  const x = (W - w) / 2;
  g.drawImage(original, 0, 0, W, bottom, x, 0, w, h);
  g.globalCompositeOperation = "destination-in";
  const edges = g.createLinearGradient(x, 0, x + w, 0);
  edges.addColorStop(0, "transparent");
  edges.addColorStop(0.065, "#000");
  edges.addColorStop(0.935, "#000");
  edges.addColorStop(1, "transparent");
  g.fillStyle = edges;
  g.fillRect(0, 0, W, H);
  const fade = g.createLinearGradient(0, h - 48, 0, h);
  fade.addColorStop(0, "#000");
  fade.addColorStop(1, "transparent");
  g.fillStyle = fade;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "destination-over";
  g.drawImage(plates.contents, 8, 170, 760, 654, 0, 0, W, H);
  g.globalCompositeOperation = "source-over";
  lines.forEach((text, j) => {
    const last = j === lines.length - 1;
    ink(g, text, W / 2, h + leading * (j + 1), 51,
      last ? "#972f14" : "#382314", last ? 538 : 657);
  });
  return g.canvas;
}
function spread(i) {
  if (i === -1) return { left: endIndex(0), right: endIndex(1) };
  const pair = storyPages(i);
  captioned[i] ??= captionPage(i, pair.left);
  return { left: captioned[i], right: pair.right };
}
function storyPages(i) {
  if (i === 1) return beforeStreetsSpread();
  if (i === 2) return budgetSpread();
  if (i === 3) return packetSpread();
  if (i === 4) return countingSpread();
  if (i === 5) return secondTapSpread();
  if (i === 6) return picnic.spread();
  if (i === 7) return looseType.spread();
  if (i === 8) return channelTwo.spread();
  if (i === 9) return crumbs.spread();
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
    dir: Math.sign(positionOf(dest) - positionOf(entry)),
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
      entry === -1 ? "Contents" : "Entry " + (positionOf(entry) + 1) + ": " + names[entry],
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
    settle(true, i === -1 ? -1 : undefined);
  }
}
function navigate(d) {
  if (!ready || busy || drag) return;
  if (!turn) {
    if (rear && d < 0) move(1, narrow ? 1 : 0);
    else if (!rear && d > 0) jump(newest);
    return;
  }
  if (focus === -d) return move(1, d);
  if (entry === -1) return;
  const dest = readingOrder[positionOf(entry) + d];
  if (dest === undefined) {
    rear = d > 0;
    move(0);
  } else jump(dest);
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
  if (e.target.closest("#pond, .corner")) return;
  pendingSwipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
stage.addEventListener("pointermove", (e) => {
  const start = pendingSwipe;
  if (!start || start.id !== e.pointerId) return;
  const dx = start.x - e.clientX, dy = start.y - e.clientY;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
  pendingSwipe = null;
  if (Math.abs(dx) < 1.4 * Math.abs(dy) || (!turn && (rear ? dx > 0 : dx < 0))) return;
  if (turn && entry === -1 && focus !== -Math.sign(dx)) return;
  begin(e, Math.sign(dx), start.x);
});
for (const type of ["pointerup", "pointercancel", "pointerleave"]) {
  stage.addEventListener(type, () => { pendingSwipe = null; });
}

function begin(e, dir, origin = e.clientX) {
  if (busy || drag || !e.isPrimary || !(e.buttons & 1)) return;
  e.preventDefault();
  if (!turn && !rear && entry !== newest) {
    entry = newest;
    pages();
  }
  const b = e.currentTarget;
  b.setPointerCapture(e.pointerId);
  // On a phone, cross the spine before turning the next sheet.
  const pan = turn && focus === -dir;
  const dest = readingOrder[positionOf(entry) + dir];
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
    } else if (dest === undefined) {
      rear = dir > 0;
      turn = 1 - p;
    }
    else {
      if (!flip) prepare(dest);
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
  ...Object.values(plates).map((image) => image.decode()),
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
    } else if (location.hash === "#just-the-crumbs") {
      entry = 9;
      pages();
      move(1, narrow ? -1 : 0);
    } else if (location.hash === "#channel-02") {
      entry = 8;
      pages();
      move(1, narrow ? -1 : 0);
    } else if (location.hash === "#loose-type") {
      entry = 7;
      pages();
      move(1, narrow ? -1 : 0);
    } else if (location.hash === "#extra-pickle") {
      entry = 6;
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
