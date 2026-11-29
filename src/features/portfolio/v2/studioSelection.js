import {isLayerDeleted} from './layerDeletion.js'
import {studioElements,isStudioText} from '../templates/studioModel.js'
export function sectionLabel(section,index=0){return String(section?.label||section?.title||section?.eyebrow||'').trim()||'Khu vực '+(index+1)}
export function resolveStudioSelection(publication,custom,base){
 const sections=publication?.view?.sections||[]
 if(custom){
  const section=sections.find(s=>s.id===custom.sectionId),item=section&&studioElements(publication,section.id).find(i=>i.id===custom.id)
  if(item&&!isLayerDeleted(publication,section.id,item.id))return {section,item,id:item.id,custom:true,kind:item.kind==='image'?'image':isStudioText(item.kind)?'text':'shape',label:item.kind==='image'?item.alt||'Ảnh Studio':item.text||'Chữ Studio'}
 }
 if(base){
  const section=sections.find(s=>s.id===base.sectionId),id=base.layerId
  if(section&&typeof id==='string'&&!isLayerDeleted(publication,section.id,id)){
   if(/^image:\d+$/.test(id)){const asset=section.images?.[Number(id.slice(6))];return {section,item:{id,asset},id,custom:false,kind:'image',label:asset?.alt||'Ảnh '+(Number(id.slice(6))+1)}}
   if(['eyebrow','title','body'].includes(id)||id.startsWith('note:'))return {section,item:{id},id,custom:false,kind:'text',label:({eyebrow:'Nhãn phụ',title:'Tiêu đề',body:'Nội dung'})[id]||'Chữ trang trí'}
  }
 }
 return null
}
