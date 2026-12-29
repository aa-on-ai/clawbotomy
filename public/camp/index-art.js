// The endpapers use the book's own coordinate system, including the hit areas.
const rowTop = 154,
  rowHeight = 117;
// Small embroidered motifs, one per story.
const motifs = [
  null,
  null,
  [
    "   y    y",
    "    yyyy ",
    "wwwwwwwww",
    "wrrrrrrrw",
    "wwwwwwwww",
    "wkkkkyyyw",
    "wkkkkyyyw",
    "wwwwwwwww",
  ],
  [
    " yyy  rrr",
    " y y  r r",
    " yyy  rrr",
    "         ",
    " ooo  www",
    " o o  w w",
    " ooo  www",
  ],
  [
    "  wwww   ",
    "  wyyw   ",
    "  wyyw   ",
    "  wyyw   ",
    "  wwww   ",
    "   ww    ",
    "  wwww   ",
    "  wwww   ",
  ],
  [
    "wwwwwwwww",
    "w      yw",
    "w   r   w",
    "w  rrr  w",
    "w rrkrr w",
    "wrrkkkrrw",
    "wwwwwwwww",
  ],
  [
    "  wwwww  ",
    "  wyyyyw ",
    "  wwwwwww",
    "  wywywyw",
    "  wwwwwww",
    "  wyyyyyw",
    "  wwwwwww",
    "  wwwwwww",
  ],
  [
    "  yyy    ",
    " yyyyy   ",
    "yyyyyyy  ",
    "ywwwwwwww",
    "yw      w",
    "yw  rr  w",
    "yw  rr  w",
    "ywwwwwwww",
  ],
  [
    " y     y ",
    "  y   y  ",
    "   www   ",
    "  w   w  ",
    "   www   ",
    "  w   w  ",
    "  wwwww  ",
  ],
  [
    "   yyy   ",
    "    y    ",
    "  wwwww  ",
    " wwwkwww ",
    " wwwkwww ",
    " wwwkkkw ",
    " wwwwwww ",
    "  wwwww  ",
  ],
  [
    "       rr",
    "      rrr",
    "     yyw ",
    "    yyw  ",
    "   yyw   ",
    "  yyw    ",
    " www     ",
    " k       ",
  ],
  [
    " rr   rr ",
    "r  r r  r",
    "         ",
    " ww   ww ",
    " wkw  wkw",
    " ww   ww ",
  ],
  [
    "wwwwww   ",
    "wyyyyw   ",
    "wwwwww   ",
    " w       ",
    "   yyyyyy",
    "   ywwwwy",
    "   yyyyyy",
    "       y ",
  ],
  [
    "    w    ",
    "  w w w  ",
    " w  w  w ",
    "w   w   w",
    "w   w   w",
    " w     w ",
    "  wwwww  ",
  ],
];
function badgeSketch(g, i, x, y) {
  g.save();
  g.translate(x, y);
  g.rotate(Math.sin(i * 7) * 0.09);
  g.shadowColor = "#462c1a66";
  g.shadowOffsetY = 4;
  g.shadowBlur = 6;
  if (i === 0) {
    g.drawImage(patch, -46, -46, 92, 92);
    g.restore();
    return;
  }
  const edge = ["#e2893f", "#dbae5d", "#76a996", "#b68764"][i % 4];
  g.beginPath();
  g.arc(0, 0, 42, 0, Math.PI * 2);
  g.fillStyle = ["#204d43", "#923a28", "#293d42", "#194a5b"][i % 4];
  g.fill();
  g.shadowColor = "transparent";
  g.strokeStyle = edge;
  g.lineWidth = 8;
  g.stroke();
  g.setLineDash([1.5, 3]);
  g.strokeStyle = "#ffe3a8";
  g.stroke();
  if (i === 1) portrait(g, 2, 0, 0, 38);
  else {
    const rows = motifs[i],
      colors = {
        r: "#f57946",
        o: "#ff9446",
        y: "#ffc656",
        k: "#282722",
        w: "#fff1ce",
      };
    rows.forEach((row, j) =>
      [...row].forEach((c, k) => {
        if (c === " ") return;
        g.fillStyle = colors[c];
        g.fillRect((k - 4.5) * 6.8, (j - rows.length / 2) * 6.8, 7, 7);
      }),
    );
  }
  g.restore();
}
function endIndex(side) {
  const g = surface();
  g.drawImage(paper, 0, 0);
  g.save();
  g.translate(387, 105);
  g.rotate(-0.034);
  ink(g, side ? "A small field guide" : "Around camp", 0, 0, 72, "#352819", 565, true);
  g.beginPath();
  g.moveTo(-189, 26);
  g.quadraticCurveTo(-12, 8, 194, 23);
  g.strokeStyle = "#c85428";
  g.lineWidth = 6;
  g.stroke();
  g.restore();
  if (side) {
    ink(g, "Six little things we made together,", 384, 340, 47, "#423321", 590);
    ink(g, "kept where we can find them again.", 384, 401, 47, "#423321", 590);
    portrait(g, 0, 260, 610, 92);
    portrait(g, 1, 505, 610, 92);
    ink(g, "Aaron", 260, 742, 41, "#a03b1c");
    ink(g, "Clawc", 505, 742, 41, "#a03b1c");
    return g.canvas;
  }
  for (let i = 0; i < titles.length; i++) {
    const y = rowTop + (i + 0.5) * rowHeight;
    const id = readingOrder[i];
    const current = id === bookmark?.entry;
    badgeSketch(g, id, 96, y);
    g.save();
    g.translate(167, y + 13);
    g.rotate(Math.sin(i * 19.5) * 0.012);
    g.textAlign = "left";
    g.font = "700 43px Caveat";
    g.fillStyle = current ? "#a03b1c" : "#423321";
    const title = titles[id].replace(/\.$/, "");
    const w = Math.min(445, g.measureText(title).width);
    g.fillText(title, 0, 0, 445);
    g.fillStyle = "#aa8961";
    for (let x = w + 16; x < 474; x += 11) g.fillRect(x, -4, 3, 3);
    g.restore();
    ink(g, String(i + 1).padStart(2, "0"), 675, y + 13, 41, "#a03b1c");
  }
  return g.canvas;
}
