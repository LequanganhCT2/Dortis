// Latest destination wins. CSS exit/entry never blocks navigation.
export const EXIT_MS=440
export const HEADER_TIMEOUT_MS=1800
export function createPageTransition({pages,scroll,position,delay,clearDelay,reducedMotion,skipNativeExit=false,arrivalLead=()=>3,onActive,onReveal,onExitEnd}){
 let active=-1,revealed=-1,exiting=null,exitTimer=null,target=null,targetTimer=null
 function clearExit(){
  if(exitTimer!=null)clearDelay(exitTimer)
  exitTimer=null
  if(exiting){onExitEnd?.(exiting);exiting.removeAttribute('data-page-exit')}
  exiting=null
 }
 function exit(index,direction,programmatic=false){
  clearExit()
  if(index<0||reducedMotion()||(!programmatic&&skipNativeExit))return
  exiting=pages()[index]||null
  if(!exiting)return
  exiting.setAttribute('data-page-exit',direction<0?'up':'down')
  exitTimer=delay(clearExit,EXIT_MS)
 }
 function publish(index){
  revealed=index
  onReveal(index,exiting)
 }
 function clearTarget(){
  if(targetTimer!=null)clearDelay(targetTimer)
  targetTimer=null;target=null
 }
 function activate(index){
  if(index<0)return
  const previous=active
  active=index
  if(target!==null){
   // Handoff only to the latest destination, during the slow landing.
   // Keep the target until the scroll finishes so intermediate sections
   // cannot steal the reveal or restart the incoming animation.
   const remaining=Math.abs(position()-target.top),arrived=target.index
   if(!reducedMotion()&&remaining<=Math.max(3,arrivalLead())&&revealed!==arrived){
    clearExit();publish(arrived)
   }
   if(remaining<=3){
    clearTarget();clearExit()
    if(revealed!==arrived)publish(arrived)
    if(arrived!==previous)onActive(arrived)
    active=arrived
   }else if(index!==previous)onActive(index)
   return
  }
  if(index===previous)return
  exit(revealed,index-previous)
  publish(index);onActive(index)
 }
 function navigate(index,top){
  if(index<0||!Number.isFinite(top))return false
  const previousTarget=target?.index
  if(previousTarget===index&&Math.abs(target.top-top)<=2)return false
  clearTarget();clearExit()
  if(index===active&&Math.abs(position()-top)<=2){
   if(previousTarget!=null)scroll(top,'instant')
   publish(index);return previousTarget!=null
  }
  const motionReduced=reducedMotion()
  target={index,top}
  if(index!==revealed){
   exit(revealed,index-active,true)
   publish(-1)
  }
  // Latest request replaces the timer and smooth scroll immediately.
  targetTimer=delay(()=>{clearTarget();clearExit();if(active>=0)publish(active)},HEADER_TIMEOUT_MS)
  scroll(top,motionReduced?'instant':'smooth')
  return true
 }
 function interrupt(){
  if(target===null)return
  clearTarget();clearExit()
  scroll(position(),'instant')
  if(active>=0)publish(active)
 }
 function clear(){
  clearTarget();clearExit();active=-1;revealed=-1
 }
 return {activate,navigate,interrupt,clear,get destination(){return target?.index??null},get active(){return active}}
}
