import {COMPACT_MODE_KEY,COMPACT_MODE_RULE} from './responsiveLayout.js'
import {roleKey,roleRule,parseRoleRule,validTextRole} from './textRoles.js'
import {normalizeTextDesign,textDesignRule,parseTextDesignRule} from './textDesign.js'
import {MOBILE_Y_MAX} from './mobileLayout.js'
import {defaultFrame,visibleFrame,galleryOverrides,adaptiveMobileGallery} from './photoLayout.js'
import {getScene} from '../templates/sectionDesign.js'
import {resolveStudioLayout,studioElements} from '../templates/studioModel.js'
export const DEFAULT_RATIO=.75
export const FRAME_POSITION_MIN=-100
export const FRAME_POSITION_MAX=200
export const pageAspect=device=>device==='mobile'?9/19:16/9
const n=(v,f)=>Number.isFinite(Number(v))?Number(v):f
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
const round=v=>Math.round(v*10000)/10000
const safeId=v=>typeof v==='string'&&/^[a-zA-Z0-9:_-]{1,128}$/.test(v)
export const frameKey=(section,id,device)=>safeId(section)&&safeId(id)&&['desktop','mobile'].includes(device)?device+'/'+section+'/'+id:null
export function normalizeFrame(raw={},device='desktop'){
 const a=pageAspect(device),ratio=clamp(n(raw.ratio,DEFAULT_RATIO),.2,5),locked=raw.locked!==false
 let w=clamp(n(raw.w,20),1,100),h=clamp(n(raw.h,40),1,100)
 if(locked){w=Math.min(w,100*ratio/a);h=w*a/ratio}
 return {x:round(clamp(n(raw.x,0),FRAME_POSITION_MIN,FRAME_POSITION_MAX)),y:round(clamp(n(raw.y,0),FRAME_POSITION_MIN,device==='mobile'?MOBILE_Y_MAX:FRAME_POSITION_MAX)),w:round(w),h:round(h),
  ratio:round(locked?ratio:clamp(w*a/h,.01,100)),locked,cropX:round(clamp(n(raw.cropX,50),0,100)),cropY:round(clamp(n(raw.cropY,50),0,100)),zoom:round(clamp(n(raw.zoom,1),1,3))}
}
export function defaultImageFrame(g,device){
 const a=pageAspect(device),w=Math.min(g.w,g.h*DEFAULT_RATIO/a),h=w*a/DEFAULT_RATIO
 return normalizeFrame({x:g.x+(g.w-w)/2,y:g.y+(g.h-h)/2,w,h},device)
}
export function changeFrameRatio(frame,ratio,device){
 const a=pageAspect(device),r=clamp(n(ratio,DEFAULT_RATIO),.2,5),w=Math.min(frame.w,100*r/a)
 return normalizeFrame({...frame,ratio:r,w,h:w*a/r},device)
}
export function resizeFrame(frame,dx,dy,device){
 if(!frame.locked)return normalizeFrame({...frame,w:frame.w+dx,h:frame.h+dy},device)
 const factor=Math.abs(dx/frame.w)>=Math.abs(dy/frame.h)?1+dx/frame.w:1+dy/frame.h
 return normalizeFrame({...frame,w:frame.w*Math.max(.01,factor)},device)
}
export function moveFrame(frame,dx,dy,device){return normalizeFrame({...frame,x:frame.x+dx,y:frame.y+dy},device)}
export function panFrame(frame,dx,dy,box,image,device){
 const scale=Math.max(box.width/image.width,box.height/image.height)*frame.zoom
 const ox=image.width*scale-box.width,oy=image.height*scale-box.height
 return normalizeFrame({...frame,cropX:ox>1?frame.cropX-dx*100/ox:frame.cropX,cropY:oy>1?frame.cropY-dy*100/oy:frame.cropY},device)
}
export function geometryForItem(content,section,item,device,records={}){
 const scene=getScene(content,section,device),custom=Boolean(item.kind)
 const raw=custom?item[device]||{}:scene?.layers?.[item.id]||content.positions?.[section.id]?.[device]?.[item.id]||{}
 const base=defaultFrame(item.id,section,device,(section.images||[]).filter(a=>a?.path).length+studioElements(content,section.id).filter(a=>a.kind==='image'&&a.path&&!a[device]?.hidden).length)
 let g=custom?{...base,...resolveStudioLayout(raw,item.kind,device)}:scene?{...base,...raw}:{...base,x:base.x+base.w*(raw.x||0)/100,y:base.y+base.h*(raw.y||0)/100,w:raw.widthPct??base.w*(raw.scaleX||1),h:base.h*(raw.scaleY||1)}
 if(!custom&&!scene)g=visibleFrame(g,base)
 const all=[...(section.images||[]).map((asset,index)=>({id:'image:'+index,asset})),...studioElements(content,section.id)].filter(i=>content.deletedLayers?.[section.id]?.[i.id]!==true)
 const auto=device==='mobile'?adaptiveMobileGallery(all,section,records,content):{}
 if(auto[item.id])g={...g,...auto[item.id]}
 return g
}
export function frameForItem(content,section,item,device,records={}){
 const key=frameKey(section.id,item.id,device)
 return records[key]?.kind!=='text'&&records[key]?records[key]:defaultImageFrame(geometryForItem(content,section,item,device,records),device)
}
export function textDesignForItem(content,section,item,device,records={}){
 const record=records[frameKey(section.id,item.id,device)]
 const {x,y,w}=geometryForItem(content,section,item,device,records)
 return record?.kind==='text'?record:normalizeTextDesign({x,y,w})
}
const properties=['x','y','w','h','ratio','locked','cropX','cropY','zoom']
export function frameStylesheet(records){
 const lines=['/* DORTIS IMAGE FRAMES v1 */']
 for(const key of Object.keys(records).sort()){
  if(key===COMPACT_MODE_KEY){if(records[key]?.mode==='manual')lines.push(COMPACT_MODE_RULE);continue}
  const [device,section,id]=key.split('/')
  if(device==='role'){if(roleKey(section,id)===key&&records[key]?.kind==='role'&&validTextRole(records[key].role))lines.push(roleRule(section,id,records[key].role));continue}
  if(frameKey(section,id,device)!==key)continue
  if(records[key]?.kind==='text'){lines.push(textDesignRule(device,section,id,records[key]));continue}
  const f=normalizeFrame(records[key],device)
  const vals=[f.x+'%',f.y+'%',f.w+'%',f.h+'%',f.ratio,f.locked?1:0,f.cropX+'%',f.cropY+'%',f.zoom]
  lines.push('.dv2[data-device="'+device+'"] [data-frame-section="'+section+'"][data-frame-id="'+id+'"]{'+properties.map((p,i)=>'--df-'+p+':'+vals[i]+';').join('')+'}')
 }
 return lines.join('\n')+'\n'
}
// Parse only our numeric declaration format; never insert arbitrary remote CSS.
export function parseFrameStylesheet(css){
 if(typeof css!=='string'||css.length>256000)throw Error('File CSS không hợp lệ')
 const lines=css.trim().split('\n')
 if(lines.shift()!=='/* DORTIS IMAGE FRAMES v1 */')throw Error('Sai định dạng CSS')
 const out={}
 for(const line of lines){
  if(line===COMPACT_MODE_RULE){out[COMPACT_MODE_KEY]={kind:'layout',mode:'manual'};continue}
  const role=parseRoleRule(line);if(role){out[role.key]=role.value;continue}
  const text=parseTextDesignRule(line);if(text){out[text.key]=text.value;continue}
  const m=line.match(/^\.dv2\[data-device="(desktop|mobile)"\] \[data-frame-section="([a-zA-Z0-9:_-]{1,128})"\]\[data-frame-id="([a-zA-Z0-9:_-]{1,128})"\]\{(.*)\}$/)
  if(!m)throw Error('Quy tắc CSS không hợp lệ')
  const declarations=m[4].split(';').filter(Boolean)
  if(declarations.length!==properties.length)throw Error('Thiếu thuộc tính khung')
  const raw={}
  properties.forEach((p,i)=>{
   const prefix='--df-'+p+':',value=declarations[i]
   if(!value.startsWith(prefix))throw Error('Thuộc tính CSS không hợp lệ')
   const s=value.slice(prefix.length),percent=['x','y','w','h','cropX','cropY'].includes(p)
   if(!(['x','y'].includes(p)?/^-?\d+(?:\.\d+)?%$/:percent?/^\d+(?:\.\d+)?%$/:/^\d+(?:\.\d+)?$/).test(s))throw Error('Giá trị CSS không hợp lệ')
   raw[p]=p==='locked'?s==='1':parseFloat(s)
  })
  out[frameKey(m[2],m[3],m[1])]=normalizeFrame(raw,m[1])
 }
 return out
}
