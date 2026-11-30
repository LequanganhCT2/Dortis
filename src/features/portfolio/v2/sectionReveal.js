import {subtitleNumber} from './textRoles.js'
import {ambientLayers} from './ambientMotion.js'

// Semantic order, independent of canvas coordinates or stacking order.
export function revealRank(role){
 if(role==='title')return [0,0]
 if(role==='eyebrow')return [1,0]
 if(subtitleNumber(role))return [2,subtitleNumber(role)]
 if(role==='image')return [4,0]
 return [3,0]
}
export function orderRevealLayers(layers){
 return layers.map((node,index)=>({node,index,rank:revealRank(node.dataset.revealRole)}))
  .sort((a,b)=>a.rank[0]-b.rank[0]||a.rank[1]-b.rank[1]||a.index-b.index)
  .map(entry=>entry.node)
}
// No layout mutation, no per-layer observer or timer. Only the current
// section gets animation attributes. Leaving a section cancels its sequence.
export function createSectionReveal(root){
 let current=null,held=null
 function reset(page){
  if(!page)return
  page.removeAttribute('data-reveal-active')
  page.removeAttribute('data-direct-arrival')
  for(const node of page.querySelectorAll('[data-reveal-order]')){
   node.removeAttribute('data-reveal-order')
   node.removeAttribute('data-ambient-role')
   node.style.removeProperty('--dv2-reveal-delay')
  }
 }
 function finishExit(page){
  if(held!==page)return
  held=null;reset(page)
 }
 function clear(){
  reset(current);reset(held);current=null;held=null
 }
 function activate(index,enabled=true,outgoing=null){
  const next=enabled?(root.querySelectorAll(':scope > .dv2-page')[index]||null):null
  if(next===current)return
  if(current&&current===outgoing&&enabled){
   // Keep the already revealed state of the departing page. CSS pauses its
   // entrance while the outer exit runs; delayed photos cannot flash in.
   if(held&&held!==current)reset(held)
   held=current
  }else reset(current)
  current=null
  if(!next)return
  if(held===next){reset(held);held=null}
  const layers=orderRevealLayers(Array.from(next.querySelectorAll(':scope > .dv2-layer[data-reveal-role]:not([data-editable])')))
  layers.forEach((node,i)=>{
   node.setAttribute('data-reveal-order',String(i))
   node.style.setProperty('--dv2-reveal-delay',Math.min(420,i*95)+'ms')
  })
  for(const [role,node] of ambientLayers(layers))node.setAttribute('data-ambient-role',role)
  current=next
  current.setAttribute('data-reveal-active','')
 }
 return {activate,clear,finishExit}
}
