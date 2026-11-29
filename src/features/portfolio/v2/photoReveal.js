// Photo visibility is prepared before paint, then revealed ahead of the viewport.
export function createPhotoReveal(){
 const states=new Map()
 const visual=frame=>frame.querySelector(':scope > [data-dv2-visual]')
 function show(state){
  state.target.removeAttribute('data-dv2-photo-pending')
 }
 function add(frame){
  if(states.has(frame))return
  const target=visual(frame)
  if(!target||target.dataset.effect==='none'||typeof target.animate!=='function')return
  const state={target,entered:false,animation:null}
  states.set(frame,state)
  // This runs in layout effect (or mutation microtask), not after first paint.
  target.setAttribute('data-dv2-photo-pending','')
 }
 function enter(frame){
  const state=states.get(frame)
  if(!state||state.entered)return
  state.entered=true
  try{
   state.animation=state.target.animate([{opacity:0,transform:'translate3d(0,8px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],{duration:300,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'})
   state.animation.onfinish=()=>{state.animation=null}
  }catch{}
  show(state)
 }
 function leave(frame){
  const state=states.get(frame)
  if(!state||!state.entered||state.target.dataset.reverse==='false')return
  // Reset only outside the expanded viewport, never at its visible edge.
  state.animation?.cancel();state.animation=null
  state.entered=false
  state.target.setAttribute('data-dv2-photo-pending','')
 }
 function remove(frame){
  const state=states.get(frame)
  if(!state)return
  state.animation?.cancel();show(state);states.delete(frame)
 }
 return {add,enter,leave,remove,clear:()=>{for(const frame of states.keys())remove(frame)}}
}
