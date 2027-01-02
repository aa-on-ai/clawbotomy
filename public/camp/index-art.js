// List rows and map stops use the same paper coordinates as the hit targets.
const rowTop = 156, rowHeight = 117;
const perList = 6;
let listPage = 0;
function listTabs() {
  const last = Math.ceil(titles.length / perList) - 1;
  if (!last) return [];
  const pair = [Math.max(0,listPage-1), Math.min(last,listPage+1)];
  return pair.map((page,i) => {
    const first = page * perList + 1, end = Math.min(first + perList - 1, titles.length);
    return {page, x: 66 + i*331, label: "Stories " + first + "–" + end};
  });
}
// Story ID, hit rectangle, placement of the small numbered pin.
const landmarks = [
  [9, 601, 844, 136, 139, 630, 862],
  [8, 32, 360, 161, 173, 65, 394],
  [7, 382, 842, 218, 142, 434, 910],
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
    looseType.landmark(g);
    channelTwo.landmark(g);
    crumbs.landmark(g);
    for (const [id, , , , , x, y] of landmarks) pin(g, id, x, y);
    return g.canvas;
  }
  for (let i = 0; i < titles.length; i++) {
    if (Math.floor(i / perList) !== listPage) continue;
    const y = rowTop + (i % perList + 0.5) * rowHeight;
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
  for (const tab of listTabs()) {
    const selected = listPage === tab.page;
    box(g,tab.x,877,301,83,18,selected?"#1f463b":"#e6bd83");
    ink(g,tab.label,tab.x+150,934,46,selected?"#fff2cf":"#542610",265);
  }
  return g.canvas;
}
