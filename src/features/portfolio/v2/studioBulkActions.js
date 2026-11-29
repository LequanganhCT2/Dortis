import {studioElements} from '../templates/studioModel.js'
import {frameKey,textDesignForItem,frameForItem,normalizeFrame,pageAspect} from './imageFrameModel.js'
import {TEXT_FONTS,normalizeTextDesign,textFontCss} from './textDesign.js'
export function titleFontUpdates(publication,content,records,font){
 if(!TEXT_FONTS.some(([id])=>id===font))return []
 const updates=[]
 for(const section of publication?.view?.sections||[]){
  const titles=[{id:'title'},...studioElements(publication,section.id).filter(item=>item.kind==='title')]
  for(const device of ['desktop','mobile'])for(const item of titles){
   if(!frameKey(section.id,item.id,device))continue
   const value=textDesignForItem(content,section,item,device,records)
   updates.push({section:section.id,layer:item.id,device,value:{...value,font}})
  }
 }
 return updates
}
export function removeBaseImage(pair,sectionId,index){
 if(!Number.isInteger(index)||index<0)return pair
 const section=pair.snapshot?.view?.sections?.find(s=>s.id===sectionId)
 if(!section?.images?.[index]?.path)return pair
 const slot=sectionId+':'+index
 return {content:{...pair.content,images:{...pair.content.images,[slot]:null}},snapshot:{...pair.snapshot,view:{...pair.snapshot.view,sections:pair.snapshot.view.sections.map(s=>s.id===sectionId?{...s,images:s.images.map((image,i)=>i===index?null:image)}:s)}}}
}

// Format painter: semantic types are distinct; neither text nor asset data is copied.
export function formatGroup(item){
 if(!item)return null
 const kind=item.kind||(/^image:\d+$/.test(item.id)?'image':item.id)
 if(kind==='image')return 'image'
 if(kind==='title')return 'title'
 if(kind==='body'||kind==='text')return 'body'
 if(kind==='eyebrow')return 'eyebrow'
 if(kind==='button')return 'button'
 if(String(kind).startsWith('note:'))return 'note'
 return null
}
export const FORMAT_LABELS={image:'ảnh',title:'tiêu đề',body:'nội dung',eyebrow:'nhãn phụ',button:'nút',note:'chữ trang trí'}
const fields=['size','font','weight','align','lineHeight','spacing','color']
export function copyTextFormat(target,source){
 return normalizeTextDesign({...target,...Object.fromEntries(fields.map(key=>[key,source[key]]))})
}
export function copyImageFormat(target,source,fromDevice,toDevice){
 // Maintain physical aspect ratio when transferring between different artboards.
 const h=fromDevice===toDevice?source.h:source.w*pageAspect(toDevice)/source.ratio
 return normalizeFrame({...target,w:source.w,h,ratio:source.ratio,locked:source.locked,zoom:source.zoom,cropX:source.cropX,cropY:source.cropY},toDevice)
}
function candidates(publication,section,device){
 const base=['eyebrow','title','body'].filter(id=>String(section[id]||'').trim()).map(id=>({id}))
 const images=(section.images||[]).flatMap((asset,i)=>asset?.path?[{id:'image:'+i}]:[])
 const notes=(publication.scenes?.[section.id]?.[device]?.notes||[]).filter(note=>String(note.text||'').trim()).map(note=>({id:'note:'+note.id}))
 const custom=studioElements(publication,section.id).filter(item=>item.kind==='image'?Boolean(item.path):Boolean(String(item.text||'').trim()))
 return [...base,...images,...notes,...custom]
}
export function formatUpdates({publication,content,records,selected,source,device,scope='section',bothDevices=false}){
 if(!selected||!source||!['section','portfolio'].includes(scope)||!['desktop','mobile'].includes(device))return []
 const group=formatGroup(selected.item)
 if(!group)return []
 const updates=[]
 const sections=(publication?.view?.sections||[]).filter(s=>scope==='portfolio'||s.id===selected.section.id)
 for(const section of sections)for(const targetDevice of bothDevices?['desktop','mobile']:[device]){
  for(const item of candidates(publication,section,targetDevice)){
   if(formatGroup(item)!==group||!frameKey(section.id,item.id,targetDevice))continue
   if(section.id===selected.section.id&&item.id===selected.id&&targetDevice===device)continue
   const target=group==='image'?frameForItem(content,section,item,targetDevice,records):textDesignForItem(content,section,item,targetDevice,records)
   const value=group==='image'?copyImageFormat(target,source,device,targetDevice):copyTextFormat(target,source)
   updates.push({section:section.id,layer:item.id,device:targetDevice,value})
  }
 }
 return updates
}
// Resolve inherited styles only on an explicit copy action, not while scrolling.
export function effectiveTextFormat(design,computed){
 if(!computed)return normalizeTextDesign(design)
 const num=(value,fallback)=>Number.isFinite(parseFloat(value))?parseFloat(value):fallback
 const size=num(computed.fontSize,design.size||16)
 const family=String(computed.fontFamily||'').split(',')[0].replace(/["']/g,'').trim().toLowerCase()
 const font=Object.entries(textFontCss).find(([,css])=>css.split(',')[0].replace(/["']/g,'').trim().toLowerCase()===family)?.[0]||design.font
 const rgb=String(computed.color||'').match(/^rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/i)
 const color=rgb?'#'+rgb.slice(1,4).map(n=>Math.max(0,Math.min(255,Number(n))).toString(16).padStart(2,'0')).join(''):design.color
 return normalizeTextDesign({...design,size,font,weight:num(computed.fontWeight,design.weight||400),align:['left','center','right'].includes(computed.textAlign)?computed.textAlign:design.align,lineHeight:num(computed.lineHeight,size*(design.lineHeight||1.45))/size,spacing:num(computed.letterSpacing,design.spacing),color})
}
