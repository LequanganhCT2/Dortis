// Mobile positions retain the original 9:19 coordinate basis even when the
// artboard grows. CSS grid computes the real height from the content.
export const MOBILE_ASPECT=9/19
export const MOBILE_Y_MAX=2000
export const mobileLength=value=>Number((Number(value||0)/MOBILE_ASPECT).toFixed(6))+'cqw'
export const coordinateHeight=(device,width,height)=>device==='mobile'?width/MOBILE_ASPECT:height
export function mobileLayerStyle(p,kind){
 return {left:'auto',top:'auto',marginLeft:Number(p.x||0)+'%',marginTop:mobileLength(p.y),width:Number(p.w||0)+'%',height:kind==='image'||kind==='shape'?mobileLength(p.h):undefined}
}
// Non-authored photos use a two-column gallery without shrinking the frames
// as more photos are added. A single photo gets a wider frame.
export function mobileGalleryFrame(index,count,start=35){
 const cols=count===1?1:2,w=cols===1?76:41.5,h=w*MOBILE_ASPECT/.75,gap=4
 return {x:cols===1?12:7+(index%2)*(w+3),y:start+Math.floor(index/cols)*(h+gap),w,h}
}
export function mobileGalleryEnd(count,start=35){
 if(!count)return start
 const last=mobileGalleryFrame(count-1,count,start)
 return last.y+last.h
}
