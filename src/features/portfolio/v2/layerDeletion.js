import {studioElements,replaceStudioElements} from '../templates/studioModel.js'
import {patchPublishedText} from '../templates/publicTextContent.js'
import {removeSceneNote} from '../templates/sectionDesign.js'
import {removeBaseImage} from './studioBulkActions.js'
export const isLayerDeleted=(doc,section,id)=>doc?.deletedLayers?.[section]?.[id]===true
function mark(doc,section,id){
 return {...doc,deletedLayers:{...doc.deletedLayers,[section]:{...doc.deletedLayers?.[section],[id]:true}}}
}
// A base slot keeps its stable ID, but is no longer rendered or listed.
export function deletePortfolioLayer(pair,sectionId,id,device='desktop'){
 const section=pair.snapshot?.view?.sections?.find(s=>s.id===sectionId)
 if(!section||typeof id!=='string'||isLayerDeleted(pair.snapshot,sectionId,id))return pair
 if(studioElements(pair.snapshot,sectionId).some(item=>item.id===id)){
  const remove=doc=>replaceStudioElements(doc,sectionId,studioElements(doc,sectionId).filter(item=>item.id!==id))
  return {content:remove(pair.content),snapshot:remove(pair.snapshot)}
 }
 let next=pair
 if(/^image:\d+$/.test(id)){
  const index=Number(id.slice(6))
  if(index>=Math.max(section.slots||0,section.images?.length||0))return pair
  next=removeBaseImage(pair,sectionId,index)
 }else if(['title','eyebrow','body'].includes(id)){
  const clear=doc=>patchPublishedText(doc,section,device,id,'')
  next={content:clear(pair.content),snapshot:clear(pair.snapshot)}
 }else if(/^note:[a-f0-9-]{8,45}$/i.test(id)){
  const remove=doc=>removeSceneNote(doc,section,id.slice(5))
  next={content:remove(pair.content),snapshot:remove(pair.snapshot)}
 }else return pair
 return {content:mark(next.content,sectionId,id),snapshot:mark(next.snapshot,sectionId,id)}
}
