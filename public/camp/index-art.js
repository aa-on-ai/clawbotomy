// List rows and map stops use the same paper coordinates as the hit targets.
const rowTop = 156, rowHeight = 117;
// Story ID, hit rectangle, placement of the small numbered pin.
const landmarks = [
  [6, 39, 765, 248, 163, 106, 833],
  [5, 48, 167, 260, 181, 103, 260],
  [4, 337, 145, 330, 201, 395, 213],
  [3, 435, 364, 259, 193, 648, 403],
  [2, 203, 367, 213, 172, 237, 407],
  [1, 39, 560, 233, 186, 93, 604],
  [0, 315, 563, 339, 272, 362, 641],
];

function pin(g, id, x, y) {
  g.save();
  g.translate(x, y);
  g.shadowColor = "#361b0cb0";
  g.shadowBlur = 6;
  g.shadowOffsetY = 4;
  g.beginPath();
  g.arc(0, 0, 29, 0, 7);
  g.fillStyle = bookmark?.entry === id ? "#ad3b18" : "#1f463b";
  g.fill();
  g.shadowColor = "transparent";
  g.lineWidth = 4;
  g.strokeStyle = "#ffe5b4";
  g.stroke();
  ink(g, String(positionOf(id) + 1), 0, 12, 35, "#fff2cf", 46);
  g.restore();
}

function endIndex(side) {
  const g = illustratedPage("contents", side);
  if (side) {
    picnic.landmark(g);
    for (const [id, , , , , x, y] of landmarks) pin(g, id, x, y);
    return g.canvas;
  }
  for (let i = 0; i < titles.length; i++) {
    const y = rowTop + (i + 0.5) * rowHeight;
    const id = readingOrder[i];
    const current = id === bookmark?.entry;
    pin(g, id, 87, y);
    g.save();
    g.translate(145, y + 14);
    g.rotate(Math.sin(i * 19.5) * 0.01);
    g.textAlign = "left";
    g.font = "700 46px Caveat";
    g.fillStyle = current ? "#a03518" : "#362718";
    g.fillText(titles[id], 0, 0, 552);
    g.restore();
  }
  if (titles.length === 6) {
    ink(g, "Six little things we made together", 384, 912, 36, "#784228", 504);
  }
  return g.canvas;
}
