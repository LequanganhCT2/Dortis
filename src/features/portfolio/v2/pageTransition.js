// Latest destination wins. CSS exit/entry never blocks navigation.
export const EXIT_MS=260
export const HEADER_TIMEOUT_MS=1800
export function createPageTransition({pages,scroll,position,delay,clearDelay,reducedMotion,onActive,onReveal}){
 let active=-1,exiting=null,exitTimer=null,target=null,targetTimer=null
 function clearExit(){
  if(exitTimer!=null)clearDelay(exitTimer)
  exitTimer=null
  exiting?.removeAttribute('data-page-exit')
  exiting=null
 }
 function exit(index,direction){
  clearExit()
  if(index<0||reducedMotion())return
  exiting=pages()[index]||null
  if(!exiting)return
  exiting.setAttribute('data-page-exit',direction<0?'up':'down')
  exitTimer=delay(clearExit,EXIT_MS)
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
   // The leading edge can cross the viewport long before smooth scroll ends.
   // Reveal only after the latest requested position is reached.
   if(Math.abs(position()-target.top)<=3){
    const arrived=target.index
    clearTarget();clearExit();onReveal(arrived)
    if(arrived!==previous)onActive(arrived)
    active=arrived
   }else if(index!==previous)onActive(index)
   return
  }
  if(index===previous)return
  exit(previous,index-previous)
  onReveal(index);onActive(index)
 }
 function navigate(index,top){
  if(index<0||!Number.isFinite(top))return false
  const previousTarget=target?.index
  if(previousTarget===index&&Math.abs(target.top-top)<=2)return false
  clearTarget();clearExit()
  if(index===active&&Math.abs(position()-top)<=2){
   if(previousTarget!=null)scroll(top,'instant')
   onReveal(index);return previousTarget!=null
  }
  const motionReduced=reducedMotion()
  target={index,top}
  if(index!==active){
   exit(active,index-active)
   onReveal(-1)
  }
  // Latest request replaces the timer and smooth scroll immediately.
  targetTimer=delay(()=>{clearTarget();clearExit();if(active>=0)onReveal(active)},HEADER_TIMEOUT_MS)
  scroll(top,motionReduced?'instant':'smooth')
  return true
 }
 function interrupt(){
  if(target===null)return
  clearTarget();clearExit()
  scroll(position(),'instant')
  if(active>=0)onReveal(active)
 }
 function clear(){
  clearTarget();clearExit();active=-1
 }
 return {activate,navigate,interrupt,clear,get destination(){return target?.index??null},get active(){return active}}
}
