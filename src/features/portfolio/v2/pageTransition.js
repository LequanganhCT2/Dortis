// Native scrolling is never blocked. This controller only owns decorative
// exit state and the latest optional header destination.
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
  if(index===active){
   if(target===index){clearTarget();onReveal(index)}
   return
  }
  const previous=active
  active=index
  if(target===null){
   exit(previous,index-previous)
   onReveal(index)
  }else if(index===target){
   clearTarget();clearExit();onReveal(index)
  }
  onActive(index)
 }
 function navigate(index,top){
  if(index<0||!Number.isFinite(top))return false
  clearTarget();clearExit()
  if(reducedMotion()){
   scroll(top,'instant');return true
  }
  if(index===active&&Math.abs(position()-top)<=2)return false
  if(index!==active){
   target=index
   exit(active,index-active)
   onReveal(-1)
   // Recover if smooth scrolling was interrupted by an external change.
   targetTimer=delay(()=>{clearTarget();clearExit();if(active>=0)onReveal(active)},HEADER_TIMEOUT_MS)
  }
  scroll(top,'smooth')
  return true
 }
 function interrupt(){
  if(target===null)return
  clearTarget();clearExit()
  // Stop just the optional programmatic header scroll; native wheel input
  // continues normally because the event is passive and never cancelled.
  scroll(position(),'instant')
  if(active>=0)onReveal(active)
 }
 function clear(){
  clearTarget();clearExit();active=-1
 }
 return {activate,navigate,interrupt,clear}
}
