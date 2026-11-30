// Derived presentation only: no copies of Desktop coordinates in storage.
import {textDesignStyle} from './textDesign.js'
import {subtitleNumber} from './textRoles.js'
export const COMPACT_MODE_KEY='layout/mobile'
export const COMPACT_MODE_RULE='.dv2[data-device="mobile"]{--dv2-layout-mode:manual;}'
export const compactLayoutMode=records=>records?.[COMPACT_MODE_KEY]?.mode==='manual'?'manual':'auto'
export const viewportVariant=(width,touch=false)=>width<=680?'mobile':width<=1024||(touch&&width<=1366)?'tablet':'desktop'
export function compactTextStyle(design,role,scriptNickname=false){
 const style=textDesignStyle(design)
 const title=role==='title',heading=title||subtitleNumber(role)>0,nickname=role==='eyebrow'
 const [min,max,fallback]=title?[26,78,48]:heading?[20,54,36]:nickname?[18,56,scriptNickname?56:26]:role==='body'?[15,25,22]:[14,30,22]
 const size=design?.size||fallback
 return {...style,fontSize:'clamp('+min+'px, '+(size/12.8).toFixed(4)+'cqw, '+max+'px)',lineHeight:Math.max(heading||nickname?1.08:1.35,design?.lineHeight|| (heading||nickname?1.2:1.5)),letterSpacing:design?.spacing?Math.max(-1,Math.min(3,design.spacing*.5))+'px':undefined,overflowWrap:'anywhere'}
}
// Preserve the Desktop reading order; primary heading/eyebrow lead the
// section, then other items follow their Desktop positions. Photos are
// packed in consecutive runs without crossing a text block.
export function compactOrder(entries){
 const sorted=entries.map((entry,index)=>({...entry,index})).sort((a,b)=>{
  const rank=e=>{
   const id=e.item?.id||e.id
   return (e.role==='title'||e.role==='eyebrow')&&(id==='title'||id==='eyebrow'||(e.y||0)<=30)?0:1
  }
  return rank(a)-rank(b)||Math.round((a.y||0)/5)-Math.round((b.y||0)/5)||(a.x||0)-(b.x||0)||a.index-b.index
 })
 // A title and nickname belong to the same identity, even if the
 // Desktop nickname sits below the photo or far from the title.
 const primary=sorted.find(e=>e.role==='title'&&(e.item?.id||e.id)==='title')||sorted.find(e=>e.role==='title')
 const nicknames=sorted.filter(e=>e.role==='eyebrow')
 if(primary&&nicknames.length){
  const identity=new Set([primary,...nicknames])
  primary.identityPart='name'
  for(const nickname of nicknames)nickname.identityPart='nickname'
  const rest=sorted.filter(e=>!identity.has(e))
  sorted.splice(0,sorted.length,primary,...nicknames,...rest)
 }
 for(let i=0;i<sorted.length;){
  if(sorted[i].role!=='image'){i++;continue}
  let end=i+1;while(end<sorted.length&&sorted[end].role==='image')end++
  for(let j=i;j<end;j++)sorted[j].singlePhoto=end-i===1
  i=end
 }
 return sorted
}
