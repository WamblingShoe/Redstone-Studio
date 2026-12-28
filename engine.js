// Redstone Studio · discrete, synchronous teaching model
const NX=15, NY=11, NZ=3, D=[[1,0],[0,1],[-1,0],[0,-1]]
const types=['use','dust','lever','lamp','repeat','not','button','clock','compare','via','erase','piston','sticky','observer','block','slime','honey']
const actuator=t=>t==='piston'||t==='sticky'
const movable=t=>['block','slime','honey','lamp'].includes(t)
const glue=t=>t==='slime'||t==='honey'
const rotatable=t=>directed(t)||actuator(t)
const key=(x,y,z=0)=>x+NX*(y+NY*z)
function inside(x,y,z){return x>=0&&y>=0&&z>=0&&x<NX&&y<NY&&z<NZ}
function directed(t){return ['repeat','not','compare','observer'].includes(t)}
function conductor(b){return b&&(b.t==='dust'||b.t==='via')}
class Circuit {
 constructor(){this.cells=new Map();this.tick=0}
 get(x,y,z=0){return inside(x,y,z)?this.cells.get(key(x,y,z)):undefined}
 put(x,y,z,t,d=0,n=1,on=0){
  if(!inside(x,y,z))return
  const i=key(x,y,z)
  const old=this.cells.get(i)
  if(old?.t==='head')return
  if(old&&actuator(old.t)&&old.on)this.cells.delete(key(...this.front(old)))
  if(t==='erase'){this.cells.delete(i);return}
  this.cells.set(i,{x,y,z,t,d,n,on,p:0,q:[],pulse:0})
 }
 front(b){return [b.x+D[b.d][0],b.y+D[b.d][1],b.z]}
 // Validate the entire movement before committing any block displacement.
 shift(first,d){
  if(!first)return true
  const group=new Set([first]),[dx,dy]=D[d]
  for(const b of group){
   if(!movable(b.t)||group.size>12||!inside(b.x+dx,b.y+dy,b.z))return false
   const dest=this.near(b,d)
   if(dest)group.add(dest)
   if(glue(b.t))for(let k=0;k<4;k++){
    const side=this.near(b,k)
    if(side&&movable(side.t)&&(!glue(side.t)||side.t===b.t))group.add(side)
   }
  }
  for(const b of group)this.cells.delete(key(b.x,b.y,b.z))
  for(const b of group){
   b.x+=dx;b.y+=dy
   this.cells.set(key(b.x,b.y,b.z),b)
  }
  return true
 }
 move(b,powered){
  b.blocked=false
  if(!!b.on===powered)return
  const f=this.front(b)
  if(powered){
   if(!inside(...f)||!this.shift(this.get(...f),b.d)){b.blocked=true;return}
   this.put(...f,'head',b.d);b.on=1
  }else{
   this.cells.delete(key(...f));b.on=0
   const target=this.get(f[0]+D[b.d][0],f[1]+D[b.d][1],b.z)
   if(b.t==='sticky'&&target&&movable(target.t))this.shift(target,(b.d+2)%4)
  }
 }
 observe(b){
  const c=this.near(b,(b.d+2)%4)
  return c?[c.t,c.d,c.n,c.on,c.p].join('/'):'air'
 }
 snapshot(){return {tick:this.tick,cells:structuredClone(this.cells)}}
 recover(frame){this.tick=frame.tick;this.cells=structuredClone(frame.cells)}
 near(b,d){return this.get(b.x+D[d][0],b.y+D[d][1],b.z)}
 read(b,d){
  const a=this.near(b,d)
  if(!a||actuator(a.t)||a.t==='lamp'||directed(a.t)&&a.d!==(d+2)%4)return 0
  return a.p
 }
 settle(){
  const queue=[]
  for(const b of this.cells.values()){
   if(actuator(b.t)||conductor(b)||b.t==='lamp')b.p=0
   if(b.t==='lever')b.p=b.on*15
   if(b.t==='button')b.p=b.pulse?15:0
   if(b.t==='clock')b.p=Math.floor(this.tick/(b.n*2))%2?0:15
   if(b.p&&b.t!=='lamp')queue.push(b)
  }
  function push(a,p){if(conductor(a)&&a.p<p){a.p=p;queue.push(a)}}
  for(let i=0;i<queue.length;i++){
   const b=queue[i],level=b.p-(conductor(b)?1:0)
   for(let d=0;d<4;d++)if(!directed(b.t)||b.d===d)push(this.near(b,d),level)
   if(b.t==='via')for(let dz of [-1,1]){
    let a=this.get(b.x,b.y,b.z+dz)
    if(a?.t==='via')push(a,level)
   }
  }
  for(const b of this.cells.values())if(b.t==='lamp'||actuator(b.t))b.p=Math.max(...D.map((_,d)=>actuator(b.t)&&b.d===d?0:this.read(b,d)))
  for(const b of this.cells.values())if(b.t==='observer'&&b.seen===undefined)b.seen=this.observe(b)
 }
 step(){
  this.settle()
  const pending=[],moves=[]
  for(const b of this.cells.values()){
   if(b.pulse)b.pulse--
   if(actuator(b.t))moves.push([b,!!b.p])
   if(b.t==='observer'){
    const state=this.observe(b)
    pending.push([b,b.seen!==state?15:0]);b.seen=state;continue
   }
   if(!directed(b.t))continue
   const rear=this.read(b,(b.d+2)%4)
   const side=Math.max(this.read(b,(b.d+1)%4),this.read(b,(b.d+3)%4))
   let p=b.t==='repeat'?(rear?15:0):b.t==='not'?(rear?0:15):b.on?Math.max(0,rear-side):rear>=side?rear:0
   b.q.push(p)
   pending.push([b,b.q.length>=(b.t==='repeat'?b.n:1)?b.q.shift():0])
  }
  for(const [b,p] of pending)b.p=p
  for(const [b,on] of moves)this.move(b,on)
  this.tick++;this.settle()
 }
 encode(){
  return 'r2.'+[...this.cells.values()].filter(b=>b.t!=='head').map(b=>[b.x,b.y,b.z,types.indexOf(b.t),b.d,b.n,b.on].map(n=>n.toString(17)).join('')).join('')
 }
 static decode(s){
  if(typeof s!=='string'||!/^r[12]\.([0-9a-g]{7}){0,495}$/.test(s))throw Error('Format')
  const board=new Circuit()
  for(let i=3;i<s.length;i+=7){
   const [x,y,z,t,d,n,on]=[...s.slice(i,i+7)].map(c=>parseInt(c,17))
   if(!inside(x,y,z)||t<1||t===10||t>(s[1]==='1'?9:16)||d>3||n<1||n>4||on>1||board.get(x,y,z))throw Error('Cell')
   board.put(x,y,z,types[t],d,n,on)
  }
  for(const b of board.cells.values())if(actuator(b.t)&&b.on){
   const f=board.front(b)
   if(!inside(...f)||board.get(...f))throw Error('Head collision')
   board.put(...f,'head',b.d)
  }
  board.settle();return board
 }
}
function example(i){
 const c=new Circuit(),add=(x,y,t,d=0,n=1,on=0,z=0)=>c.put(x,y,z,t,d,n,on)
 function row(x,end,y,z=0){for(;x<=end;x++)c.put(x,y,z,'dust')}
 if(i===0){
  add(2,5,'clock',0,3);row(3,11,5)
  for(let x of [4,7,10]){
   add(x,5,'repeat',0,3)
   for(let d of [-1,1]){
    add(x+1,5+d,'dust');add(x+1,5+d*2,'lamp')
   }
  }
  add(12,5,'lamp')
 }else if(i===1){
  for(let y of [3,7]){add(3,y,'lever',0,1,+(y===3));row(4,7,y);add(7,y===3?4:6,'dust')}
  row(7,10,5);add(11,5,'lamp')
 }else if(i===2){
  for(let y of [3,7]){add(2,y,'lever',0,1,1);row(3,7,y);add(5,y,'not');add(7,y===3?4:6,'dust')}
  row(7,11,5);add(9,5,'not');add(12,5,'lamp')
 }else if(i===3){
  add(1,5,'lever',0,1,1);row(2,12,5);add(8,5,'compare',0,1,1);add(13,5,'lamp')
  add(8,2,'lever');add(8,3,'dust');add(8,4,'dust')
 }else if(i===4){
  add(2,5,'lever',0,1,1);row(3,6,5);add(7,5,'via');add(7,5,'via',0,1,0,1);row(8,11,5,1);add(12,5,'lamp',0,1,0,1)
  add(7,1,'lever');for(let y of [2,3,4,5,6,7,8])add(7,y,'dust',0,1,0,2);add(7,9,'lamp',0,1,0,2)
 }else if(i===10){
  // Aurora: one clock, a vertical bus, and three nested light chasers.
  add(7,5,'via')
  add(6,5,'clock',0,4)
  for(let z=0;z<3;z++){
   const L=1+2*z,R=14-L,T=1+z,B=10-T
   const at=(x,y,t,d=0,n=1)=>add(x,y,t,d,n,0,z)
   if(z)at(7,5,'via')
   for(let y=T;y<=B;y++){
    if(y!==5)at(7,y,'dust')
   }
   for(const y of [T,B]){
    for(const dir of [-1,1]){
     for(let i=1;i<=R-7;i++){
      const x=7+i*dir
      if(i%2)at(x,y,'repeat',dir===1?0:2,2)
      else at(x,y,'dust')
      if(i%2===0)at(x,y+(y===T?-1:1),'lamp')
     }
    }
    at(7,y+(y===T?-1:1),'lamp')
   }
   for(let x of [L,R])for(let y=T+1;y<B;y++){
    if(y===5)at(x,y,'lamp')
    else if(y===T+1||y===B-1)at(x,y,'repeat',y<5?1:3,2)
    else at(x,y,'dust')
   }
  }
 }else if(i===11){
  // Two-input three-channel delay lab
  for(let y of [2,5,8]){
   add(2,y,'clock',0,3);row(3,11,y)
   for(let x of [5,8])add(x,y,'repeat',0,(y+1)/3)
   add(12,y,'lamp')
  }
 }else if(i===7){
  add(1,5,'clock',0,3);row(2,4,5);add(5,5,'sticky')
  for(let y of [4,5,6])add(6,y,'slime')
  add(6,3,'block');add(6,7,'block')
  for(let y of [3,5,7]){
   add(8,y,'observer');row(9,12,y);add(13,y,'lamp')
  }
 }else if(i===8){
  for(let y of [3,7]){
   add(2,y,'lever');row(3,4,y);add(5,y,y===3?'piston':'sticky')
   add(6,y,'block');add(7,y,'block');add(9,y,'observer');row(10,11,y);add(12,y,'lamp')
  }
 }else if(i===9){
  add(2,5,'clock',0,4);row(3,4,5);add(5,5,'sticky')
  add(6,5,'honey');add(6,4,'honey');add(6,3,'block');add(6,6,'slime');add(6,7,'slime')
  add(8,4,'observer');row(9,11,4);add(12,4,'lamp')
 }
 c.settle();return c
}
if(typeof module!=='undefined')module.exports={Circuit,example}

