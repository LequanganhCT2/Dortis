import {mobileGalleryFrame,mobileGalleryEnd} from './mobileLayout.js'
// Render-only layout adapter. Never mutates persisted artist geometry.
export function visibleFrame(frame,fallback){
 const {x,y,w,h}=frame
 if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0)return fallback
 // Entirely outside the new artboard: old offsets were measured against
 // different DOM boxes. Preserve intentional partial overlaps.
 if(x+w<=0||y+h<=0||x>=100||y>=100)return fallback
 return frame
}
export function photoGrid(index,count,mobile,full=false){
 const cols=mobile?Math.min(2,count):Math.min(full?4:3,count)
 const rows=Math.ceil(count/cols),gap=mobile?3:2
 const region=mobile?{x:7,y:full?24:35,w:86,h:full?66:34}:full?{x:7,y:30,w:86,h:58}:{x:55,y:10,w:38,h:78}
 const w=(region.w-gap*(cols-1))/cols,h=(region.h-gap*(rows-1))/rows
 return {x:region.x+(index%cols)*(w+gap),y:region.y+Math.floor(index/cols)*(h+gap),w,h}
}
export function galleryOverrides(items,device,full){
 const images=items.filter(i=>i.kind==='image'&&i.path&&!i[device]?.hidden)
 if(device!=='mobile'||images.length<2)return {}
 const groups=new Map()
 for(const item of images){
  const p=item[device]||{}
  const key=[p.x??10,p.y??32,p.w??80,p.h??40].join(':')
  groups.set(key,(groups.get(key)||0)+1)
 }
 // Only auto-arrange duplicated default frames, not individually placed images.
 if(groups.size!==1)return {}
 return Object.fromEntries(images.map((item,i)=>[item.id,photoGrid(i,images.length,true,full)]))
}
export function defaultFrame(key,section,device,photoCount){
 const mobile=device==='mobile',gallery=section.layout==='mosaic'&&!section.body
 const photo=key.startsWith('image:')
 if(photo){
  const actual=(section.images||[]).map((a,i)=>a?.path?i:-1).filter(i=>i>=0)
  const slot=Number(key.slice(6)),index=actual.indexOf(slot)
  return photoGrid(index<0?slot:index,Math.max(1,index<0?(section.images||[]).length:actual.length),mobile,gallery)
 }
 const w=mobile?86:gallery?86:photoCount?45:82
 return key==='eyebrow'?{x:7,y:mobile?6:gallery?5:13,w,h:6}:key==='title'?{x:7,y:mobile?13:gallery?10:24,w,h:gallery?15:24}:{x:7,y:mobile?(photoCount?73:41):55,w,h:35}
}

export function adaptiveMobileGallery(items,section,records={},content={}){
 const images=items.filter(i=>i.kind==='image'&&i.path&&!i.mobile?.hidden||!i.kind&&i.asset?.path)
 const custom=images.filter(i=>i.kind==='image'),base=images.filter(i=>!i.kind)
 const oldAuto=galleryOverrides(custom,'mobile',section.layout==='mosaic'&&!section.body)
 const auto=images.filter(i=>!records['mobile/'+section.id+'/'+i.id]&&(
  i.kind==='image'?Boolean(oldAuto[i.id])||(!i.mobile||i.mobile.x===10&&i.mobile.y===32&&i.mobile.w===80&&i.mobile.h===40):!content.scenes?.[section.id]?.mobile&&!content.positions?.[section.id]?.mobile?.[i.id]))
 const fixed=images.filter(i=>!auto.includes(i))
 const start=Math.max(section.layout==='mosaic'&&!section.body?24:35,...fixed.map(i=>{
  const saved=records['mobile/'+section.id+'/'+i.id],raw=saved||i.mobile||content.scenes?.[section.id]?.mobile?.layers?.[i.id]
  return raw&&Number.isFinite(raw.y)&&Number.isFinite(raw.h)?raw.y+raw.h+4:0
 }))
 const out=Object.fromEntries(auto.map((item,index)=>[item.id,mobileGalleryFrame(index,auto.length,start)]))
 if(auto.length&&!content.scenes?.[section.id]?.mobile&&!content.positions?.[section.id]?.mobile?.body&&!records['mobile/'+section.id+'/body']&&section.body){
  out.body={x:7,y:Math.max(73,mobileGalleryEnd(auto.length,start)+5),w:86,h:35}
 }
 return out
}
