// Section navigation on public desktop. Studio and touch scrolling remain native.
import {createPageTransition,TRANSITION_END} from './pageTransition.js'
export function nextPageStop(stops,position,direction,tolerance=8){
 const ordered=[...new Set(stops.filter(Number.isFinite))].sort((a,b)=>a-b)
 return direction>0?ordered.find(y=>y>position+tolerance):ordered.slice().reverse().find(y=>y<position-tolerance)
}
export function wheelDirection(event){
 if(event.ctrlKey||event.metaKey||event.shiftKey||Math.abs(event.deltaY)<=Math.abs(event.deltaX)||Math.abs(event.deltaY)<1)return 0
 return Math.sign(event.deltaY)
}
export function activePageIndex(tops,marker){
 let lo=0,hi=tops.length-1
 while(lo<=hi){const mid=(lo+hi)>>1;if(tops[mid]<=marker)lo=mid+1;else hi=mid-1}
 return Math.max(0,hi)
}
const pages=root=>Array.from(root.querySelectorAll(':scope > .dv2-page'))
const offset=root=>(root.querySelector('[data-dortis-header]')?.getBoundingClientRect().height||0)
const limit=()=>Math.max(0,(document.scrollingElement?.scrollHeight||0)-window.innerHeight)
export function jumpToPage(root,page){
 if(!root||!page)return
 const top=Math.max(0,Math.min(limit(),page.getBoundingClientRect().top+window.scrollY-offset(root)))
 window.scrollTo({top,behavior:'instant'})
}
export function sectionIndexAt(tops,position,end){
 return end>0&&position>=end-2?Math.max(0,tops.length-1):activePageIndex(tops,position+10)
}
export function attachPageWheel(root){
 let last=-Infinity,handled=false,direction=0
 const transition=createPageTransition(root,{
  scroll:(top,behavior)=>window.scrollTo({top,behavior}),
  position:()=>window.scrollY,now:()=>performance.now(),
  requestFrame:fn=>requestAnimationFrame(fn),cancelFrame:id=>cancelAnimationFrame(id),
  delay:(fn,ms)=>setTimeout(fn,ms),clearDelay:id=>clearTimeout(id),
  notify:()=>root.dispatchEvent(new Event(TRANSITION_END)),
  reducedMotion:()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true
 })
 function wheel(e){
  if(e.target?.closest?.('input,textarea,select,button,[contenteditable],[data-dortis-header],[data-editable]'))return
  const sign=wheelDirection(e);if(!sign)return
  const now=performance.now()
  if(now-last>180||sign!==direction)handled=false
  last=now;direction=sign
  if(!e.cancelable)return
  e.preventDefault()
  if(transition.busy){handled=true;return}
  if(handled)return
  handled=true
  const position=window.scrollY,header=offset(root),end=limit(),sections=pages(root)
  const tops=sections.map(node=>node.getBoundingClientRect().top+position-header)
  const stops=[0,...tops.map(y=>Math.max(0,Math.min(end,y))),end]
  const top=nextPageStop(stops,position,sign)
  if(top===undefined)return
  const from=sections[sectionIndexAt(tops,position,end)],to=sections[sectionIndexAt(tops,top,end)]
  transition.start({from,to,top,direction:sign})
 }
 function cancelForHeader(e){
  if(e.target?.closest?.('[data-dortis-header] a'))transition.cancel()
 }
 function cancelForKeyboard(e){
  if(['Escape','PageUp','PageDown','Home','End','ArrowUp','ArrowDown',' '].includes(e.key))transition.cancel()
 }
 root.addEventListener('wheel',wheel,{passive:false})
 root.addEventListener('click',cancelForHeader,true)
 window.addEventListener('keydown',cancelForKeyboard)
 return()=>{
  root.removeEventListener('wheel',wheel)
  root.removeEventListener('click',cancelForHeader,true)
  window.removeEventListener('keydown',cancelForKeyboard)
  transition.cancel()
 }
}
// The controller publishes only the active index; styling and horizontal
// scrolling belong entirely to the reusable header.
export function attachActivePage(root,onActive){
 const sections=pages(root)
 if(!sections.length)return ()=>{}
 let frame=0,active=-1
 function update(){
  frame=0
  if(root.hasAttribute('data-page-transition'))return
  const marker=offset(root)+10
  let lo=0,hi=sections.length-1
  while(lo<=hi){const mid=(lo+hi)>>1;if(sections[mid].getBoundingClientRect().top<=marker)lo=mid+1;else hi=mid-1}
  const end=limit()
  const index=end>0&&window.scrollY>=end-2?sections.length-1:Math.max(0,hi)
  if(index===active)return
  active=index;onActive?.(index)
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 function settled(){if(frame)cancelAnimationFrame(frame);update()}
 root.addEventListener(TRANSITION_END,settled)
 update()
 window.addEventListener('scroll',schedule,{passive:true})
 window.addEventListener('resize',schedule,{passive:true})
 const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(schedule)
 observer?.observe(root)
 const header=root.querySelector('[data-dortis-header]')
 if(header)observer?.observe(header)
 return()=>{root.removeEventListener(TRANSITION_END,settled);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);observer?.disconnect();if(frame)cancelAnimationFrame(frame)}
}
