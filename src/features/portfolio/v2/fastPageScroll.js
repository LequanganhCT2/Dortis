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
// Quintic easing with a bounded incoming velocity. Retargeting keeps
// momentum instead of restarting at zero, including a gentle reversal.
export function pageScrollSample(t,initialSlope=0){
 const p=Math.max(0,Math.min(1,t)),q=1-p
 return {progress:pageScrollEase(p)+initialSlope*p*q*q*q,
  slope:30*p*p*q*q+initialSlope*q*q*(1-4*p)}
}
export function createFastPageScroll({position,write,viewport,now,requestFrame,cancelFrame,onFinish}){
 let frame=null,generation=0,velocity=0
 function cancel(){
  generation++
  if(frame!==null)cancelFrame(frame)
  frame=null;velocity=0
 }
 function start(top){
  if(!Number.isFinite(top))return
  const incoming=frame!==null?velocity:0
  cancel()
  const from=position(),distance=top-from,token=generation
  if(Math.abs(distance)<=2){write(top);onFinish?.();return}
  const duration=pageScrollDuration(distance,viewport()),started=now()
  const initialSlope=Math.max(-.6,Math.min(1.8,incoming*duration/distance))
  function tick(time){
   if(token!==generation)return
   const progress=Math.min(1,Math.max(0,(time-started)/duration))
   const sample=pageScrollSample(progress,initialSlope)
   velocity=distance/duration*sample.slope
   write(progress===1?top:from+distance*sample.progress)
   if(token!==generation)return
   if(progress===1){frame=null;velocity=0;onFinish?.();return}
   frame=requestFrame(tick)
  }
  frame=requestFrame(tick)
 }
 return {start,cancel}
}
