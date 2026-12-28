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
 const demo=makeButton(tr('Probar Cobalto · 12 PNG','Try Cobalt · 12 PNG'),()=>{
  const bytes=Uint8Array.from(atob(cobalt11),c=>c.charCodeAt(0))
  read(new File([bytes],'Cobalt.zip'))
 })
 $('content').append(demo,reset);show()
 input.onchange=()=>read(input.files[0])
 async function read(file){
  if(!file)return
  input.disabled=reset.disabled=demo.disabled=true;status.textContent=tr('Leyendo imágenes…','Reading images…')
  try{const pack=await packTextures(file);if(input.isConnected)apply(pack,file.name);else for(const image of pack.values())image.close()}
  catch(e){status.textContent=tr('No se pudo leer el paquete · ','Could not read pack · ')+e.message}
  finally{input.disabled=reset.disabled=demo.disabled=false;input.value=''}
 }
}
if(typeof module!=='undefined')module.exports={packTextures}
// Original 16 px test materials. This preset exercises the same ZIP path as local files.
const cobalt11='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wMDAku7o68jAsLGf+08iKwMDA2eBR2QxAwPfYRBmPJ6/IoWBgaHO08UxxMI/uWD2pm/2qjMYXWxsLn6NVzb5uT+y8Hb96VV2Br09F486ZDlWqfjkKLA1sJw4WMCcsExok6QaWzC3OUPkhAlpAr2JDJsUFM+y8CoskVwmptKWyLDLKWdWYpajSRvjC66NmXK8LjJ6DJwTmh+yKaSr1Zgpsyt5pTEZnjjKMClE+sYijnAFBgYGBk9XP5d1TglNAFBLAQIUABQAAAAIAOKynF0BSUtb7QAAAOoAAAAtAAAAAAAAAAAAAAAAAAAAAABhc3NldHMvbWluZWNyYWZ0L3RleHR1cmVzL2Jsb2NrL2lyb25fZG9vci5wbmdQSwECFAAUAAAACADispxddhgwrewAAADpAAAALAAAAAAAAAAAAAAAAAA4AQAAYXNzZXRzL21pbmVjcmFmdC90ZXh0dXJlcy9ibG9jay9yZWRfd29vbC5wbmdQSwECFAAUAAAACADispxdyZY3NRQBAAAPAQAANAAAAAAAAAAAAAAAAABuAgAAYXNzZXRzL21pbmVjcmFmdC90ZXh0dXJlcy9ibG9jay9yZWRzdG9uZV9sYW1wX29uLnBuZ1BLAQIUABQAAAAIAOKynF3Q85hy7AAAAOkAAAAuAAAAAAAAAAAAAAAAANQDAABhc3NldHMvbWluZWNyYWZ0L3RleHR1cmVzL2Jsb2NrL29ha19idXR0b24ucG5nUEsBAhQAFAAAAAgA4rKcXYc7WPHtAAAA6gAAAC4AAAAAAAAAAAAAAAAADAUAAGFzc2V0cy9taW5lY3JhZnQvdGV4dHVyZXMvYmxvY2svd2hpdGVfd29vbC5wbmdQSwECFAAUAAAACADispxdUJn+D+wAAADpAAAALQAAAAAAAAAAAAAAAABFBgAAYXNzZXRzL21pbmVjcmFmdC90ZXh0dXJlcy9ibG9jay9jb21wb3N0ZXIucG5nUEsBAhQAFAAAAAgA4rKcXWREFKLsAAAA6QAAADEAAAAAAAAAAAAAAAAAfAcAAGFzc2V0cy9taW5lY3JhZnQvdGV4dHVyZXMvYmxvY2svcmVkc3RvbmVfbGFtcC5wbmdQSwECFAAUAAAACADispxdpIU8QesAAADpAAAALQAAAAAAAAAAAAAAAAC3CAAAYXNzZXRzL21pbmVjcmFmdC90ZXh0dXJlcy9ibG9jay9jeWFuX3dvb2wucG5nUEsBAhQAFAAAAAgA4rKcXZzIql7rAAAA6QAAACwAAAAAAAAAAAAAAAAA7QkAAGFzc2V0cy9taW5lY3JhZnQvdGV4dHVyZXMvYmxvY2svb2JzaWRpYW4ucG5nUEsBAhQAFAAAAAgA4rKcXc4rRZHsAAAA6QAAADAAAAAAAAAAAAAAAAAAIgsAAGFzc2V0cy9taW5lY3JhZnQvdGV4dHVyZXMvYmxvY2svb2FrX3RyYXBkb29yLnBuZ1BLAQIUABQAAAAIAOKynF3+wn7B7AAAAOkAAAA2AAAAAAAAAAAAAAAAAFwMAABhc3NldHMvbWluZWNyYWZ0L3RleHR1cmVzL2Jsb2NrL29ha19wcmVzc3VyZV9wbGF0ZS5wbmdQSwECFAAUAAAACADispxdjJafhusAAADpAAAAKQAAAAAAAAAAAAAAAACcDQAAYXNzZXRzL21pbmVjcmFmdC90ZXh0dXJlcy9ibG9jay9zdG9uZS5wbmdQSwUGAAAAAAwADABXBAAAzg4AAAAA'
