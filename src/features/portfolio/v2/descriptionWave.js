// One bounded scheduler for all text on the active page, including custom
// descriptions. Sweep contiguous runs so the wave travels across adjacent
// text instead of jumping between individual letters in different layers.
export const WAVE_STAGGER=80
export const WAVE_DURATION=1050
// Allow the complete slow landing; never cut a live hop at the old limit.
export const WAVE_BATCH=19
export const WAVE_RUN=24
export function waveLoopDelay(count){
 // Do not restart a unit that is still landing, even on very short labels.
 return Math.max(WAVE_STAGGER,WAVE_DURATION-(count-1)*WAVE_STAGGER+WAVE_STAGGER)
}
export function gentleWaveKeyframes(peak=1){
 const scale=Number.isFinite(Number(peak))?Math.min(1.028,Math.max(.98,Number(peak))):1
 return [
  {translate:'0 0',scale:'1',offset:0,easing:'cubic-bezier(.2,.65,.35,1)'},
  {translate:'0 max(-.065em, -2px)',scale:String(scale),offset:.1,easing:'cubic-bezier(.4,0,.3,1)'},
  {translate:'0 0',scale:'1',offset:1}
 ]
}
export function interleaveTextUnits(groups){
 const result=[]
 const count=Math.max(0,...groups.map(g=>g.length))
 for(let i=0;i<count;i+=WAVE_RUN)for(const group of groups)result.push(...group.slice(i,i+WAVE_RUN))
 return result
}
export function collectTextWave(page){
 const layers=Array.from(page.querySelectorAll(':scope > .dv2-layer[data-text-id][data-reveal-order]'))
  .sort((a,b)=>Number(a.getAttribute('data-reveal-order'))-Number(b.getAttribute('data-reveal-order')))
 return {layers,units:interleaveTextUnits(layers.map(node=>Array.from(node.querySelectorAll('[data-dv2-text-wave]'))))}
}
export function createDescriptionWave({delay,clearDelay,animate,paused}){
 let timer=null,animations=[],units=[],cursor=0
 function cancelAll(){
  for(const animation of animations)animation?.cancel()
  animations=[]
 }
 function stop(){
  if(timer!==null)clearDelay(timer)
  timer=null;cancelAll();units=[];cursor=0
 }
 function schedule(ms){timer=delay(tick,ms)}
 function tick(){
  timer=null
  if(!units.length)return
  if(paused()){cancelAll();schedule(500);return}
  animations=animations.filter(a=>a.playState!=='finished'&&a.playState!=='idle')
  while(animations.length>=WAVE_BATCH)animations.shift()?.cancel()
  const animation=animate(units[cursor],0)
  if(animation)animations.push(animation)
  cursor++
  if(cursor>=units.length){cursor=0;schedule(waveLoopDelay(units.length))}
  else schedule(WAVE_STAGGER)
 }
 function start(next,wait=1800){
  stop();units=Array.from(next)
  if(units.length)schedule(wait)
 }
 return {start,stop}
}
export function attachDescriptionWave(root,doc){
 const media=doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)')
 const reduced=()=>media?.matches===true
 const wave=createDescriptionWave({
  delay:(fn,ms)=>setTimeout(fn,ms),clearDelay:id=>clearTimeout(id),
  paused:()=>doc.hidden||reduced(),
  animate:node=>{
   if(!node.animate||!node.isConnected||node.closest?.('a:focus'))return null
   return node.animate(gentleWaveKeyframes(node.dataset.dv2WavePeak),{duration:WAVE_DURATION,easing:'linear',fill:'none'})
  }
 })
 let page=null
 function activate(index,enabled){
  const next=enabled?root.querySelectorAll(':scope > .dv2-page')[index]||null:null
  if(next===page)return
  page=next;wave.stop()
  if(!page||reduced()||doc.hidden)return
  const {layers,units}=collectTextWave(page)
  const wait=Math.max(0,...layers.map(node=>parseFloat(node.style.getPropertyValue('--dv2-reveal-delay'))||0))+1250
  wave.start(units,wait)
 }
 function onVisibility(){
  if(doc.hidden||reduced()){wave.stop();return}
  const current=page;page=null
  if(current)activate(Array.from(root.querySelectorAll(':scope > .dv2-page')).indexOf(current),true)
 }
 doc.addEventListener('visibilitychange',onVisibility)
 media?.addEventListener?.('change',onVisibility)
 return {activate,dispose(){wave.stop();doc.removeEventListener('visibilitychange',onVisibility);media?.removeEventListener?.('change',onVisibility)}}
}
