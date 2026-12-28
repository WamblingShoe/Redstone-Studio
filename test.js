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