'use strict'
// Local-only PNG loader. Index the central directory, never execute archive entries.
let materialPack=new Map(),packName=''
async function packTextures(file,decode=createImageBitmap){
 if(file.size>160*1024*1024)throw Error('160 MB')
 const buf=await file.arrayBuffer(),bytes=new Uint8Array(buf),view=new DataView(buf)
 const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true)
 let end=bytes.length-22
 while(end>=0&&bytes.length-end<=65557&&u32(end)!==0x06054b50)end--
 if(end<0||bytes.length-end>65557||u32(end)!==0x06054b50)throw Error('ZIP')
 let p=u32(end+16),total=0
 const decoder=new TextDecoder(),out=new Map()
 for(let i=0;i<u16(end+10);i++){
  if(u32(p)!==0x02014b50)throw Error('ZIP index')
  const method=u16(p+10),len=u32(p+20),size=u32(p+24),local=u32(p+42)
  const name=decoder.decode(bytes.subarray(p+46,p+46+u16(p+28)))
  p+=46+u16(p+28)+u16(p+30)+u16(p+32)
  const match=/^assets\/minecraft\/textures\/blocks?\/([a-z0-9_]+)\.png$/.exec(name)
  if(!match||![0,8].includes(method)||size>2097152||size<24||len>2097152)continue
  if((total+=size)>67108864||out.size>=4096)throw Error('PNG budget')
  if(u32(local)!==0x04034b50)throw Error('ZIP entry')
  const start=local+30+u16(local+26)+u16(local+28)
  let data=bytes.subarray(start,start+len)
  if(method===8){
   const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
   data=new Uint8Array(size);let offset=0
   for(;;){
    const part=await reader.read()
    if(part.done)break
    if(offset+part.value.length>size){await reader.cancel();throw Error('ZIP length')}
    data.set(part.value,offset);offset+=part.value.length
   }
   if(offset!==size)throw Error('ZIP length')
  }
  if(data.length!==size)throw Error('ZIP size')
  const png=new DataView(data.buffer,data.byteOffset,data.length),width=png.getUint32(16),height=png.getUint32(20)
  if(png.getUint32(0)!==0x89504e47||png.getUint32(4)!==0x0d0a1a0a||png.getUint32(12)!==0x49484452||!width||width>1024||height<width||height*width>2097152)continue
  const bitmap=await decode(new Blob([data],{type:'image/png'}),0,0,width,width,{resizeWidth:64,resizeHeight:64,resizeQuality:'pixelated'})
  out.get(match[1])?.close();out.set(match[1],bitmap)
 }
 if(!out.size)throw Error('assets/minecraft/textures/block/*.png')
 return out
}
function packFace(id,face){
 if(!materialPack.size)return
 const alias={lit:'redstone_lamp_on',lamp:'redstone_lamp',sensor:'observer_front',front:'piston_top',green:'piston_top_sticky',case:'piston_side',back:'observer_back',bulbOn:'copper_bulb_lit',water:'water_still',lava:'lava_still'}
 const t=alias[id]||id,part=face===4?'top':face===5?'bottom':'side'
 const base=t.replace(/_(stairs|slab|wall|fence|button|pressure_plate)$/,'')
 return materialPack.get(t+'_'+part)||materialPack.get(t)||materialPack.get(base+'_planks')||materialPack.get(base)||materialPack.get(base+'s')||materialPack.get(t+'_side')||materialPack.get(t+'_top')
}
function packPanel(){
 dialog(tr('Texturas locales','Local textures'),'<p id="packHelp"></p><input id="packFile" type="file" accept=".zip,.jar"><p id="packStatus"></p>')
 $('packHelp').textContent=tr('Elige un paquete Java ZIP o tu archivo de versión JAR. Solo se leen imágenes PNG en tu navegador. Se usa el primer fotograma y se conservan los dibujos originales donde falte una textura. Dura hasta recargar la página.','Choose a Java resource ZIP or your version JAR. PNGs are read locally in your browser. The first frame is used, with built-in drawings for missing textures. Lasts until reload.')
 const input=$('packFile'),status=$('packStatus')
 const show=()=>status.textContent=materialPack.size?packName+' · '+materialPack.size+' PNG':tr('Materiales integrados','Built-in materials')
 function apply(pack,name){
  for(const image of materialPack.values())image.close()
  materialPack=pack;packName=name;show();palette10();dirty=true
 }
 const reset=makeButton(tr('Restaurar integradas','Restore built-in'),()=>{input.value='';apply(new Map(),'')})
 $('content').append(reset);show()
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return
  input.disabled=reset.disabled=true;status.textContent=tr('Leyendo imágenes…','Reading images…')
  try{const pack=await packTextures(file);if(input.isConnected)apply(pack,file.name);else for(const image of pack.values())image.close()}
  catch(e){status.textContent=tr('No se pudo leer el paquete · ','Could not read pack · ')+e.message}
  finally{input.disabled=reset.disabled=false}
 }
}
if(typeof module!=='undefined')module.exports={packTextures}
