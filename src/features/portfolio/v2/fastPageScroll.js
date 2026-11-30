// Smooth, interruptible desktop page scroll. One position write per frame;
// no layer animation or layout measurement inside the motion loop.
export function pageScrollDuration(distance,viewport){
 const pages=Math.abs(distance)/Math.max(1,viewport)
 return Math.round(Math.min(820,Math.max(440,440+pages*140)))
}
export function pageScrollEase(t){
 const progress=Math.max(0,Math.min(1,t))
 return progress*progress*progress*(progress*(progress*6-15)+10)
}
export function createFastPageScroll({position,write,viewport,now,requestFrame,cancelFrame,onFinish}){
 let frame=null,generation=0
 function cancel(){
  generation++
  if(frame!==null)cancelFrame(frame)
  frame=null
 }
 function start(top){
  if(!Number.isFinite(top))return
  cancel()
  const from=position(),distance=top-from,token=generation
  if(Math.abs(distance)<=2){write(top);onFinish?.();return}
  const duration=pageScrollDuration(distance,viewport()),started=now()
  function tick(time){
   if(token!==generation)return
   const progress=Math.min(1,Math.max(0,(time-started)/duration))
   write(progress===1?top:from+distance*pageScrollEase(progress))
   if(token!==generation)return
   if(progress===1){frame=null;onFinish?.();return}
   frame=requestFrame(tick)
  }
  frame=requestFrame(tick)
 }
 return {start,cancel}
}
