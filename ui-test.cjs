const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const noop=()=>{},ctx=new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop})
function element(){return {getContext:()=>ctx,children:[],dataset:{},style:{},classList:{toggle:noop,remove:noop},getBoundingClientRect:()=>({width:980,height:700,left:0,top:0}),append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a;this.lastChild=a.at(-1)},setPointerCapture:noop,click(){this.onclick?.()},set innerHTML(s){this.children=[]}}}
const els={}
let env={assert,console,structuredClone,TextEncoder,URLSearchParams,Option:function(){},localStorage:{getItem:()=>null,setItem:noop},navigator:{language:'es'},document:{documentElement:{},getElementById:id=>els[id]??=element(),createElement:element},window:{},location:{hash:'',search:''},devicePixelRatio:1,requestAnimationFrame:noop,clearTimeout:noop,setTimeout:noop}
vm.runInNewContext(['sim.js','nbt.js','voxel.js','workbench.js'].map(x=>fs.readFileSync(__dirname+'/'+x,'utf8')).join('\n;\n')+`
for(let i=0;i<7;i++){
 loadWorld(sample(i),i)
 for(let j=0;j<20;j++)tick()
 for(let a of [-.5,.1,.8,Math.PI/2]){elev=a;scene();diagnostics()}
}
fit();scene()
function click(p){
 const [clientX,clientY]=pos(p),e={clientX,clientY,pointerId:1,button:0}
 cv.onpointerdown(e);cv.onpointerup(e);scene()
}
choose('stone');click([0,-.5,0]);assert.equal(world.get([0,0,0]).t,'stone')
click([0,.5,0]);assert.equal(world.get([0,1,0]).t,'stone')
choose('lever');click([.5,1,0]);assert.equal(world.get([1,1,0]).t,'lever')
choose('use');click([.6,1,0]);assert.equal(world.get([0,1,0]).strong,15)
for(let i=0;i<20;i++)tick()
rewind(22);assert.equal(world.tick,22)
boxA=[0,0,0];boxB=[1,1,0];capture(false);anchor=[4,0,0];assert.ok(trial());stamp();assert.equal(world.get([5,1,0]).t,'lever')
loadWorld(sample(5),5);diagnostics();assert.equal($('lesson').hidden,false)
$('qcAction').click();tick();assert.ok(world.get([0,0,0]).waiting)
$('qcAction').click();tick();assert.ok(world.get([0,0,0]).extended)
rewind(1);assert.ok(world.get([0,0,0]).event);tick();assert.ok(world.get([0,0,0]).extended)
for(let i=0;i<3;i++)tick()
$('qcAction').click();tick();assert.ok(world.get([0,0,0]).waiting)
$('qcAction').click();tick();assert.ok(!world.get([0,0,0]).extended)
console.log('PASS: interactive QC lesson including queued event rewind')
loadWorld(sample(9),9);scene()
const pick=v=>$('version').onchange({target:{value:v}})
pick('1.20.1');assert.equal(world.version,latest)
loadWorld(sample(8),8);pick('1.20.1');scene();assert.equal(world.version,'1.20.1')
const has=t=>$('palette').children.some(e=>e.dataset.type===t)
assert.ok(!has('copper_bulb')&&has('hopper'))
pick('1.21.11');assert.ok(has('copper_bulb')&&!has('sulfur'))
pick('26.2');assert.ok(has('sulfur')&&!has('snow_bricks'))
pick(latest);assert.ok(has('snow_bricks'))
choose('hopper');assert.equal(direction,5)
for(let i=0;i<10;i++){$('orient').click();assert.notEqual(direction,4)}
loadWorld(sample(8),8);$('qcAction').click();tick()
assert.equal(world.get([-2,0,0]).count,1)
$('qcAction').click();selected=[-1,0,0];diagnostics()
$('exact').onchange({target:{value:'125'}});assert.equal(cur().count,125)
$('exact').onchange({target:{value:'1729'}});assert.equal(cur().count,125)
loadWorld(sample(9),9);$('qcAction').click();tick();assert.ok(world.get([-1,0,0]).on)
console.log('PASS: four palettes, blocked downgrade, hopper orientations')
console.log('PASS: camera, placement on top and side faces, power through support, rollback, volume copy')
`,env)
