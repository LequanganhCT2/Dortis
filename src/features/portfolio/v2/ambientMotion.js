// Limit continuous movement to three focal layers per active section.
// Descriptions stay still so the visitor can read them comfortably.
export function ambientLayers(layers){
 const chosen=new Map()
 for(const node of layers){
  const role=node.dataset.revealRole
  if((role==='title'||role==='eyebrow'||role==='image')&&!chosen.has(role))chosen.set(role,node)
 }
 return chosen
}
export function attachAmbientVisibility(root,doc){
 function update(){
  if(doc.hidden)root.setAttribute('data-ambient-paused','')
  else root.removeAttribute('data-ambient-paused')
 }
 update()
 doc.addEventListener('visibilitychange',update)
 return()=>{doc.removeEventListener('visibilitychange',update);root.removeAttribute('data-ambient-paused')}
}
