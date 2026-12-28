// Redstone Studio · discrete, synchronous teaching model
const NX=15, NY=11, NZ=3, D=[[1,0],[0,1],[-1,0],[0,-1]]
const types=['use','dust','lever','lamp','repeat','not','button','clock','compare','via','erase']
const key=(x,y,z=0)=>x+NX*(y+NY*z)
function inside(x,y,z){return x>=0&&y>=0&&z>=0&&x<NX&&y<NY&&z<NZ}
function directed(t){return ['repeat','not','compare'].includes(t)}
function conductor(b){return b&&(b.t==='dust'||b.t==='via')}
class Circuit {
 constructor(){this.cells=new Map();this.tick=0}
 get(x,y,z=0){return inside(x,y,z)?this.cells.get(key(x,y,z)):undefined}
 put(x,y,z,t,d=0,n=1,on=0){
  if(!inside(x,y,z))return
  const i=key(x,y,z)
  if(t==='erase'){this.cells.delete(i);return}
  this.cells.set(i,{x,y,z,t,d,n,on,p:0,q:[],pulse:0})
 }
 near(b,d){return this.get(b.x+D[d][0],b.y+D[d][1],b.z)}
 read(b,d){
  const a=this.near(b,d)
  if(!a||a.t==='lamp'||directed(a.t)&&a.d!==(d+2)%4)return 0
  return a.p
 }
 settle(){
  const queue=[]
  for(const b of this.cells.values()){
   if(conductor(b)||b.t==='lamp')b.p=0
   if(b.t==='lever')b.p=b.on*15
   if(b.t==='button')b.p=b.pulse?15:0
   if(b.t==='clock')b.p=Math.floor(this.tick/(b.n*2))%2?0:15
   if(b.p)queue.push(b)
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
  for(const b of this.cells.values())if(b.t==='lamp')b.p=Math.max(...D.map((_,d)=>this.read(b,d)))
 }
 step(){
  this.settle()
  const pending=[]
  for(const b of this.cells.values()){
   if(b.pulse)b.pulse--
   if(!directed(b.t))continue
   const rear=this.read(b,(b.d+2)%4)
   const side=Math.max(this.read(b,(b.d+1)%4),this.read(b,(b.d+3)%4))
   let p=b.t==='repeat'?(rear?15:0):b.t==='not'?(rear?0:15):b.on?Math.max(0,rear-side):rear>=side?rear:0
   b.q.push(p)
   pending.push([b,b.q.length>=(b.t==='repeat'?b.n:1)?b.q.shift():0])
  }
  for(const [b,p] of pending)b.p=p
  this.tick++;this.settle()
 }
 encode(){
  return 'r1.'+[...this.cells.values()].map(b=>[b.x,b.y,b.z,types.indexOf(b.t),b.d,b.n,b.on].map(n=>n.toString(16)).join('')).join('')
 }
 static decode(s){
  if(typeof s!=='string'||!/^r1\.([0-9a-f]{7}){0,495}$/.test(s))throw Error('Format')
  const board=new Circuit()
  for(let i=3;i<s.length;i+=7){
   const [x,y,z,t,d,n,on]=[...s.slice(i,i+7)].map(c=>parseInt(c,16))
   if(!inside(x,y,z)||t<1||t>9||d>3||n<1||n>4||on>1||board.get(x,y,z))throw Error('Cell')
   board.put(x,y,z,types[t],d,n,on)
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
 }
 c.settle();return c
}
if(typeof module!=='undefined')module.exports={Circuit,example}
