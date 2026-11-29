import {studioElements} from '../templates/studioModel.js'
import {frameKey,textDesignForItem} from './imageFrameModel.js'
import {TEXT_FONTS} from './textDesign.js'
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
