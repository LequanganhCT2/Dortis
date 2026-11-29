// Static typography and geometry. Only numeric values and enumerated fonts enter CSS.
export const TEXT_FONTS=[['default','Mặc định'],['serif','Cormorant Garamond'],['sans','Be Vietnam Pro'],['poster','Barlow Condensed'],['georgia','Georgia'],['arial','Arial'],['dancing','Dancing Script'],['greatvibes','Great Vibes'],['allura','Allura']]
const clamp=(v,min,max,fallback)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):fallback
const rounded=v=>Math.round(v*10000)/10000
export function normalizeTextDesign(raw={}){
 return {kind:'text',x:rounded(clamp(raw.x,-100,200,7)),y:rounded(clamp(raw.y,-100,2000,15)),w:rounded(clamp(raw.w,4,180,45)),size:rounded(clamp(raw.size,0,240,0)),font:TEXT_FONTS.some(([id])=>id===raw.font)?raw.font:'default',weight:[0,400,500,600,700,800,900].includes(Number(raw.weight))?Number(raw.weight):0,align:['left','center','right'].includes(raw.align)?raw.align:'left',lineHeight:rounded(clamp(raw.lineHeight,0,3,0)),spacing:rounded(clamp(raw.spacing,-8,20,0)),color:/^#[0-9a-f]{6}$/i.test(raw.color||'')?raw.color.toLowerCase():'default'}
}
const keys=['x','y','w','size','font','weight','align','lineHeight','spacing','color']
export function textDesignRule(device,section,id,raw){
 const f=normalizeTextDesign(raw)
 const values=[f.x+'%',f.y+'%',f.w+'%',f.size,f.font,f.weight,f.align,f.lineHeight,f.spacing,f.color]
 return '.dv2[data-device="'+device+'"] [data-text-section="'+section+'"][data-text-id="'+id+'"]{'+keys.map((k,i)=>'--dt-'+k+':'+values[i]+';').join('')+'}'
}
export function parseTextDesignRule(line){
 const m=line.match(/^\.dv2\[data-device="(desktop|mobile)"\] \[data-text-section="([a-zA-Z0-9:_-]{1,128})"\]\[data-text-id="([a-zA-Z0-9:_-]{1,128})"\]\{(.*)\}$/)
 if(!m)return null
 const raw={},declarations=m[4].split(';').filter(Boolean)
 if(declarations.length!==keys.length)throw Error('CSS chữ không hợp lệ')
 keys.forEach((k,i)=>{
  const prefix='--dt-'+k+':',s=declarations[i]
  if(!s.startsWith(prefix))throw Error('CSS chữ không hợp lệ')
  const value=s.slice(prefix.length)
  if(['font','align','color'].includes(k)){
   if(k==='font'&&!TEXT_FONTS.some(([id])=>id===value)||k==='align'&&!['left','center','right'].includes(value)||k==='color'&&value!=='default'&&!/^#[a-f0-9]{6}$/.test(value))throw Error('Giá trị CSS chữ không hợp lệ')
   raw[k]=value
  }else{
   if(!(/^-?\d+(?:\.\d+)?%?$/.test(value)))throw Error('Giá trị CSS chữ không hợp lệ')
   raw[k]=parseFloat(value)
  }
 })
 return {key:m[1]+'/'+m[2]+'/'+m[3],value:normalizeTextDesign(raw)}
}
export const textFontCss={serif:"'Cormorant Garamond',Georgia,serif",sans:"'Be Vietnam Pro',Arial,sans-serif",poster:"'Barlow Condensed',Arial,sans-serif",georgia:'Georgia,serif',arial:'Arial,sans-serif',dancing:"'Dancing Script',cursive",greatvibes:"'Great Vibes',cursive",allura:"'Allura',cursive"}
export function textDesignStyle(raw){
 if(!raw)return {}
 const f=normalizeTextDesign(raw)
 return {fontSize:f.size?f.size+'px':undefined,fontFamily:textFontCss[f.font],fontWeight:f.weight||undefined,textAlign:f.align,lineHeight:f.lineHeight||undefined,letterSpacing:f.spacing?f.spacing+'px':undefined,color:f.color==='default'?undefined:f.color}
}
