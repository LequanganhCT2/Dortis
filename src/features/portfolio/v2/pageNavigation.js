// Section navigation on public desktop. Studio and touch scrolling remain native.
import {createPageTransition} from './pageTransition.js'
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
// A passive wheel/touch listener only interrupts an optional header jump.
// All scrolling distance and momentum remain under native browser control.
export function attachFreeNavigation(root,{onActive,onReveal,enabled=true}){
 const transition=createPageTransition({
  pages:()=>pages(root),scroll:(top,behavior)=>window.scrollTo({top,behavior}),
  position:()=>window.scrollY,delay:(fn,ms)=>setTimeout(fn,ms),clearDelay:id=>clearTimeout(id),
  reducedMotion:()=>!enabled||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true,
  onActive,onReveal
 })
 const detach=attachActivePage(root,index=>transition.activate(index))
 const interrupt=()=>transition.interrupt()
 const keyboard=e=>{
  if(['Escape','PageUp','PageDown','Home','End','ArrowUp','ArrowDown',' '].includes(e.key))interrupt()
 }
 root.addEventListener('wheel',interrupt,{passive:true})
 root.addEventListener('touchstart',interrupt,{passive:true})
 window.addEventListener('keydown',keyboard)
 return {
  navigate(page){
   const index=pages(root).indexOf(page)
   if(index<0)return
   const top=Math.max(0,Math.min(limit(),page.getBoundingClientRect().top+window.scrollY-offset(root)))
   transition.navigate(index,top)
  },
  dispose(){
   detach();root.removeEventListener('wheel',interrupt);root.removeEventListener('touchstart',interrupt)
   window.removeEventListener('keydown',keyboard);transition.clear()
  }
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
  const headerHeight=offset(root)
  const marker=headerHeight+Math.max(10,(window.innerHeight-headerHeight)*.22)
  let lo=0,hi=sections.length-1
  while(lo<=hi){const mid=(lo+hi)>>1;if(sections[mid].getBoundingClientRect().top<=marker)lo=mid+1;else hi=mid-1}
  const end=limit()
  const index=end>0&&window.scrollY>=end-2?sections.length-1:Math.max(0,hi)
  if(index===active)return
  active=index;onActive?.(index)
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 update()
 window.addEventListener('scroll',schedule,{passive:true})
 window.addEventListener('resize',schedule,{passive:true})
 const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(schedule)
 observer?.observe(root)
 const header=root.querySelector('[data-dortis-header]')
 if(header)observer?.observe(header)
 return()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);observer?.disconnect();if(frame)cancelAnimationFrame(frame)}
}
