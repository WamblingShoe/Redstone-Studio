const assert=require('node:assert/strict')
const {Circuit,example}=require('./engine')
for(let i=0;i<6;i++){
 const c=example(i)
 assert.equal(Circuit.decode(c.encode()).encode(),c.encode())
}
for(let s of ['r1.fffffff','r1.00010100001010','bad','r1.0000010'])assert.throws(()=>Circuit.decode(s))
for(let a of [0,1])for(let b of [0,1])for(let i of [1,2]){
 let c=example(i),x=i===1?3:2
 c.get(x,3).on=a;c.get(x,7).on=b
 c.step();c.step()
 assert.equal(+(c.get(i===1?11:12,5).p>0),i===1?a||b:a&&b)
}
let c=example(0),out=[]
for(let i=0;i<24;i++){c.step();out.push(c.get(12,5).p)}
assert.equal(out.findIndex(Boolean),8)
assert.equal(out[14],0)
c=example(3);c.step();assert.equal(c.get(8,5).p,10);c.get(8,2).on=1;c.step();assert.equal(c.get(8,5).p,0)
c=example(4);assert.equal(c.get(12,5,1).p,6);assert.equal(c.get(7,9,2).p,0)
c=new Circuit();c.put(0,0,0,'button');c.get(0,0).pulse=10
for(let i=1;i<=14;i++)c.put(i,0,0,'dust')
c.put(14,1,0,'dust');c.put(14,2,0,'dust')
c.settle();assert.equal(c.get(14,1).p,1);assert.equal(c.get(14,2).p,0)
for(let i=0;i<10;i++)c.step()
assert.equal(c.get(1,0).p,0)
console.log('PASS: serialization, validation, truth tables, delay, clock, comparator, vias, isolation, signal falloff and button duration')
assert.equal(Circuit.decode('r1.3302011').get(3,3).p,15)
for(const bad of ['r2.000b011100e010','r2.e00c011','r2.000a010'])assert.throws(()=>Circuit.decode(bad))
for(let i=7;i<=9;i++){
 const c=example(i)
 for(let t=0;t<26;t++){
  c.step()
  assert.equal(Circuit.decode(c.encode()).encode(),c.encode())
 }
}
c=example(7);const initial=c.snapshot();c.step()
assert.equal(c.get(6,5).t,'head');assert.equal(c.get(7,3).t,'block')
assert.equal(c.get(8,3).p,0);c.step();assert.equal(c.get(8,3).p,15)
assert.equal(c.get(13,3).p,12);c.step();assert.equal(c.get(8,3).p,0)
for(let i=0;i<4;i++)c.step()
assert.equal(c.get(6,5).t,'slime');assert.equal(c.get(7,3),undefined)
c.recover(initial);assert.equal(c.tick,0);c.step();assert.equal(initial.cells.get(6+15*5).t,'slime')
c=example(8)
for(const y of [3,7])c.get(2,y).on=1
c.step()
for(const y of [3,7])c.get(2,y).on=0
c.step();assert.equal(c.get(6,3),undefined);assert.equal(c.get(6,7).t,'block')
c=example(9);c.step();assert.equal(c.get(7,4).t,'honey');assert.equal(c.get(6,6).t,'slime')
for(let n of [12,13]){
 c=new Circuit();c.put(0,1,0,'lever',0,1,1);c.put(0,0,0,'piston')
 for(let x=1;x<=n;x++)c.put(x,0,0,'block')
 c.step()
 assert.equal(c.get(0,0).blocked,n===13)
 assert.equal(c.get(1,0).t,n===13?'block':'head')
}
console.log('PASS: legacy links, piston limit, adhesion, retraction, observer timing, rollback and head validation')

const {capture,transformClip,canStamp,stamp}=require('./engine')
c=example(10)
const seen=new Set()
for(let tick=0;tick<48;tick++){
 c.step()
 for(let b of c.cells.values())if(b.t==='lamp'&&b.p)seen.add(b)
}
assert.equal(seen.size,36)
assert.equal(Circuit.decode(c.encode()).cells.size,130)
c=example(8)
let clip=capture(c,[8,3,0],[2,3,0])
assert.equal(clip.parts.length,6)
assert.equal(canStamp(c,clip,[2,3,0]),false)
assert.equal(canStamp(c,clip,[12,3,0]),false)
const turn=transformClip(clip)
assert.equal(turn.parts.find(b=>b.t==='piston').d,1)
assert.ok(stamp(c,turn,[0,1,1]))
assert.equal(c.get(0,4,1).t,'piston')
assert.deepEqual(transformClip(transformClip(clip,true),true),clip)
assert.deepEqual(transformClip(transformClip(transformClip(turn))),clip)
c.get(2,3).on=1;c.step()
assert.equal(capture(c,[5,3,0],[5,3,0]),null)
assert.ok(stamp(c,transformClip(capture(c,[5,3,0],[8,3,0]),true),[1,2,2]))
assert.equal(Circuit.decode(c.encode()).get(3,2,2).t,'head')
console.log('PASS: Aurora, 36 lamps, copy, rotate, mirror, collisions and piston integrity')

const {pulsePeriod}=require('./engine')
assert.equal(pulsePeriod([0,1,0,1,0,1,0,1]),2)
assert.equal(pulsePeriod([0,1,0,1,1,0,1,0,1]),null)
assert.equal(pulsePeriod([0,1,0,1,0,1,0,1,0,0]),null)
