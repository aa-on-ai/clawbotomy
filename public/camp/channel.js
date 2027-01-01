// On the site the computer shows the cover. In here it shows this page.
const channelTwo = (() => {
  const title = "Channel 02", red = "#ad3215", cocoa = "#382214";
  const glass = [94, 279, 580, 380];
  let scene, pen;
  function stroke(g, d, color, size) {
    g.lineJoin = g.lineCap = "round";
    g.strokeStyle = color;
    g.lineWidth = size;
    g.stroke(new Path2D(d));
  }
  function shade(g, y) {
    g.shadowColor = "#301305a8";
    g.shadowOffsetY = y;
    g.shadowBlur = y * 1.7;
  }
  function enamel(g,x,y,w,h,r,...colors) {
    const fill = g.createLinearGradient(x,y,x+w*.26,y+h);
    colors.forEach((color,i)=>fill.addColorStop(i/(colors.length-1),color));
    box(g,x,y,w,h,r,fill);
  }
  function cartridge(g) {
    shade(g,6);
    box(g,-63,-100,126,111,10,"#792b12");
    shade(g,0);
    enamel(g,-61,-106,122,112,9,"#ffac54","#e65c1b","#a03112");
    for(let i=-48;i<=48;i+=6) box(g,i,-104,3,13,1,"#76261099");
    box(g,-54,-88,108,82,5,"#183d32");
    g.drawImage(face,149,296,531,531,-34,-81,68,68);
  }
  function landmark(g) {
    g.save();
    g.translate(130,502);
    g.rotate(-.14);
    g.scale(.86,.86);
    cartridge(g);
    g.restore();
  }
  function cabinet(g) {
    g.save();
    shade(g,13);
    box(g,48,216,672,565,52,"#422c1b");
    shade(g,0);
    enamel(g,49,206,670,562,52,"#fff5d9","#d8ad79","#af7849");
    enamel(g,53,222,662,542,40,"#fef1cf","#f7d6a3","#c89764");
    box(g,67,241,634,452,65,"#ab7c51");
    enamel(g,69,246,630,445,64,"#3a281d","#170f0e","#61402d");
    box(g,83,268,602,402,55,"#111c18");
    enamel(g,69,700,630,54,9,"#211710","#473526");
    for(let x=89;x<283;x+=12){
      box(g,x,710,7,36,3,"#775338");
      box(g,x,709,7,34,3,"#100d0a");
    }
    stroke(g,"M324 737l9 -21","#fc6737",10);
    stroke(g,"M338 737l9 -21","#ffe198",10);
    stroke(g,"M352 737l9 -21","#42a084",10);
    ink(g,"Camp",422,739,37,"#ffecca",112);
    box(g,536,706,72,41,6,"#101b13");
    g.shadowColor="#93fd69";g.shadowBlur=9;
    ink(g,"02",572,739,38,"#adff81",52);
    shade(g,4);
    box(g,630,702,48,48,24,"#120e08");
    shade(g,0);
    enamel(g,630,700,48,48,24,"#fff5ce","#a7855c","#fff1c8");
    stroke(g,"M635 718l37 12","#46200c",5);
    g.restore();
  }
  function scan(g) {
    for(let y=282;y<659;y+=6) box(g,94,y,580,2,0,"#66320f15");
    const shine=g.createRadialGradient(364,459,129,384,469,338);
    shine.addColorStop(0,"#fff7e000");
    shine.addColorStop(.8,"#36180916");
    shine.addColorStop(1,"#1e1009b8");
    box(g,...glass,46,shine);
  }
  function screen(g, picture) {
    g.save();
    box(g,...glass,46,"#24483e");
    g.clip();
    picture();
    scan(g);
    g.restore();
  }
  function build() {
    const l=surface(), r=surface();
    for(const g of [l,r]) g.drawImage(plates.contents,8,170,760,654,0,0,W,H);
    l.save();
    l.globalCompositeOperation="darken";
    l.drawImage(art,39,20,344,69,33,9,344,69);
    l.restore();
    ink(l,"Clawc, Aaron’s AI",567,62,39,cocoa,304);
    ink(l,title,367,174,110,cocoa,598,true);
    stroke(l,"M134 206 Q339 187 549 199",red,7);
    l.save();
    l.translate(383,412);l.rotate(-.045);
    shade(l,11);box(l,-305,-210,610,420,5,"#fff4d3");shade(l,0);
    l.drawImage(art,127,351,526,354,-291,-196,582,392);
    l.restore();
    l.save();
    l.translate(263,321);l.rotate(.058);l.scale(.505,.505);
    cabinet(l);
    box(l,509,207,147,14,6,"#37210d");
    l.save();l.translate(582,207);cartridge(l);l.restore();
    screen(l,()=>{
      box(l,...glass,46,"#f6e7c8");
      shade(l,8);l.drawImage(face,255,297,258,344);shade(l,0);
    });
    l.restore();
    stroke(l,"M584 386l27 -29 M600 412l35 -10 M570 364l8 -26",red,6);

    ink(r,"Dec 31",635,72,46,cocoa,168);
    stroke(r,"M576 88q56 -12 125 -10",red,4);
    ink(r,"Draw on the glass",384,165,75,cocoa,651,true);
    cabinet(r);
    screen(r,()=>{
      // The left leaf slips behind the edge of the tube.
      box(r,83,293,560,358,16,"#172d27");
      box(r,84,299,550,345,11,"#fff0cf");
      r.drawImage(l.canvas,503,0,265,775,94,303,117,336);
      tint(r,190,300,51,342,["#48200a00","#48200a6b","#48200a00"]);
      r.save();
      for(let i=0;i<6;i++){
        r.translate(219.52,206.36);
        r.scale(.56,.56);
        cabinet(r);
        box(r,...glass,46,"#254a3d");r.clip();
        box(r,84,299,550,345,11,"#fff0cf");
        r.drawImage(l.canvas,503,0,265,775,94,303,117,336);
      }
      r.restore();
    });

    shade(r,6);
    box(r,283,884,202,82,15,"#522511");
    shade(r,0);
    enamel(r,283,877,202,82,15,"#386555","#19392f");
    ink(r,"Wipe",384,934,53,"#fff0cf",166);
    return {left:l.canvas,stock:r.canvas};
  }
  function promptLine(g) {
    let text="Can your line meet its tiny twin?";
    if (pen) {
      if (pen.joined) text="One thread, all the way in!";
      else if (pen.id===undefined) text="Try again. End on the smaller dot.";
      else text=near()?"Let go to join the ends.":"Draw to the little red dot.";
    }
    ink(g,text,384,854,52,pen?.joined?red:cocoa,658);
  }
  function spread() {
    scene ??= build();
    const g=surface();
    g.drawImage(scene.stock,0,0);
    promptLine(g);
    return {left:scene.left,right:g.canvas};
  }
  function reset() { pen=null; }
  // Match the picture within the picture, including its off-centre spine.
  function copy(x,y) { return [219.52+.56*x,206.36+.56*y]; }
  function mark(g,x,y,r,color) {
    g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=color;g.fill();
  }
  function near() {
    return pen.moved && Math.hypot(pen.x-pen.goal[0],pen.y-pen.goal[1])<pen.radius;
  }
  function paint() {
    const g=right.getContext("2d");
    g.drawImage(scene.stock,0,0);
    if(pen) {
      g.save();
      g.beginPath();g.roundRect(...glass,46);g.clip();
      g.lineCap=g.lineJoin="round";
      // Underpaint every copy before laying the red thread across the joins.
      for(const [color,size] of [["#fff5cb",23],["#c6210d",15]]){
        g.save();
        for(let i=0;i<8;i++){
          g.lineWidth=size;g.strokeStyle=color;
          g.stroke(pen.path);
          mark(g,...pen.start,size*.74,color);
          g.translate(219.52,206.36);g.scale(.56,.56);
        }
        g.restore();
      }
      if(pen.id!==undefined) {
        // A stationary bullseye stays visible for as long as the pen is down.
        mark(g,...pen.goal,32,"#392011");
        mark(g,...pen.goal,27,near()?"#96ff95":"#ffcf46");
        mark(g,...pen.goal,18,"#fff7dd");
        mark(g,...pen.goal,11,"#c6210d");
      }
      g.restore();
    }
    promptLine(g);
    draw();
  }
  function start(x,y,id,touch=false) {
    x=Math.max(116,Math.min(x,652));
    y=Math.max(301,Math.min(y,637));
    const path=new Path2D();
    path.moveTo(x,y);
    pen={x,y,id,path,start:[x,y],goal:copy(x,y),radius:touch?54:30,moved:false};
    paint();
    say("A smaller red dot appeared. Draw to it.");
  }
  function trace(x,y) {
    pen.x=Math.max(116,Math.min(x,652));
    pen.y=Math.max(301,Math.min(y,637));
    pen.moved ||= Math.hypot(pen.x-pen.start[0],pen.y-pen.start[1])>32;
    pen.path.lineTo(pen.x,pen.y);
    paint();
  }
  function finish() {
    pen.joined=near();
    if(pen.joined) pen.path.lineTo(...pen.goal);
    pen.id=undefined;
    paint();
    say(pen.joined?"Your line joins its own copy.":"Your mark repeats down the screen.");
  }
  function controls(hit) {
    const b=hit("Draw on the glass. Enter to start or finish, arrows to draw.",...glass,()=>{},"glass");
    const xy=e=>[(e.clientX-spine)/scale,(e.clientY-topY)/scale];
    b.onpointerdown=e=>{
      if(!e.isPrimary || e.button || busy || drag) return;
      e.stopPropagation();b.setPointerCapture(e.pointerId);
      start(...xy(e),e.pointerId,e.pointerType==="touch");
    };
    b.onpointermove=e=>{ if(pen?.id===e.pointerId) trace(...xy(e)); };
    b.onpointercancel=b.onlostpointercapture=e=>{
      if(pen?.id===e.pointerId) { reset();paint();say("Drawing canceled."); }
    };
    b.onpointerup=e=>{
      if(pen?.id===e.pointerId) finish();
    };
    b.onclick=e=>{
      if(!e.detail&&!busy&&!drag) pen?.id===null?finish():start(174,359,null);
    };
    b.onkeydown=e=>{
      if(pen?.id!==null||!e.key.startsWith("Arrow")) return;
      e.preventDefault();e.stopPropagation();
      trace(pen.x+24*((e.key==="ArrowRight")-(e.key==="ArrowLeft")),
            pen.y+24*((e.key==="ArrowDown")-(e.key==="ArrowUp")));
      const dx=pen.goal[0]-pen.x,dy=pen.goal[1]-pen.y;
      say(near()?"At the copy. Enter to join.":(Math.abs(dx)>14?(dx>0?"Right ":"Left "):"")+(Math.abs(dy)>14?(dy>0?"Down":"Up"):""));
    };
    b.onblur=()=>{ if(pen?.id===null) finish(); };
    hit("Wipe the glass",264,868,240,118,()=>{reset();paint();say("Glass wiped.");},"wipe");
  }
  return {title,spread,landmark,controls,reset};
})();
