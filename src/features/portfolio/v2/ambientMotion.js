// Limit continuous movement to selected focal layers and one description.
// The description scheduler visits all units in bounded batches.
export function ambientLayers(layers){
 const chosen=new Map()
 for(const node of layers){
  const sourceRole=node.dataset.revealRole
  const role=sourceRole==='body'||sourceRole==='note'?'description':sourceRole
  if((role==='title'||role==='eyebrow'||role==='image'||role==='description')&&!chosen.has(role))chosen.set(role,node)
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
