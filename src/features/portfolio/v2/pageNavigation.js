// Discrete wheel navigation on public desktop. The editor and touch scrolling
// remain native. Active navigation is independent of the input method.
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
export function attachPageWheel(root){
 let last=-Infinity,handled=false,direction=0
 function wheel(e){
  if(e.target?.closest?.('input,textarea,select,button,[contenteditable],[data-dortis-header],[data-editable]'))return
  const sign=wheelDirection(e);if(!sign)return
  const now=performance.now()
  if(now-last>180||sign!==direction)handled=false
  last=now;direction=sign
  if(!e.cancelable)return
  e.preventDefault()
  if(handled)return
  handled=true
  const position=window.scrollY,header=offset(root),end=limit()
  const stops=[0,...pages(root).map(node=>Math.max(0,Math.min(end,node.getBoundingClientRect().top+position-header))),end]
  const next=nextPageStop(stops,position,sign)
  if(next!==undefined)window.scrollTo({top:next,behavior:'instant'})
 }
 root.addEventListener('wheel',wheel,{passive:false})
 return()=>root.removeEventListener('wheel',wheel)
}
// The controller publishes only the active index; styling and horizontal
// scrolling belong entirely to the reusable header.
export function attachActivePage(root,onActive){
 const sections=pages(root)
 if(!sections.length)return ()=>{}
 let frame=0,active=-1
 function update(){
  frame=0
  const marker=offset(root)+10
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
