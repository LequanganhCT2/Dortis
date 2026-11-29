import {cropRectangle,renderSize,imageRenderJobs} from './imageRenderModel.js'
import {pageAspect} from './imageFrameModel.js'
const BUCKET='dortis-artist-web-drafts'
async function decode(blob){
 if(typeof createImageBitmap==='function'){
  try{const image=await createImageBitmap(blob,{imageOrientation:'from-image'});return {image,width:image.width,height:image.height,close:()=>image.close()}}catch{}
 }
 const url=URL.createObjectURL(blob)
 try{
  const image=new Image();image.src=url
  await image.decode()
  return {image,width:image.naturalWidth,height:image.naturalHeight,close:()=>URL.revokeObjectURL(url)}
 }catch(e){URL.revokeObjectURL(url);throw e}
}
export async function exportImageFrame(decoded,job){
 const f=job.frame,ratio=f.w*pageAspect(job.device)/f.h
 const crop=cropRectangle(decoded.width,decoded.height,ratio,f.zoom,f.cropX,f.cropY)
 const {width,height}=renderSize(crop,f,job.device)
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height
 try{
  const ctx=canvas.getContext('2d');if(!ctx)throw Error('Không thể xuất ảnh')
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
  ctx.drawImage(decoded.image,crop.x,crop.y,crop.w,crop.h,0,0,width,height)
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b&&b.type==='image/webp'?resolve(b):reject(Error('Trình duyệt không hỗ trợ xuất WebP')),'image/webp',.86))
  return {blob,width,height}
 }finally{canvas.width=1;canvas.height=1}
}
// Only invoked by Admin save/publish. Never render a canvas for public photos.
export async function preparePortfolioImages({supabase,snapshot,records,profileId,templateId,valid,onProgress=()=>{}}){
 const jobs=imageRenderJobs(snapshot,records),old=snapshot.renderedImages||{},next={},groups=new Map()
 for(const job of jobs){
  const entry=old[job.key]
  if(entry?.signature===job.signature&&typeof entry.path==='string'&&entry.path){next[job.key]=entry;continue}
  if(!groups.has(job.path))groups.set(job.path,[])
  groups.get(job.path).push(job)
 }
 const storage=supabase.storage.from(BUCKET)
 const total=[...groups.values()].reduce((n,g)=>n+g.length,0)
 let done=0
 for(const [source,group] of groups){
  if(!valid())throw Error('Phiên chỉnh sửa đã kết thúc')
  const {data,error}=await storage.download(source)
  if(error||!data)throw Error('Không đọc được ảnh để tối ưu: '+(error?.message||'thiếu dữ liệu'))
  const decoded=await decode(data)
  try{
   for(const job of group){
    if(!valid())throw Error('Phiên chỉnh sửa đã kết thúc')
    onProgress(++done,total)
    const {blob,width,height}=await exportImageFrame(decoded,job)
    const path=profileId+'/'+templateId+'/'+job.section+'/render-'+crypto.randomUUID()+'.webp'
    const {error}=await storage.upload(path,blob,{contentType:'image/webp',cacheControl:'31536000',upsert:false})
    if(error)throw error
    next[job.key]={path,signature:job.signature,width,height,bytes:blob.size}
   }
  }finally{decoded.close()}
 }
 return next
}
