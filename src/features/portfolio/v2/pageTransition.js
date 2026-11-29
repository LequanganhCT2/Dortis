// One transition per wheel gesture. The native browser scroll performs
// movement; no layout reads or per-layer JS animation on each frame.
export const EXIT_MS=260
export const SCROLL_TIMEOUT_MS=1800
export const TRANSITION_END='dv2-page-transition-end'
export function createPageTransition(root,{scroll,position,now,requestFrame,cancelFrame,delay,clearDelay,notify,reducedMotion}){
 let running=null
 function finish(stopScroll=false){
  const state=running
  if(!state)return
  running=null
  if(state.timer!=null)clearDelay(state.timer)
  if(state.frame!=null)cancelFrame(state.frame)
  if(stopScroll&&state.scrolling)scroll(position(),'instant')
  state.from?.removeAttribute('data-page-exit')
  state.to?.removeAttribute('data-page-pending')
  root.removeAttribute('data-page-transition')
  notify()
 }
 function start({from,to,top,direction}){
  if(running)return false
  if(Math.abs(position()-top)<=2)return false
  if(reducedMotion()){scroll(top,'instant');notify();return true}
  const changing=Boolean(from&&to&&from!==to)
  const state={from:changing?from:null,to:changing?to:null,top,timer:null,frame:null,scrolling:false}
  running=state
  root.setAttribute('data-page-transition','')
  if(changing){
   from.setAttribute('data-page-exit',direction>0?'down':'up')
   to.setAttribute('data-page-pending','')
  }
  function move(){
   if(running!==state)return
   state.timer=null;state.scrolling=true
   const started=now()
   scroll(top,'smooth')
   function check(){
    if(running!==state)return
    if(Math.abs(position()-top)<=2){finish();return}
    if(now()-started>=SCROLL_TIMEOUT_MS){scroll(top,'instant');finish();return}
    state.frame=requestFrame(check)
   }
   state.frame=requestFrame(check)
  }
  if(changing)state.timer=delay(move,EXIT_MS)
  else move()
  return true
 }
 return {start,cancel:()=>finish(true),get busy(){return Boolean(running)}}
}
