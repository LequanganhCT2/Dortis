// Fixed-time scene cut. During departure, the latest target wins without
// restarting the clock. Exactly one scroll write commits the destination.
export const DIRECT_EXIT_MS=110
export const DIRECT_ENTER_MS=230
export const DIRECT_TOTAL_MS=DIRECT_EXIT_MS+DIRECT_ENTER_MS
export function createDirectPageTransition({pages,scroll,position,delay,clearDelay,reducedMotion,onPhase,onActive,onReveal}){
 let active=-1,target=null,timer=null,phase=null
 function setPhase(next){phase=next;onPhase?.(next)}
 function cancelTimer(){if(timer!==null)clearDelay(timer);timer=null}
 function publish(index,direct=false){
  if(index===active&&!direct)return
  if(active>=0)pages()[active]?.removeAttribute('data-direct-arrival')
  active=index
  if(direct)pages()[index]?.setAttribute('data-direct-arrival','')
  onReveal(index,null);onActive(index)
 }
 function settle(){cancelTimer();setPhase(null)}
 function commit(){
  timer=null
  const request=target;target=null
  if(!request){settle();return}
  scroll(request.top)
  publish(request.index,true)
  setPhase('arrive')
  timer=delay(()=>{timer=null;setPhase(null)},DIRECT_ENTER_MS)
 }
 function navigate(index,top){
  if(index<0||!Number.isFinite(top)||!pages()[index])return false
  if(target?.index===index&&Math.abs(target.top-top)<=2)return false
  if(reducedMotion()){
   cancelTimer();target=null;setPhase(null);scroll(top);publish(index,true);return true
  }
  if(index===active&&Math.abs(position()-top)<=2){
   if(!target)return false
   cancelTimer();target=null;setPhase('arrive')
   timer=delay(()=>{timer=null;setPhase(null)},DIRECT_ENTER_MS)
   return true
  }
  target={index,top}
  if(phase==='depart')return true
  cancelTimer();setPhase('depart')
  timer=delay(commit,DIRECT_EXIT_MS)
  return true
 }
 function activate(index){
  if(index<0||target!==null||index===active)return
  // Native touch scrolling remains free, including long compact sections.
  if(phase!==null)settle()
  publish(index)
 }
 function interrupt(){
  if(phase===null&&target===null)return
  target=null;settle()
 }
 function clear(){
  interrupt()
  if(active>=0)pages()[active]?.removeAttribute('data-direct-arrival')
  active=-1
 }
 return {navigate,activate,interrupt,clear,get destination(){return target?.index??null},get active(){return active}}
}
