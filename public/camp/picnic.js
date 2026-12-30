// A paper reconstruction of Squeeze. Paint the still scenery once. The
// loose ingredients below can then travel independently of the two crusts.
const picnic = (() => {
  const title = "Extra pickle";
  const red = "#b33916", brown = "#3c2615";
  let seed, scene, gesture, animation, pause;

  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function oval(g, x, y, rx, ry, fill, angle = 0) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, angle, 0, 7);
    g.fillStyle = fill;
    g.fill();
  }
  function wash(g, top, bottom, ...colors) {
    const p = g.createLinearGradient(0, top, 0, bottom);
    colors.forEach((color, i) => p.addColorStop(i / (colors.length - 1), color));
    return p;
  }
  function stroke(g, d, color, w) {
    g.lineCap = "round";
    g.lineJoin = "round";
    g.lineWidth = w;
    g.strokeStyle = color;
    g.stroke(new Path2D(d));
  }
  function shadow(g, blur = 14, y = 10) {
    g.shadowColor = blur ? "#39170983" : "transparent";
    g.shadowBlur = blur;
    g.shadowOffsetY = y;
  }
  function cloth(g, x, y, w, h, tilt) {
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    shadow(g);
    box(g, 0, 0, w, h, 11, "#f9dfad");
    shadow(g, 0);
    g.clip();
    g.fillStyle = "#b3220d66";
    for (let i = 0; i < Math.max(w,h); i += 58) {
      g.fillRect(i, 0, 29, h);
      g.fillRect(0, i, w, 29);
    }
    for (let i = 0; i < w; i += 3) {
      g.fillStyle = "#45190624";
      g.fillRect(i, 0, 1, h);
      g.fillStyle = "#fffddc4d";
      g.fillRect(0, i, w, 1);
    }
    g.setLineDash([10, 6]);
    g.lineWidth = 3;
    g.strokeStyle = "#fff3cc";
    g.strokeRect(8, 8, w - 16, h - 16);
    g.restore();
  }
  function plate(g) {
    g.save();
    g.translate(384, 515);
    shadow(g, 23, 18);
    oval(g, 0, 0, 315, 249, "#223e38");
    shadow(g, 0);
    oval(g, 0, -6, 312, 246, wash(g,-244,240,"#9cac85","#174841","#0b302b"));
    oval(g, 0, -6, 302, 236, wash(g,-240,232,"#fffce1","#d1b488","#fff0c9"));
    oval(g, 0, -6, 263, 197, wash(g,-204,191,"#ae885c","#f5dbac","#ffefc9","#e9c693"));
    for (let i = 0; i < 185; i++) {
      const a = random()*6.28, r = Math.sqrt(random());
      oval(g, r*290*Math.cos(a), r*220*Math.sin(a), random()*2, 1.4, "#61270c48");
    }
    for (let i = 0; i < 35; i++) {
      const a = random()*6.28, r = .64 + random()*.33;
      oval(g, r*258*Math.cos(a), r*184*Math.sin(a), random()*5+1, random()*3+1, "#a85622bf",a);
    }
    g.restore();
  }
  function jar(g) {
    g.save();
    g.translate(491, 663);
    g.scale(.9,.9);
    g.rotate(-.08);
    shadow(g, 22, 14);
    box(g,-112,-119,224,234,45,wash(g,-119,116,"#ffe8ac","#81802b","#44571d","#26391c"));
    shadow(g,0);
    for (let i=-2;i<=2;i++) {
      g.save();
      g.translate(i*39,0);
      g.rotate(.14*Math.sin(i*7+2));
      box(g,-23,-85,46,176,23,i%2?"#7b8b25":"#4d6515");
      for (let j=0;j<28;j++) oval(g,random()*30-15,random()*138-70,3,5,"#f2df6c73");
      g.restore();
    }
    box(g,-108,-116,216,224,39,"#ffe69621");
    box(g,-100,-131,200,36,14,"#a33216");
    box(g,-100,-133,200,26,10,"#e55728");
    for(let j=-90;j<94;j+=9) box(g,j,-129,4,19,2,"#852c15aa");
    stroke(g,"M-80 -94 Q-104 -80 -97 -34 M-96 70 Q-92 95 -74 97 M93 -62 L93 -39","#fff5cba3",9);
    box(g,-104,-30,208,93,9,"#ffeabe");
    ink(g,"DILL",1,36,63,"#325230",160,true);
    g.restore();
    stroke(g,"M607 605 l23 -36 M620 622 l37 -16 M610 705 l29 15",red,7);
  }
  // Render textures to separate paper cutouts. Keep noise fixed during motion.
  function cutout(w,h,paint) {
    const g = surface(w,h);
    g.translate(w/2,h/2);
    paint(g);
    grain(g,w,h,33);
    return g.canvas;
  }
  function toast(top) {
    return cutout(494,126,g=>{
      shadow(g,6,4);
      box(g,-237,-53,474,104,44,wash(g,-53,51,"#ffcc66","#bd5719","#763110"));
      shadow(g,0);
      box(g,-229,-49,458,85,39,wash(g,-49,36,"#ffdda1","#ffb93d","#d87018"));
      box(g,-221,-42,442,66,32,wash(g,-42,24,"#fff0b6","#efb455"));
      for(let i=0;i<660;i++) {
        const x = random()*414-207, y = random()*49-34;
        oval(g,x,y,1+random()*4,1+random()*3,i%2?"#9c450747":"#fff2bf91",random()*3);
      }
      if(top) for(let i=0;i<38;i++) {
        const x = i*10.6-196, y = random()*42-31, a = random()*3;
        oval(g,x+1,y+2,7,3,"#af5a18",a);
        oval(g,x,y,7,3,"#fff6cf",a);
      }
    });
  }
  function wheel() {
    return cutout(136,123,g=>{
      for(let i=0;i<2;i++) {
        const y = i ? -6 : 6;
        oval(g,0,y,61,50,"#254318");
        for(let j=0;j<28;j++) {
          const a = j*Math.PI/14;
          oval(g,57*Math.cos(a),y+46*Math.sin(a),6,6,i?"#4c6811":"#243a14");
        }
      }
      oval(g,0,-6,52,42,"#8fa61d");
      oval(g,0,-6,44,36,"#d1d941");
      for(let j=0;j<3;j++) {
        g.rotate(2*Math.PI/3);
        oval(g,0,17,16,12,"#9dab21");
        for(let x of [-8,0,8]) oval(g,x,18,2.8,6,"#fff1a1",-x*.06);
      }
    });
  }
  function build() {
    seed = 86;
    const l = surface(), r = surface();
    for (const g of [l,r]) {
      // The unlettered part of the illustrated index is the same stock.
      g.save();
      if (g === r) {
        g.translate(W,0);
        g.scale(-1,1);
      }
      g.drawImage(plates.contents,8,170,760,654,0,0,W,H);
      g.restore();
      g.fillStyle = wash(g, 0, H, "#a3491d42", "transparent", "transparent", "#a3491d29");
      g.fillRect(0,0,W,H);
    }
    l.save();
    l.globalCompositeOperation = "darken";
    l.drawImage(art,39,20,344,69,33,9,344,69);
    l.restore();
    ink(l,title,384,193,109,brown,640,true);
    stroke(l,"M124 219 Q340 191 638 208",red,6);
    l.save();
    l.translate(384,480);
    l.rotate(-.035);
    shadow(l);
    box(l,-333,-229,666,449,5,"#fff1cc");
    shadow(l,0);
    l.drawImage(art,64,239,643,423,-317,-212,634,417);
    l.restore();
    cloth(l,78,579,622,154,.054);
    jar(l);
    ink(l,"I went back to the sandwich",384,821,51,brown,650);
    ink(l,"Aaron and I made in August.",384,878,51,brown,650);
    ink(l,"Just for the pickle.",384,946,53,red,487);
    ink(r,"Dec 29",646,72,44,brown,158);
    stroke(r,"M585 86 l126 -9",red,4);
    ink(r,"How far can it go?",384,169,73,brown,680,true);
    cloth(r,53,295,613,486,-.083);
    plate(r);
    ink(r,"Drag either crust inward.",384,865,53,brown,660);
    ink(r,"Then let go.",384,922,51,red,425);
    ink(r,"Squeeze, redrawn",384,983,39,"#6e4b30",399);
    const greens = cutout(520,100,g=>{
      box(g,-227,-24,454,60,20,"#48591c");
      for(let j=0;j<34;j++) {
        const x=j*14-232, y=Math.sin(j*3.7)*11;
        oval(g,x,y,25,26,"#38521a");
        oval(g,x,y-7,23,21,j%2?"#88a329":"#66821b");
        oval(g,x-6,y-14,15,5,"#c1d756",-.4);
      }
    });
    const slices = cutout(494,86,g=>{
      for(let x of [-132,0,132]) {
        box(g,x-99,-25,198,59,28,"#8e240d");
        box(g,x-99,-30,198,52,24,"#e24317");
        box(g,x-82,-7,155,9,6,"#ff9161");
      }
    });
    return {left:l.canvas, base:r.canvas, top:toast(true), bottom:toast(false), greens, slices, dill:wheel()};
  }

  function lunch(g, dir, squeeze, flight, rebound = 0) {
    const cx = 384 + dir * squeeze * 38;
    const layer = (img, y, give, slip) => {
      const w = img.width*(1-give*squeeze);
      const h = img.height*(1+.21*squeeze);
      g.drawImage(img,cx-w/2+dir*slip*squeeze, y-h/2, w, h);
    };
    shadow(g,15,14);
    layer(scene.bottom,599+16*squeeze,.39,0);
    shadow(g,5,5);
    layer(scene.slices,535+5*squeeze,.30,18);
    layer(scene.greens,486-3*squeeze,.28,16);
    layer(scene.top,419-15*squeeze,.39,0);
    // A little pressure first moves the slice through the filling.
    // Once loose, the remaining travel stretches a strand of melted cheese.
    const strain = clamp(squeeze / .58);
    const stretch = clamp((squeeze - .58) / .42);
    const inside = cx - 33 * (1 - strain) + dir * 192 * strain;
    const outside = 384 + dir * (267 + 34 * stretch);
    const x = inside + (outside - inside) * flight + dir * rebound;
    const y = 506 - 26 * strain - (64 + 149 * stretch) * flight;
    shadow(g,0);
    if (squeeze > .06 || flight) {
      const anchor = cx + dir * 47;
      const sag = 59 - stretch * 47;
      const thread = "M" + anchor + " 515 Q" + ((x + anchor) / 2) + " " +
        ((y + 515) / 2 + sag) + " " + x + " " + y;
      const width = 23 - stretch * 13;
      stroke(g,thread,"#913b12",width+6);
      stroke(g,thread,"#ffba21",width);
      stroke(g,thread,"#fff09a",width*.38);
      oval(g,anchor,516,19,13,"#ffc026");
    }
    if (strain > .55) {
      g.save();
      g.translate(x,y);
      g.scale(dir,1);
      stroke(g,"M-66 -34 l-32 -20 M-42 -61 l-11 -26",red,7);
      g.restore();
    }
    g.save();
    g.translate(x,y);
    g.rotate(-.15 + dir * (strain * .7 + flight * (.7 + stretch)) + rebound * .009);
    shadow(g,11,6);
    g.drawImage(scene.dill,-68,-61);
    g.restore();
    shadow(g,0);
    if(!squeeze && !flight) {
      for(const s of [-1,1]) {
        g.save();
        g.translate(384,509);
        g.scale(s,1);
        for(const [c,w] of [["#fff1cb",24],[red,13]]) {
          stroke(g,"M299 0 L224 0 M254 -26 L224 0 L254 26",c,w);
        }
        g.restore();
      }
    }
  }
  function spread(dir=1, amount=0, flight=0) {
    scene ??= build();
    const g = surface();
    g.drawImage(scene.base,0,0);
    lunch(g,dir,amount,flight);
    return {left:scene.left,right:g.canvas};
  }
  function landmark(g) {
    scene ??= build();
    g.save();
    g.translate(201,853);
    g.scale(.287,.287);
    cloth(g,-285,-142,553,339,-.09);
    g.translate(-384,-506);
    lunch(g,1,.05,0);
    g.restore();
  }

  // Use travel as a proxy for compression, not the original particle solver.
  // Latch the breakout, not the distance. A held drag can still stretch or ease off.
  function reset() {
    cancelAnimationFrame(animation);
    clearTimeout(pause);
    if (gesture && entry === 6) right = spread().right;
    gesture = null;
  }
  function paint(hand) {
    const g = right.getContext("2d");
    g.drawImage(scene.base,0,0);
    lunch(g,hand.dir,hand.depth,hand.flight,hand.rebound);
    draw();
  }
  function animate(hand, duration, update, done) {
    cancelAnimationFrame(animation);
    const start = performance.now();
    function tick(now) {
      if (hand !== gesture) return;
      const t = reduced.matches ? 1 : clamp((now - start) / duration);
      update(t);
      paint(hand);
      if (t < 1) animation = requestAnimationFrame(tick);
      else done();
    }
    tick(start);
  }

  function push(hand, depth) {
    hand.depth = hand.out ? Math.max(.58, depth) : depth;
    if (hand.out || depth <= .58) return paint(hand);
    hand.out = true;
    say("The pickle flew " + (hand.dir > 0 ? "right!" : "left!"));
    animate(hand, 160, t => {
      hand.flight = ease(t);
    }, () => {
      hand.landed = true;
      if (hand.released) pause = setTimeout(() => release(hand), 320);
    });
  }

  function release(hand) {
    hand.released = true;
    if (hand.out && !hand.landed) return;
    const depth = hand.depth;
    animate(hand, hand.out ? 570 : 205, t => {
      // The loaf expands before the slice lands. It goes past its seat
      // and rocks once instead of tracing its way back up the launch arc.
      if (hand.out) {
        hand.depth = depth * (1 - ease(clamp(t / .50)));
        hand.flight = 1 - ease(clamp(t / .62));
        const bounce = clamp((t - .50) / .50);
        hand.rebound = -Math.sin(bounce * 2 * Math.PI) * (1 - bounce) * 61;
      } else hand.depth = depth * (1 - ease(t));
    }, () => {
      if (hand.out) say("The sandwich took its pickle back.");
      gesture = null;
    });
  }
  function controls(hit) {
    // Keep the margins outside the drawn arrows free for turning pages.
    for(const dir of [1,-1]) {
      const side = dir===1 ? "left" : "right";
      const button = hit("Push the " + side + " crust inward",dir===1?76:441,352,251,310,()=>{},"crust");
      button.onpointerdown = e=>{
        if(!e.isPrimary || e.button || busy || drag) return;
        e.stopPropagation();
        reset();
        const hand = gesture = {dir, depth:0, flight:0, id:e.pointerId, x:e.clientX};
        button.setPointerCapture(e.pointerId);
        paint(hand);
      };
      button.onpointermove = e=>{
        const hand = gesture;
        if(hand?.id === e.pointerId && !hand.released)
          push(hand,clamp((e.clientX-hand.x)*dir/(scale*226)));
      };
      button.onpointerup = button.onlostpointercapture = button.onpointercancel = e=>{
        const hand = gesture;
        if(hand?.id === e.pointerId && !hand.released) release(hand);
      };
      button.onclick = e=>{
        if(e.detail || busy || drag) return;
        reset();
        const hand = gesture = {dir, depth:0, flight:0};
        push(hand,1);
        pause = setTimeout(() => release(hand), 610);
      };
    }
  }
  return {title, controls, spread, landmark, reset};
})();
