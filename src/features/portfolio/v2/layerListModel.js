import {isLayerDeleted} from './layerDeletion.js'
import {layerRole,roleLabel,subtitleNumber} from './textRoles.js'
import {getScene} from '../templates/sectionDesign.js'
import {studioElements,resolveStudioLayout,isStudioText} from '../templates/studioModel.js'
const clean=s=>String(s||'').replace(/\s+/g,' ').trim()
const photoName=(asset,fallback)=>clean(asset?.alt)||fallback
const typeLabel={eyebrow:'Nhãn phụ',title:'Tiêu đề',body:'Nội dung'}
export function layerRows(publication,section,device,records={}){
 if(!section)return []
 const scene=getScene(publication,section,device)
 const base=(id,kind,name,empty=false)=>{
  const raw=scene?.layers?.[id]||publication?.positions?.[section.id]?.[device]?.[id]||{}
  const type=scene?.layers?.[id]||publication?.typography?.[section.id]?.[device]?.[id]||{}
  const role=layerRole({id},section.id,records)
  return {id,kind,name,role,roleLabel:roleLabel(role),custom:false,empty,hidden:raw.hidden===true||type.hidden===true,z:raw.z??(kind==='image'?3:10)}
 }
 const rows=['eyebrow','title','body'].map(id=>base(id,'text',clean(section[id])||typeLabel[id],!clean(section[id])))
 for(let i=0;i<Math.max(section.slots||0,section.images?.length||0);i++){
  const image=section.images?.[i]
  rows.push(base('image:'+i,'image',photoName(image,'Ảnh '+(i+1)),!image?.path))
 }
 for(const note of scene?.notes||[])rows.push(base('note:'+note.id,'text',clean(note.text)||'Chữ trang trí',!clean(note.text)))
 for(const item of studioElements(publication,section.id)){
  const l=resolveStudioLayout(item[device],item.kind,device)
  const kind=item.kind==='image'?'image':isStudioText(item.kind)?'text':'shape'
  const role=layerRole(item,section.id,records)
  rows.push({id:item.id,custom:true,kind,role,roleLabel:roleLabel(role),name:kind==='image'?photoName(item,'Ảnh Studio'):clean(item.text)||(kind==='shape'?'Hình khối':'Chữ Studio'),empty:kind==='image'?!item.path:kind==='text'?!clean(item.text):false,hidden:l.hidden===true,z:l.z})
 }
 // CSS ties paint later DOM siblings above earlier siblings.
 const live=rows.filter(row=>!isLayerDeleted(publication,section.id,row.id))
 const counters={}
 // Number visible content before empty slots, independent of stacking and device.
 for(const row of [...live.filter(r=>!r.empty),...live.filter(r=>r.empty)]){
  const role=row.role||row.kind
  row.number=subtitleNumber(role)||((counters[role]||0)+1)
  if(!subtitleNumber(role))counters[role]=row.number
  row.displayLabel=subtitleNumber(role)?roleLabel(role):roleLabel(role)+' '+row.number
 }
 return live.map((row,index)=>({...row,index})).sort((a,b)=>b.z-a.z||b.index-a.index)
}
const fold=s=>clean(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase()
export function filterLayers(rows,kind='all',query='',role='all'){
 const q=fold(query)
 return rows.filter(r=>(kind==='all'||r.kind===kind)&&(role==='all'||r.role===role)&&(!q||fold(r.name+' '+(r.displayLabel||r.roleLabel||'')+' '+(r.kind==='image'?'ảnh':r.kind==='text'?'chữ':'hình khối')).includes(q)))
}
export function reorderLayerIds(rows,source,target,after=false){
 const ids=rows.filter(r=>!r.empty).map(r=>r.id)
 if(source===target||!ids.includes(source)||!ids.includes(target)||ids.length>99)return null
 const next=ids.filter(id=>id!==source)
 next.splice(next.indexOf(target)+(after?1:0),0,source)
 return next.every((id,i)=>id===ids[i])?null:next
}
