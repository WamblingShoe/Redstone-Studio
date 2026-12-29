'use strict'
// Catalog works offline. Render a page at a time even with very large registries.
const aliases10={diamond:'diamante',emerald:'esmeralda',gold:'oro',iron:'hierro',coal:'carbón',copper:'cobre',oak:'roble',dark:'oscuro',spruce:'abeto',birch:'abedul',jungle:'jungla',cherry:'cerezo',mangrove:'mangle',pale:'pálido',bamboo:'bambú',wood:'madera',planks:'tablones',log:'tronco',leaves:'hojas',sapling:'brote',block:'bloque',stone:'piedra',cobblestone:'roca',dirt:'tierra',grass:'césped',water:'agua',sand:'arena',gravel:'grava',glass:'cristal',wool:'lana',stairs:'escaleras',slab:'losa',wall:'muro',brick:'ladrillo',bricks:'ladrillos',door:'puerta',trapdoor:'trampilla',button:'botón',pressure:'presión',plate:'placa',fence:'valla',ore:'mena',carpet:'alfombra',concrete:'hormigón',bed:'cama',rail:'raíl',chest:'cofre',furnace:'horno',crafting:'fabricación',table:'mesa',crafter:'fabricador',dispenser:'dispensador',dropper:'soltador',daylight:'luz solar',note:'musical',sticky:'pegajoso',torch:'antorcha',white:'blanco',red:'rojo',cyan:'cian',black:'negro',green:'verde',purple:'morado',yellow:'amarillo',blue:'azul',orange:'naranja',pink:'rosa',gray:'gris',brown:'marrón',ice:'hielo',snow:'nieve',light:'luz',air:'aire',bulb:'bombilla',oxidized:'oxidado',waxed:'encerado',sculk:'sculk',honey:'miel',slime:'limo',sandstone:'arenisca',piston:'pistón',ladder:'escalera',terracotta:'terracota'}
const normalize10=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^minecraft:/,'').replaceAll('_',' ').trim()
function query10(value){
 const raw=value.toLowerCase().trim()
 return raw.startsWith('minecraft:')?'='+raw.slice(10):normalize10(raw)
}
function matches10(t,q){
 if(q.startsWith('='))return registryNames.has(q.slice(1))?t===q.slice(1):t.startsWith(q.slice(1))
 if(!q)return true
 const i=coreKinds.indexOf(t)
 const s=normalize10([t,label(t),english[i],spanish[i],...t.split('_').map(k=>aliases10[k])].join(' '))
 return q.split(/\s+/).every(word=>s.includes(word))
}
function profile10(v){
 const p=profiles.get(v)
 return (p.approx?tr('Reconstrucción aproximada','Approximate reconstruction'):p.channel===1?tr('Registro de prueba · incluye experimentos','Test registry · includes experiments'):tr('Registro Java','Java registry'))+' · '+p.blocks.size+tr(' bloques',' blocks')+(p.dv?' · DV '+p.dv:' · JSON / PNG')
}
function blockMode10(t){
 if(t==='redstone_wall_torch')return tr('Antorcha en pared','Wall placement')
 if(generated.includes(t))return tr('Estado técnico','Technical state')
 return modelOnly(t)?tr('Maqueta','Model'):tr('Taller','Workbench')
}
function pick10(t){
 if(!available(world.version,t))return
 choose(t==='redstone_wall_torch'?'redstone_torch':t)
 if(hint11(t))notice(hint11(t))
 if(modelOnly(t))notice(label(t)+tr(' · Maqueta sin mecánica propia',' · Model without dedicated mechanics'))
 if(t==='redstone_wall_torch')notice(tr('Pulsa una cara lateral','Click a side face'))
}
function palette10(){
 const v=world.version,p=profiles.get(v),q=query10($('search9').value)
 const order=['use','erase',...coreKinds.slice(6,13),'crafter',...coreKinds.slice(13),...coreKinds.slice(0,6)]
 if(q)order.push(...registry.ids.filter(t=>extraKind(t)&&t!=='crafter'))
 const matches=order.filter(t=>available(v,t)&&matches10(t,q))
 const palette=$('palette')
 palette.replaceChildren()
 for(const t of matches.slice(0,48)){
  const btn=makeButton('',()=>pick10(t)),s=document.createElement('span')
  s.textContent=label(t);btn.dataset.type=t;btn.title=registryNames.has(t)?'minecraft:'+t+' · '+blockMode10(t):label(t)
  if(registryNames.has(t))btn.append(icon(t))
  else{let m=document.createElement('strong');m.textContent=t==='use'?'↖':'×';btn.append(m)}
  btn.classList.toggle('active',t===tool&&!mode)
  btn.append(s);palette.append(btn)
 }
 if(matches.length>48)palette.append(makeButton('+'+(matches.length-48),()=>catalog10(v,$('search9').value)))
 $('empty9').hidden=!!matches.length
 $('catalog10').textContent=(p.approx?'≈ ':'')+tr('Catálogo','Catalog')+' · '+p.blocks.size
 $('catalog10').title=profile10(v)
 $('catalog10').onclick=()=>catalog10(v,$('search9').value)
}
function catalog10(start=world.version,query=''){
 dialog(tr('Catálogo de bloques','Block catalog')+'   /   Java '+world.version,'')
 $('modal').classList.add('wide9')
 const root=$('content'),filter=ui('input'),channel=select9([['*',tr('Todas las versiones','All versions')],['0',tr('Estables','Releases')],['1','Snapshots / RC'],['2','Beta'],['3','Alpha / Classic']],'*')
 const versions=ui('select'),info=ui('p'),search=ui('input'),stats=ui('strong'),grid=ui('div','','grid10'),pageBar=ui('div','','pages10'),actions=ui('div','','fields9')
 const scope=select9([['all',tr('Todos','All')],['core',tr('Taller','Workbench')],['model',tr('Maquetas','Models')],['tech',tr('Técnicos','Technical')],['add',tr('Nuevos frente al mundo','Added vs world')],['drop',tr('Ausentes frente al mundo','Missing vs world')]],'all')
 filter.type=search.type='search';filter.placeholder=tr('Versión o snapshot','Version or snapshot');search.placeholder=tr('Buscar bloque o minecraft:id','Block name or minecraft:id');search.value=query
 for(const el of [filter,search,versions,channel,scope])el.setAttribute('aria-label',el.placeholder|| (el===versions?'Java':el===channel?tr('Canal','Channel'):tr('Categoría','Category')))
 root.append(line9(channel,filter,versions),info,actions,line9(search,scope,stats),grid,pageBar,ui('p',tr('Maqueta indica geometría aproximada sin mecánica propia. Los estados técnicos se consultan aquí. Los perfiles antiguos usan nombres normalizados.','Models have approximate geometry and no dedicated mechanics. Technical states are listed for reference. Old profiles use normalized names.')))
 let v=start,page=0
 function render(){
  const p=profiles.get(v),current=profiles.get(world.version).blocks
  grid.replaceChildren();pageBar.replaceChildren();actions.replaceChildren()
  info.textContent=p?'Java '+v+' · '+profile10(v):tr('Sin versiones','No versions')
  if(!p){stats.textContent='';return}
  const other=v!==world.version
  if(other){
   const bad=[...new Set([...world.cells.values()].filter(b=>!available(v,b.t)||!stockAllowed13(v,b)).map(b=>b.t))]
   if(bad.length)actions.append(ui('small',tr('Incompatibles','Unsupported')+' · '+bad.slice(0,4).join(', ')+(bad.length>4?' …':'')))
   else actions.append(makeButton(tr('Cambiar a ','Switch to ')+v,()=>{$('modal').close();$('version').onchange({target:{value:v}})}))
   actions.append(makeButton(tr('Nuevo mundo vacío · ','New empty world · ')+v,()=>{
    $('modal').close();loadWorld(new World(v),6,true);storeLocal('rs.version',v);save();refresh()
   }))
  }
  const q=query10(search.value),s=scope.value
  const list=registry.ids.filter(t=>(s==='drop'?current.has(t)&&!p.blocks.has(t):p.blocks.has(t)&&(s==='all'||s==='add'&&!current.has(t)||s==='tech'&&generated.includes(t)||s==='core'&&(coreKinds.includes(t)||operated(t))||s==='model'&&modelOnly(t)))&&matches10(t,q))
  stats.textContent=list.length+(list.length===1?tr(' resultado',' result'):tr(' resultados',' results'))
  const count=24,total=Math.max(1,Math.ceil(list.length/count));page=Math.min(page,total-1)
  for(const t of list.slice(page*count,page*count+count)){
   const btn=makeButton('',()=>{$('modal').close();$('search9').value='';palette10();pick10(t)})
   btn.title='minecraft:'+t;btn.disabled=other||s==='drop'||generated.includes(t)&&t!=='redstone_wall_torch'
   btn.append(icon(t),ui('span',label(t)),ui('small',blockMode10(t)));grid.append(btn)
  }
  if(!list.length)grid.append(ui('p',tr('Sin coincidencias','No matches')))
  const prev=makeButton('←',()=>{page--;render()}),next=makeButton('→',()=>{page++;render()})
  prev.disabled=!page;next.disabled=page+1>=total;pageBar.append(prev,ui('span',(page+1)+' / '+total),next)
 }
 function update(){
  const q=filter.value.trim().toLowerCase()
  const ids=[...profiles].filter(([k,p])=>(channel.value==='*'||p.channel===+channel.value)&&k.toLowerCase().includes(q)).map(([k])=>k)
  v=ids.find(k=>k.toLowerCase()===q)||(ids.includes(v)?v:ids[0])
  versions.replaceChildren(...ids.map(k=>new Option('Java '+k,k)));versions.value=v||'';page=0;render()
 }
 filter.oninput=channel.onchange=update
 versions.onchange=()=>{v=versions.value;page=0;render()}
 scope.onchange=search.oninput=()=>{page=0;render()}
 update()
}
