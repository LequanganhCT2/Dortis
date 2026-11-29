import {subtitleNumber} from './textRoles.js'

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
 let current=null
 function clear(){
  if(!current)return
  current.removeAttribute('data-reveal-active')
  for(const node of current.querySelectorAll('[data-reveal-order]')){
   node.removeAttribute('data-reveal-order')
   node.style.removeProperty('--dv2-reveal-delay')
  }
  current=null
 }
 function activate(index,enabled=true){
  const next=enabled?root.querySelectorAll(':scope > .dv2-page')[index]:null
  if(next===current)return
  clear()
  if(!next)return
  const layers=orderRevealLayers(Array.from(next.querySelectorAll(':scope > .dv2-layer[data-reveal-role]:not([data-editable])')))
  layers.forEach((node,i)=>{
   node.setAttribute('data-reveal-order',String(i))
   node.style.setProperty('--dv2-reveal-delay',Math.round(i<5?i*220:1100+(i-5)*140)+'ms')
  })
  current=next
  current.setAttribute('data-reveal-active','')
 }
 return {activate,clear}
}
