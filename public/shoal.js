import {prepareWithSegments, layoutNextLine} from './journal-pretext/layout.js'

export function mount(root) {
const pool = root.querySelector('#pool')
const lines = root.querySelector('#lines')
const fish = root.querySelector('#swim')
const cue = root.querySelector('#cue')
const canvas = fish.firstElementChild
const ctx = canvas.getContext('2d')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const palette = {k:'#292839',r:'#dc4625',o:'#ff9051',y:'#ffcf77',w:'#fffdf3',b:'#367777'}
const shapes = [
  [
    '          rrro',
    '       rrrrro    r',
    '    rooooooorrr rr',
    '  roowwoowworrorro',
    ' rowkwwrowworrroo',
    'rrwwwwrrowworrro',
    ' orooorrwwwoorooo',
    '  yyyyywwyyyo  oro',
    '    yyyyyoor    rr',
    '       roo       r',
  ],[
    '       r',
    '      ror',
    '     rooor',
    '    rrooorrr     o',
    '   roowwowworr  oo',
    '  owkwwrowworroooo',
    ' rrwwwrrowworroyyo',
    '  rooorrwwwoorrooo',
    '   yyyyywwyor  ooo',
    '     yyyoor      o',
    '      oor',
    '      or',
  ]
].map(rows => rows.flatMap((row,y) => [...row].flatMap((c,x) =>
  c===' ' ? [] : [{x,y:y-rows.length/2,color:palette[c]}])))

let width, height, unit, prepared, state=0, start=-Infinity, frame, previous
// A curious fish follows the pointer only while invited. No autonomous reflow.
let reach=0, target=0
pool.addEventListener('pointermove', event=>{
  if(event.pointerType==='mouse' && state!==2){
    target=Math.min(1,Math.max(0,(pool.getBoundingClientRect().right-event.clientX)/width))
  }
})
pool.addEventListener('pointerleave',()=>{target=0})
const prompts = ['Tap the fish. Watch its tail.', 'And the top fin? Tap again to see both.', 'Tap either fish to start over.']
function change(){
  if (!reduce.matches && performance.now()-start<750) return
  target=0
  state=(state+1)%3
  cue.textContent=prompts[state]
  start=performance.now()
  animate(start)
}
fish.onclick=cue.onclick=change

// Reserve the same paragraph height for every arrangement, including the swim back.
function wrap(space, paint){
  let cursor={segmentIndex:0,graphemeIndex:0}, row=0
  const fragment=document.createDocumentFragment()
  while(true){
    const available=width-(row<3 ? space : 0)
    const line=layoutNextLine(prepared,cursor,available-3)
    if(!line) break
    if(paint){
      const span=document.createElement('span')
      span.style.top=row*height+'px'
      span.textContent=line.text
      fragment.append(span)
    }
    cursor=line.end
    row++
  }
  if(paint) lines.replaceChildren(fragment)
  return row
}
function resize(){
  if (!pool.clientWidth) return
  width=pool.clientWidth
  const style=getComputedStyle(pool)
  height=parseFloat(style.lineHeight)
  prepared=prepareWithSegments(pool.querySelector('p').textContent,style.fontSize+' Georgia,serif')
  unit=Math.min(width/86,height/6.3)
  pool.style.height=wrap(44*unit,false)*height+'px'
  fish.style.height=3*height+'px'
  canvas.width=Math.ceil(44*unit*2)
  canvas.height=Math.ceil(6*height)
  previous=null
  pool.classList.add('ready')
  cue.hidden=fish.hidden=false
  animate(performance.now())
}
function draw(from,to,t,center,clock){
  const burst=Math.sin(Math.PI*t)
  const count=Math.max(from.length,to.length)
  for(let i=0;i<count;i++){
    const a=from[i%from.length], b=to[i%to.length]
    const x=a.x+(b.x-a.x)*t
    const y=a.y+(b.y-a.y)*t
    const wave=clock ? Math.sin(clock*3.4-x*.32)*Math.max(0,x-11)*.19 : 0
    ctx.fillStyle=t<.5?a.color:b.color
    const px=center+x-9+burst*2.6*Math.sin(i*77)
    const py=y+wave+burst*2.7*Math.cos(i*31)+(clock?Math.sin(clock*2+center*.12)*.55:0)
    ctx.fillRect(px*unit,height*1.5+py*unit,unit+.2,unit+.2)
  }
}
function animate(now){
  cancelAnimationFrame(frame)
  const t=reduce.matches?1:Math.min(1,(now-start)/750)
  const ease=t*t*(3-2*t)
  const pair=state===2?ease:state===0?1-ease:0
  reach=reduce.matches?0:reach+(target-reach)*.09
  const travel=Math.round(21*unit*reach*(1-pair))
  const space=Math.round((23+21*pair)*unit)+travel
  if(previous!==space || pair!==0 && pair!==1){
    wrap(space,true)
    fish.style.width=(space-travel)+'px'
    fish.style.right=travel+'px'
    previous=space
  }
  ctx.setTransform(1,0,0,1,0,0)
  ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.scale(canvas.width/(space-travel),canvas.height/(3*height))
  const clock=reduce.matches?0:now/1000
  const [a,b]=shapes
  if(pair>0) draw(a,a,1,(space-travel)/unit-11-21*pair,clock)
  draw(state===1?a:b,state===0?a:b,ease,(space-travel)/unit-11,clock)
  if(!reduce.matches && visible) frame=requestAnimationFrame(animate)
}
let visible=true
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  if (!width) return
  animate(performance.now())
}).observe(pool)
new ResizeObserver(() => {
  if (pool.clientWidth && pool.clientWidth !== width) requestAnimationFrame(resize)
}).observe(pool)
reduce.addEventListener('change',resize)
resize()
}
