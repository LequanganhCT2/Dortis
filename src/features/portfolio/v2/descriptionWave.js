// A single scheduler per active page. Only one small batch can animate
// at once; every text unit is visited before repeating the wave.
export const WAVE_BATCH=6
export const WAVE_DURATION=440
export const WAVE_STAGGER=38
export const WAVE_STEP=WAVE_DURATION+(WAVE_BATCH-1)*WAVE_STAGGER+24
export function waveBatches(units,size=WAVE_BATCH){
 const result=[]
 for(let i=0;i<units.length;i+=size)result.push(units.slice(i,i+size))
 return result
}
export function createDescriptionWave({delay,clearDelay,animate,paused}){
 let timer=null,animations=[],units=[],cursor=0,initial=0
 function cancelBatch(){
  for(const animation of animations)animation?.cancel()
  animations=[]
 }
 function stop(){
  if(timer!==null)clearDelay(timer)
  timer=null;cancelBatch();units=[];cursor=0;initial=0
 }
 function schedule(ms){timer=delay(tick,ms)}
 function tick(){
  timer=null;cancelBatch()
  if(!units.length)return
  if(paused()){schedule(500);return}
  const batch=units.slice(cursor,cursor+WAVE_BATCH)
  animations=batch.map((node,i)=>animate(node,i*WAVE_STAGGER)).filter(Boolean)
  cursor+=batch.length
  if(cursor>=units.length){cursor=0;schedule(WAVE_STEP+1500)}
  else schedule(WAVE_STEP)
 }
 function start(next,wait=1800){
  stop();units=Array.from(next);initial=wait
  if(units.length)schedule(initial)
 }
 return {start,stop}
}
export function attachDescriptionWave(root,doc){
 const reduced=()=>doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true
 const wave=createDescriptionWave({
  delay:(fn,ms)=>setTimeout(fn,ms),clearDelay:id=>clearTimeout(id),
  paused:()=>doc.hidden||reduced(),
  animate:(node,delay)=>{
   if(!node.animate)return null
   return node.animate([{translate:'0 0',offset:0},{translate:'0 -.13em',offset:.42},{translate:'0 0',offset:1}],{duration:WAVE_DURATION,delay,easing:'ease-in-out',fill:'none'})
  }
 })
 let page=null
 function activate(index,enabled){
  const next=enabled?root.querySelectorAll(':scope > .dv2-page')[index]||null:null
  if(next===page)return
  page=next;wave.stop()
  if(!page||reduced())return
  const layers=Array.from(page.querySelectorAll(':scope > .dv2-layer:is([data-reveal-role=body],[data-reveal-role=note])'))
  const units=layers.flatMap(node=>Array.from(node.querySelectorAll('[data-dv2-text-wave]')))
  const wait=Math.max(0,...layers.map(node=>parseFloat(node.style.getPropertyValue('--dv2-reveal-delay'))||0))+1250
  wave.start(units,wait)
 }
 function onVisibility(){
  if(doc.hidden){wave.stop();return}
  const current=page;page=null
  if(current)activate(Array.from(root.querySelectorAll(':scope > .dv2-page')).indexOf(current),true)
 }
 doc.addEventListener('visibilitychange',onVisibility)
 return {activate,dispose(){wave.stop();doc.removeEventListener('visibilitychange',onVisibility)}}
}
