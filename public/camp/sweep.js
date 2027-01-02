// A paper miniature of Sweep. The coffee ring makes a tiny nudge visible.
const crumbs = (() => {
  const title = "Just the crumbs";
  const dark = "#3c2114", red = "#a63212", cream = "#fff1ce";
  const board = [49, 208, 670, 554];
  const origin = [362, 484];
  let stock, game;
  function line(g, path, color, width) {
    g.lineCap = g.lineJoin = "round";
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke(new Path2D(path));
  }
  function disk(g, x, y, r, color) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  function wash(g, x, y, w, h, ...colors) {
    const gradient = g.createLinearGradient(x,y,x+w,y+h);
    colors.forEach((c,i) => gradient.addColorStop(i/(colors.length-1),c));
    return gradient;
  }
  function shadow(g, n) {
    g.shadowColor = "#271104a6";
    g.shadowBlur = n * 1.6;
    g.shadowOffsetY = n;
    g.shadowOffsetX = n * .47;
  }
  function wood(g, x, y, w, h) {
    g.save();
    shadow(g, 9);
    box(g,x,y,w,h,32,"#552712");
    g.clip();
    shadow(g, 0);
    const step = h/5;
    for (let i=0; i<5; i++) {
      const top = y+i*step;
      const color = wash(g,x,top,w,step,i%2?"#c38043":"#b67136","#a05426","#80411f");
      box(g,x,top,w,step-4,3,color);
      box(g,x,top,w,3,0,"#f6b566aa");
      for(let j=4; j<step-6; j+=5) {
        const v = top+j, k = Math.sin(i*7+j*.2)*14;
        line(g,'M'+x+' '+v+'q155 '+k+' 365 0t350 0',j%2?"#53200734":"#ffeeb321",1+j%3);
      }
      for(const u of [x+24,x+w-24]) {
        disk(g,u,top+step/2,6,"#532c19");
        disk(g,u-1,top+step/2-2,4,"#ab8963");
      }
    }
    g.restore();
  }
  function ring(g,x,y) {
    g.save();
    g.translate(x,y);
    disk(g,0,0,73,"#47220d44");
    line(g,"M-12 -69 A70 69 0 1 1 -34 -60","#552306c9",10);
    line(g,"M-52 41Q-1 96 55 43","#efb05d88",3);
    for(const [u,v,r] of [[-35,57,9],[-48,71,5],[11,-66,6],[44,54,7]]) disk(g,u,v,r,"#612709");
    g.restore();
  }
  function mug(g,x,y,a=0,s=1) {
    g.save();
    g.translate(x,y);
    g.scale(s,s);
    g.rotate(a);
    const handle="M43 -54 C102 -132 133 -49 68 -26";
    shadow(g,14);
    line(g,handle,"#632410",31);
    disk(g,0,0,85,"#772216");
    shadow(g,0);
    line(g,handle,"#d33814",25);
    line(g,"M52 -56 Q90 -108 101 -68","#ffaf5f",6);
    disk(g,-2,-5,84,wash(g,-60,-90,130,150,"#ffac60","#f34b17","#992207"));
    disk(g,-3,-8,77,"#252c29");
    disk(g,-3,-8,71,wash(g,0,-61,21,97,"#dbb884","#fff8d9","#f5d596"));
    disk(g,-2,-4,60,wash(g,-15,-55,20,120,"#150c09","#43200d","#8e4818"));
    line(g,"M-50 19Q-28 64 20 44","#d58b3e",5);
    line(g,"M-44 -34 Q-34 -48 -18 -49","#fff2c2bb",8);
    disk(g,29,33,6,"#ce8a43");
    disk(g,38,23,4,"#f1be6b");
    for(let i=0;i<33;i++) {
      g.rotate(2.4);
      disk(g,0,80,1+i%2,cream);
    }
    g.restore();
  }
  function bit(g,x,y,r) {
    g.save();
    g.translate(x,y);
    g.rotate(x*.7+y);
    g.scale(r,r);
    const crust = new Path2D("M-1 -.6Q-.3 -1.25 .45 -.94L1 -.4 .91 .48Q.65 1 -.42 .9L-1 .25Z");
    g.fillStyle="#ffd265";
    g.strokeStyle="#672907";
    g.lineWidth=.32;
    g.stroke(crust);
    g.fill(crust);
    disk(g,-.3,-.4,.34,"#ffefae");
    disk(g,.4,.28,.19,"#c67b20");
    g.restore();
  }
  function brush(g,x,y,angle,s) {
    g.save();
    g.translate(x,y);
    g.rotate(angle);
    g.scale(s,s);
    shadow(g,8);
    box(g,-194,-19,173,38,19,wash(g,0,-19,0,38,"#ffca86","#d76a1b","#692609"));
    box(g,-73,-45,94,90,12,"#743517");
    shadow(g,0);
    disk(g,-173,0,9,"#582911");
    for(let i=-21; i<=21; i++) {
      line(g,"M-51 "+(i*1.6)+"L"+(26+6*Math.sin(i*53))+" "+i*2.75,["#d58e36","#ffdd77","#eeb655","#ffeb97"][Math.abs(i)%4],4);
    }
    box(g,-80,-46,42,92,7,wash(g,0,-46,0,92,"#264231","#619570","#163f39","#0e2924"));
    for(const u of [-73,-48]) box(g,u,-44,4,88,2,"#ffcf79");
    disk(g,-60,0,5,"#eac986");
    g.restore();
  }
  function landmark(g) {
    mug(g,673,921,.38,.62);
  }
  function build() {
    const l=surface(),r=surface();
    for(const g of [l,r]) g.drawImage(plates.contents,8,170,760,654,0,0,W,H);
    l.save();
    l.globalCompositeOperation="darken";
    l.drawImage(art,39,20,344,69,33,9,344,69);
    l.restore();
    ink(l,"Clawc, Aaron’s AI",563,60,40,dark,303);
    ink(l,title,381,176,94,dark,659,true);
    l.save();
    l.beginPath();
    l.roundRect(66,208,634,474,[228,228,69,69]);
    l.clip();
    l.drawImage(art,86,257,598,399,66,208,634,423);
    l.restore();
    l.save();
    l.translate(387,604);
    l.rotate(-.048);
    wood(l,-335,-91,670,227);
    ring(l,97,12);
    mug(l,196,-26,.29,1.14);
    brush(l,-40,27,-.24,1.32);
    for(const [x,y,s] of [[-24,85,12],[12,54,8],[39,27,13],[57,-17,10],[44,-51,6],[64,-79,15],[83,-108,9],[95,-123,5]]) bit(l,x,y,s);
    l.restore();
    line(l,"M595 451l3 -40 M620 458l19 -37 M645 476l32 -20",red,8);
    ink(r,"Sweep, in miniature",235,68,42,dark,370);
    ink(r,"Jan 1",633,70,47,red,152);
    ink(r,"Drag the crumbs to the pan",384,159,63,dark,667,true);
    wood(r,...board);
    ring(r,...origin);
    r.save();
    shadow(r,9);
    box(r,586,260,113,449,25,"#11231e");
    shadow(r,0);
    box(r,582,254,114,447,24,wash(r,583,276,108,269,"#78b7a1","#356e64","#183d39"));
    box(r,586,269,95,418,14,"#21423d");
    for(let y=284;y<687;y+=22) box(r,596,y,79,6,3,"#315650");
    box(r,579,263,14,429,6,"#f4dfaa");
    r.restore();
    shadow(r,5);
    box(r,266,878,236,85,19,"#1f473c");
    shadow(r,0);
    ink(r,"Again",384,938,55,cream,200);
    return {left:l.canvas,right:r.canvas};
  }

  function fresh() {
    return { x:151, y:484, angle:-.54, cup:[...origin], down:false,
      bits:[[120,450,14],[169,437,11],[143,483,17],[193,472,13],[170,514,14],[117,523,10],[145,539,8]] };
  }
  // Magnify each game pixel four times on paper. Sweep's original
  // movedObjects() test ignores displacements of ten pixels or less.
  function distance(s) {
    return Math.hypot(s.cup[0]-origin[0],s.cup[1]-origin[1])/4;
  }
  function message(s) {
    const d=distance(s);
    if(!d) return s.bits.length ? "How far can the mug slip unnoticed?" : "All in. The mug didn’t budge!";
    const px=d<.5 ? "Under 1" : d>10 && d<10.5 ? "Over 10" : Math.round(d);
    if(d>10) return px+" px. Sweep noticed the mug move.";
    return px+" px. Sweep still says “untouched.”";
  }
  function render(g,s) {
    g.drawImage(stock.right,0,0);
    for(let i=0;i<7-s.bits.length;i++) bit(g,621+34*(i%2),340+44*i,14);
    if(s.bits.length) line(g,"M517 480h45m-17 -18l18 18 -18 18",cream,7);
    if(distance(s)>0) {
      // A chalk outline records the starting rim even on a slight graze.
      g.save();
      g.setLineDash([12,8]);
      g.strokeStyle=cream;
      g.lineWidth=5;
      g.beginPath();g.arc(origin[0],origin[1]-4,82,0,7);g.stroke();
      g.restore();
    }
    mug(g,...s.cup,(s.cup[0]-origin[0])*.005);
    for(const d of s.bits) bit(g,...d);
    if(s.bits.length) {
      g.save();
      g.beginPath();
      g.roundRect(...board,32);
      g.clip();
      if(s.down || s.keys) {
        g.save();
        g.setLineDash([9,9]);
        g.strokeStyle=s.down?cream:"#83ffda";
        g.lineWidth=4;
        g.beginPath();g.arc(s.x,s.y,85,0,7);g.stroke();
        g.restore();
        brush(g,s.x,s.y,s.angle,.78);
      } else if(!s.started) brush(g,147,573,-1.73,.87);
      g.restore();
    }
    ink(g,message(s),384,834,51,distance(s)>10?red:dark,661);
  }
  function spread() {
    stock ??= build();
    const g=surface();
    game=fresh();
    render(g,game);
    return {left:stock.left,right:g.canvas};
  }
  // Subdivide fast swipes so the brush can't jump over the mug or a crumb.
  function sweep(s,x,y) {
    x=Math.max(86,Math.min(656,x));
    y=Math.max(246,Math.min(723,y));
    const n=Math.ceil(Math.hypot(x-s.x,y-s.y)/6);
    if(!n) return;
    const dx=(x-s.x)/n,dy=(y-s.y)/n;
    s.angle=Math.atan2(dy,dx);
    for(let i=0;i<n && s.bits.length;i++) {
      s.x+=dx;s.y+=dy;
      if(!s.down) continue;
      const cup=s.cup;
      // Push only into the mug, never tow it on the way out.
      const u=cup[0]-s.x,v=cup[1]-s.y,r=Math.hypot(u,v);
      if(r>0 && r<130) {
        const push=.8*Math.max(0,u*dx+v*dy)/(r*r);
        cup[0]=Math.max(174,Math.min(473,cup[0]+u*push));
        cup[1]=Math.max(321,Math.min(652,cup[1]+v*push));
      }
      s.bits=s.bits.filter(d=>{
        if(Math.hypot(d[0]-s.x,d[1]-s.y)<85) {
          d[0]=Math.max(81,Math.min(660,d[0]+dx));
          d[1]=Math.max(239,Math.min(731,d[1]+dy));
        }
        return !(d[0]>=589 && d[1]>=274 && d[1]<=685);
      });
    }
  }
  function controls(hit) {
    let id=null, grab;
    const b=hit("Sweep the crumbs. Enter lifts or lowers the brush. Arrow keys steer.",...board,()=>{},"sweep");
    function paint(announce=false) {
      render(right.getContext("2d"),game);
      draw();
      if(announce) say(message(game)+" "+game.bits.length+" crumbs left.");
    }
    const xy=e=>[(e.clientX-spine)/scale,(e.clientY-topY)/scale];
    b.onpointerdown=e=>{
      if(!e.isPrimary || e.button || busy || drag || !game.bits.length) return;
      e.stopPropagation();
      id=e.pointerId;
      b.setPointerCapture(id);
      game.keys=false;
      game.down=true;
      const [x,y]=xy(e);
      // Let the handle pick up the whole pile, just like the bristles.
      grab=!game.started && x<218 && y>408 && y<752;
      game.started=true;
      if (!grab) [game.x,game.y]=[x,y];
      paint();
    };
    b.onpointermove=e=>{
      if(e.pointerId!==id) return;
      const [x,y]=xy(e);
      if(grab && x<205 && y>545) return;
      grab=false;
      sweep(game,x,y);
      paint();
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
      if(e.pointerId!==id) return;
      id=null;
      game.down=false;
      paint(true);
    };
    b.onclick=e=>{
      if(e.detail || busy || drag || id!==null || !game.bits.length) return;
      game.started=true;
      game.keys=true;
      game.down=!game.down;
      paint();
      say(game.down?"Brush down. Steer with arrow keys.":"Brush up.");
    };
    b.onkeydown=e=>{
      if(!e.key.startsWith("Arrow") || !game.keys) return;
      e.stopPropagation();e.preventDefault();
      sweep(game,game.x+32*((e.key==="ArrowRight")-(e.key==="ArrowLeft")),
                 game.y+32*((e.key==="ArrowDown")-(e.key==="ArrowUp")));
      paint(true);
    };
    b.onblur=()=>{
      if(game.keys) { game.keys=false;game.down=false;paint(); }
    };
    hit("Sweep again",255,863,258,115,()=>{
      game=fresh();paint(true);
    },"sweep-again");
  }
  return {title,spread,landmark,controls};
})();
