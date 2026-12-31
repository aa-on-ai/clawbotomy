// A hand-set version of the dachshund on Aaron's site. A single red
// type slug plays the nose, so you can follow one mark out and back.
const looseType = (() => {
  const title = "Loose type", red = "#b33316", black = "#322316";
  let scene, hand, frameId;
  const glyphs = [];
  function line(g, d, color, width) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = g.lineJoin = "round";
    g.stroke(new Path2D(d));
  }
  function shadow(g, y) {
    g.shadowColor = "#311603ad";
    g.shadowBlur = y * 1.7;
    g.shadowOffsetY = y;
  }
  function block(g, x, y, size, type, angle, color) {
    g.save();
    g.translate(x,y);
    g.rotate(angle);
    g.scale(size/100,size/100);
    shadow(g,9);
    box(g,-49,-40,98,99,8,"#623519");
    shadow(g,0);
    box(g,-49,-50,98,98,8,"#c38442");
    box(g,-46,-48,92,91,6,"#ffda8c");
    box(g,-40,-42,80,80,6,color);
    box(g,-36,-38,72,72,4,"#ffe2a0");
    g.font = "bold 70px monospace";
    g.fillStyle = color;
    g.textAlign = "center";
    g.fillText(type,0,17);
    g.restore();
  }
  function setType(g) {
    const dog = new Path2D("M98 452L163 427Q201 352 278 405L323 447Q420 459 528 444Q596 444 646 376Q640 449 587 475L568 611L506 611Q504 589 526 580L512 536L302 540L281 611L207 611Q206 589 230 580L219 523L155 497L104 492Z");
    const ear = new Path2D("M211 396Q293 374 274 491Q254 532 219 491Q204 463 211 396Z");
    for (let y=367;y<=610;y+=16) {
      for (let x=98;x<658;x+=13) {
        if (!g.isPointInPath(dog,x,y)) continue;
        const n = (x*37+y*13)%7;
        const collar = x>=280 && x<=298 && y<539;
        const floppy = g.isPointInPath(ear,x,y);
        if (Math.hypot(x-182,y-433)<15) continue;
        glyphs.push({x,y, size:22, color:collar?red:floppy?"#77330d":black,
          mark:collar?"+":floppy?"%###%#x"[n]:"ox#%x+o"[n]});
      }
    }
    glyphs.push({x:182,y:434,size:35,color:black,mark:"●"},
      {x:99,y:457,size:60,color:red,mark:"@"});
  }
  function letter(g, piece, x, y, angle) {
    g.save();
    g.translate(x,y);
    g.rotate(angle);
    g.font = "900 "+piece.size+"px monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = piece.color;
    g.fillText(piece.mark,0,0);
    g.restore();
  }
  function build() {
    const l = surface(), r = surface();
    setType(r);
    for (const g of [l,r]) g.drawImage(plates.contents,8,170,760,654,0,0,W,H);
    l.save();
    l.globalCompositeOperation = "darken";
    l.drawImage(art,39,20,344,69,33,9,344,69);
    l.restore();
    ink(l,title,384,172,110,black,642,true);
    line(l,"M136 207 Q365 191 630 207",red,7);
    // Two monochrome proofs. Only the paper game has a red @ nose.
    l.save();
    l.translate(379,430);
    l.rotate(-.055);
    shadow(l,11);
    box(l,-315,-199,630,398,4,"#fff0ce");
    shadow(l,0);
    l.drawImage(art,45,309,672,408,-301,-185,602,366);
    l.restore();
    l.save();
    l.translate(387,629);
    l.rotate(.045);
    shadow(l,9);
    box(l,-331,-108,662,221,4,"#ffedbc");
    shadow(l,0);
    for (const side of [-1,1]) {
      ink(l,side<0?"Before":"After",side*164,-54,42,black,167);
      l.save();
      l.translate(side*164,-176);
      l.scale(.41,.41);
      for (const p of glyphs) {
        const mark = p.mark==="@" ? "o" : p.mark;
        letter(l,{...p,mark,color:black},side*(p.x-384),p.y,0);
      }
      l.restore();
    }
    line(l,"M-35 -69 L32 -69 M11 -83 L32 -69 L11 -55",red,6);
    line(l,"M28 -25 l-10 -17 M50 -30 l6 -14 M16 -9 l-17 -6",red,5);
    l.restore();
    ink(r,"Dec 30",646,71,45,black,156);
    line(r,"M589 84 l121 -10",red,4);
    ink(r,"Can you catch his nose?",384,165,73,black,665,true);
    ink(r,"Press the dog. Slide to catch the @.",384,833,51,black,655);
    ink(r,"Let go to give it back.",384,896,51,red,600);
    ink(r,"A paper game",384,976,38,"#774b27",412);
    return {left:l.canvas,stock:r.canvas};
  }
  function landmark(g) {
    block(g,533,909,94,"@",.13,red);
  }
  // The nose dodges the hand. Where the two meet depends on the
  // initial press; starting at opposite ends changes the intercept.
  function target(h) {
    return [h.origin - .62*h.x, 485 + .72*(485-h.y)];
  }
  function scatter(g, h, amount, carry=0) {
    g.drawImage(scene.stock,0,0);
    if (amount || carry) {
      g.save();
      g.globalAlpha = Math.max(amount,carry);
      g.setLineDash([6,11]);
      line(g,"M"+h.x+" "+h.y+" m-42 0 a42 42 0 1 0 84 0 a42 42 0 1 0 -84 0",red,5);
      g.restore();
    }
    for (const p of glyphs) {
      const seed = p.x*71+p.y;
      const angle = Math.atan2(p.y-h.y,p.x-h.x)+.52*Math.cos(seed);
      const radius = amount * (163+83*Math.sin(seed*5));
      const dx = radius*Math.cos(angle), dy = radius*Math.sin(angle);
      if (p.mark!=="@") {
        const x = 713-Math.abs(658-Math.abs(p.x+dx-55));
        letter(g,p,x,p.y+dy*(dy<0 ? .55 : .47),amount*Math.sin(seed)*1.28);
        continue;
      }
      const [x,y] = target(h);
      // Lift the captured slug clear of a fingertip. The rest of the
      // dog comes home without it, even while it is still being held.
      const nx = p.x + amount*(x-p.x) + carry*(h.x-p.x);
      const ny = p.y + amount*(y-p.y) + carry*(Math.max(242,h.y-114)-p.y);
      if (carry>.6) {
        line(g,"M76 446 l-18 -16 M73 469 l-23 3 M89 433 l-4 -22",red,6);
        line(g,"M"+h.x+" "+(h.y-45)+" v-28",red,5);
      }
      if (carry>.01) block(g,nx,ny,92*carry,"@",-.14,red);
      if (carry<.6) letter(g,p,nx,ny,amount*.66);
    }
  }
  function spread() {
    scene ??= build();
    const g = surface();
    scatter(g,{x:384,y:494,origin:620},0);
    return {left:scene.left,right:g.canvas};
  }
  function reset() {
    cancelAnimationFrame(frameId);
    if (hand && entry===7) scatter(right.getContext("2d"),hand,0);
    hand = null;
  }
  function tick(now) {
    cancelAnimationFrame(frameId);
    const progress = (start,ms) => reduced.matches ? Number(now>=start) : ease(clamp((now-start)/ms));
    const out = progress(hand.start,270);
    const caught = progress(hand.caught,300);
    const back = progress(hand.until,620);
    scatter(right.getContext("2d"),hand,out*(1-caught)*(1-back),caught*(1-back));
    draw();
    if (back===1) {
      hand = null;
      say("Every mark is back. The red @ is his nose again.");
    } else if (out<1 || (hand.caught!==Infinity && caught<1) || hand.until!==Infinity) {
      frameId=requestAnimationFrame(tick);
    }
  }
  function press(x,y,id) {
    reset();
    const start=performance.now();
    hand={x,y,id,start,origin:620+.20*(384-x),caught:Infinity,until:Infinity};
    say("Type flies away from the "+(x<250?"head":x>500?"tail":"middle")+
      (id===null?". Use arrows to chase the nose. Activate again to let go.":"."));
    tick(start);
  }
  function steer(x,y) {
    hand.x=Math.min(701,Math.max(58,x));
    hand.y=Math.min(642,Math.max(336,y));
    const [nx,ny]=target(hand);
    const now=performance.now();
    if (hand.caught===Infinity && Math.hypot(nx-hand.x,ny-hand.y)<66) {
      hand.caught=now;
      say("Got his nose! Move it around or let go to put it back.");
    } else if (hand.id===null && hand.caught===Infinity) {
      say("Nose is "+(Math.abs(nx-hand.x)<42?"":nx>hand.x?"right ":"left ")+
        (Math.abs(ny-hand.y)<42?"":ny>hand.y?"below":"above"));
    }
    tick(now);
  }
  function release() {
    const now=performance.now();
    hand.until=hand.caught===Infinity ? Math.max(hand.start+615,now) : Math.max(hand.caught+635,now);
    tick(now);
  }
  function keyboardActive() {
    return hand?.id===null && hand.until===Infinity;
  }
  function controls(hit) {
    for (const [name,x,w] of [["head",58,227],["middle",285,202],["tail",487,214]]) {
      const b=hit("Scatter from the "+name,x,336,w,306,()=>{},"type-dog");
      b.onpointerdown=e=>{
        if (!e.isPrimary || e.button || busy || drag) return;
        e.stopPropagation();
        b.setPointerCapture(e.pointerId);
        press((e.clientX-spine)/scale,(e.clientY-topY)/scale,e.pointerId);
      };
      b.onpointermove=e=>{
        if (hand?.id===e.pointerId && hand.until===Infinity)
          steer((e.clientX-spine)/scale,(e.clientY-topY)/scale);
      };
      b.onpointerup=b.onlostpointercapture=b.onpointercancel=e=>{
        if (hand?.id===e.pointerId && hand.until===Infinity) release();
      };
      b.onclick=e=>{
        if (!e.detail && !busy && !drag) keyboardActive()?release():press(x+w/2,480,null);
      };
      b.onblur=()=>{ if (keyboardActive()) release(); };
      b.onkeydown=e=>{
        if (!keyboardActive() || !e.key.startsWith("Arrow")) return;
        e.stopPropagation();
        e.preventDefault();
        steer(hand.x+45*((e.key==="ArrowRight")-(e.key==="ArrowLeft")),
          hand.y+45*((e.key==="ArrowDown")-(e.key==="ArrowUp")));
      };
    }
  }
  return {title,landmark,reset,controls,spread};
})();