/** A single-floor blueprint. Never leave a head without its piston. */
function capture(c,a,b){
 const left=Math.min(a[0],b[0]),top=Math.min(a[1],b[1])
 const w=Math.abs(a[0]-b[0])+1,h=Math.abs(a[1]-b[1])+1,parts=[]
 for(const cell of c.cells.values()){
  const {t,d,n,on}=cell,x=cell.x-left,y=cell.y-top
  if(cell.z!==a[2]||x<0||y<0||x>=w||y>=h)continue
  if(t==='head'||(actuator(t)&&on)){
   const sign=t==='head'?-1:1,fx=x+sign*D[d][0],fy=y+sign*D[d][1]
   if(fx<0||fy<0||fx>=w||fy>=h)return null
  }
  parts.push({x,y,t,d,n,on})
 }
 return {w,h,parts}
}
function transformClip(clip,mirror=false){
 const {w,h}=clip
 return {w:mirror?w:h,h:mirror?h:w,parts:clip.parts.map(b=>({...b,
  x:mirror?w-1-b.x:h-1-b.y,y:mirror?b.y:b.x,d:mirror?(6-b.d)%4:(b.d+1)%4
 }))}
}
function canStamp(c,clip,[x,y,z]){
 return clip.parts.length>0&&inside(x,y,z)&&inside(x+clip.w-1,y+clip.h-1,z)&&
  clip.parts.every(b=>!c.get(x+b.x,y+b.y,z))
}
function stamp(c,clip,anchor){
 if(!canStamp(c,clip,anchor))return false
 for(const b of clip.parts)c.put(anchor[0]+b.x,anchor[1]+b.y,anchor[2],b.t,b.d,b.n,b.on)
 c.settle();return true
}
if(typeof module!=='undefined')Object.assign(module.exports,{capture,transformClip,canStamp,stamp})

/** Return a period only after three matching intervals between rising edges. */
function pulsePeriod(samples){
 const edges=[]
 for(let i=1;i<samples.length;i++)if(samples[i]>0&&!samples[i-1])edges.push(i)
 if(edges.length<4)return null
 const [a,b,c,d]=edges.slice(-4),period=d-c
 return b-a===period&&c-b===period&&samples.length-1-d<period?period:null
}
if(typeof module!=='undefined')module.exports.pulsePeriod=pulsePeriod
