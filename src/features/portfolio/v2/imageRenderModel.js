import {frameForItem,frameKey,pageAspect} from './imageFrameModel.js'
import {studioElements} from '../templates/studioModel.js'
export const RENDER_VERSION=1
export function renderSignature(path,frame,device){
 if(!path||!frame||!frame.w||!frame.h)return null
 return JSON.stringify([RENDER_VERSION,path,device,frame.w,frame.h,frame.cropX,frame.cropY,frame.zoom])
}
export function cropRectangle(width,height,ratio,zoom=1,cropX=50,cropY=50){
 if(![width,height,ratio,zoom,cropX,cropY].every(Number.isFinite)||width<=0||height<=0||ratio<=0||zoom<1)throw Error('Kích thước crop không hợp lệ')
 const w=Math.min(width,height*ratio)/zoom,h=w/ratio
 return {x:(width-w)*Math.max(0,Math.min(100,cropX))/100,y:(height-h)*Math.max(0,Math.min(100,cropY))/100,w,h}
}
export function renderSize(crop,frame,device){
 const nominal=device==='mobile'?480:1920
 const wanted=nominal*frame.w/100*2
 const scale=Math.min(1,wanted/crop.w,(device==='mobile'?1000:1600)/crop.w,2200/Math.max(crop.w,crop.h))
 return {width:Math.max(1,Math.round(crop.w*scale)),height:Math.max(1,Math.round(crop.h*scale))}
}
export function imageRenderJobs(snapshot,records={}){
 const jobs=[]
 for(const section of snapshot?.view?.sections||[]){
  const items=[...(section.images||[]).map((asset,i)=>({id:'image:'+i,asset})),...studioElements(snapshot,section.id).filter(i=>i.kind==='image')]
  for(const item of items){
   const path=item.kind==='image'?item.path:item.asset?.path
   if(!path||snapshot.deletedLayers?.[section.id]?.[item.id])continue
   for(const device of ['desktop','mobile']){
    const frame=frameForItem(snapshot,section,item,device,records),key=frameKey(section.id,item.id,device)
    if(!key)continue
    jobs.push({key,path,frame,device,section:section.id,signature:renderSignature(path,frame,device)})
   }
  }
 }
 return jobs
}
export function matchingRender(map,section,id,device,path,frame){
 const entry=map?.[frameKey(section,id,device)]
 return entry?.signature===renderSignature(path,frame,device)&&typeof entry?.path==='string'&&entry.path?entry:null
}
