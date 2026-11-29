// Short, interruptible desktop page scroll. One position write per frame;
// no layer animation or layout measurement inside the motion loop.
export function pageScrollDuration(distance,viewport){
 const pages=Math.abs(distance)/Math.max(1,viewport)
 return Math.round(Math.min(340,Math.max(180,180+pages*60)))
}
export function pageScrollEase(t){
 const progress=Math.max(0,Math.min(1,t))
 return 1-Math.pow(1-progress,3)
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
