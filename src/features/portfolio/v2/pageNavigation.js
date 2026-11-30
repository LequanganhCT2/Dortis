// Interruptible page stepping on desktop; Studio and mobile remain native.
import {createPageTransition} from './pageTransition.js'
import {createFastPageScroll} from './fastPageScroll.js'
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
// A mouse notch is one page. Small trackpad deltas accumulate; large deltas
// may request several pages. There is no animation-dependent cooldown.
export function createWheelStepper(){
 let carry=0,last=-Infinity,direction=0
 return (event,time)=>{
  const sign=wheelDirection(event)
  if(!sign)return 0
  if(time-last>180||sign!==direction)carry=0
  last=time;direction=sign
  if(event.deltaMode===1||event.deltaMode===2){carry=0;return sign*Math.min(3,event.deltaMode===2?Math.max(1,Math.round(Math.abs(event.deltaY))):Math.max(1,Math.round(Math.abs(event.deltaY)/3)))}
  const magnitude=Math.abs(event.deltaY)
  if(magnitude>=80){carry=0;return sign*Math.min(4,Math.max(1,Math.round(magnitude/120)))}
  carry+=magnitude
  if(carry<80)return 0
  const steps=Math.floor(carry/80);carry%=80
  return sign*steps
 }
}
export function wheelDestination(current,target,steps,count){
 const base=target??Math.max(0,current)
 return Math.max(0,Math.min(count-1,base+steps))
}
export function attachFreeNavigation(root,{onActive,onReveal,onExitEnd,enabled=true,pageWheel=false,isolatedPages=false}){
 const motion=createFastPageScroll({
  position:()=>window.scrollY,write:top=>window.scrollTo({top,behavior:'instant'}),
  viewport:()=>window.innerHeight,now:()=>performance.now(),
  requestFrame:fn=>requestAnimationFrame(fn),cancelFrame:id=>cancelAnimationFrame(id),
  onFinish:()=>{const index=transition.destination;if(index!==null)transition.activate(index)}
 })
 const transition=createPageTransition({
  pages:()=>pages(root),scroll:(top,behavior)=>{
   if(behavior==='smooth'&&pageWheel){motion.start(top);return}
   motion.cancel();window.scrollTo({top,behavior})
  },
  position:()=>window.scrollY,delay:(fn,ms)=>setTimeout(fn,ms),clearDelay:id=>clearTimeout(id),
  reducedMotion:()=>isolatedPages||!enabled||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true,
  onActive,onReveal,onExitEnd
 })
 const detach=attachActivePage(root,index=>transition.activate(index),{everyScroll:true,strict:pageWheel||isolatedPages})
 const interrupt=()=>transition.interrupt()
 const step=createWheelStepper()
 function navigate(page){
  const index=pages(root).indexOf(page)
  if(index<0)return
  const top=Math.max(0,Math.min(limit(),page.getBoundingClientRect().top+window.scrollY-offset(root)))
  if(isolatedPages){
   // Compact pages switch atomically on header navigation. Native scrolling
   // within long sections remains unrestricted.
   transition.interrupt();window.scrollTo({top,behavior:'instant'});transition.activate(index);return
  }
  transition.navigate(index,top)
 }
 function wheel(e){
  if(!pageWheel){interrupt();return}
  if(!wheelDirection(e)||!e.cancelable||e.target?.closest?.('input,textarea,select,[contenteditable],[data-editable]'))return
  const sections=pages(root)
  if(!sections.length)return
  const steps=step(e,performance.now())
  // Block sub-threshold pixel movement but never block a new page request.
  if(!steps){e.preventDefault();return}
  const target=transition.destination,current=transition.active
  const index=wheelDestination(current,target,steps,sections.length)
  if(target===null&&index===current)return // allow access to the footer at the edge
  e.preventDefault()
  navigate(sections[index])
 }
 const keyboard=e=>{
  if(['Escape','PageUp','PageDown','Home','End','ArrowUp','ArrowDown',' '].includes(e.key))interrupt()
 }
 root.addEventListener('wheel',wheel,{passive:!pageWheel})
 root.addEventListener('touchstart',interrupt,{passive:true})
 window.addEventListener('keydown',keyboard)
 return {
  navigate,
  dispose(){
   detach();root.removeEventListener('wheel',wheel);root.removeEventListener('touchstart',interrupt)
   window.removeEventListener('keydown',keyboard);motion.cancel();transition.clear()
  }
 }
}
// The controller publishes only the active index; styling and horizontal
// scrolling belong entirely to the reusable header.
export function attachActivePage(root,onActive,{everyScroll=false,strict=false}={}){
 const sections=pages(root)
 if(!sections.length)return ()=>{}
 let frame=0,active=-1
 function update(){
  frame=0
  const headerHeight=offset(root)
  const marker=headerHeight+(strict?10:Math.max(10,(window.innerHeight-headerHeight)*.22))
  let lo=0,hi=sections.length-1
  while(lo<=hi){const mid=(lo+hi)>>1;if(sections[mid].getBoundingClientRect().top<=marker)lo=mid+1;else hi=mid-1}
  const end=limit()
  const index=end>0&&window.scrollY>=end-2?sections.length-1:Math.max(0,hi)
  if(index===active&&!everyScroll)return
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
