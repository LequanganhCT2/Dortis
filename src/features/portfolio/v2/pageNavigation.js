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
const offset=root=>(root.querySelector('.dv2-nav')?.getBoundingClientRect().height||0)
const limit=()=>Math.max(0,(document.scrollingElement?.scrollHeight||0)-window.innerHeight)
export function jumpToPage(root,page){
 if(!root||!page)return
 const top=Math.max(0,Math.min(limit(),page.getBoundingClientRect().top+window.scrollY-offset(root)))
 window.scrollTo({top,behavior:'instant'})
}
export function attachPageWheel(root){
 let last=-Infinity,handled=false,direction=0
 function wheel(e){
  if(e.target?.closest?.('input,textarea,select,button,[contenteditable],.dv2-nav,[data-editable]'))return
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
export function attachActivePage(root){
 const sections=pages(root),nav=root.querySelector('.dv2-nav')
 if(!sections.length||!nav)return ()=>{}
 const links=Array.from(nav.querySelectorAll('a'))
 let frame=0,active=-1
 function update(){
  frame=0
  const marker=offset(root)+10
  // A binary search uses the actual section edges, including elastic mobile height.
  let lo=0,hi=sections.length-1
  while(lo<=hi){const mid=(lo+hi)>>1;if(sections[mid].getBoundingClientRect().top<=marker)lo=mid+1;else hi=mid-1}
  const index=Math.max(0,hi)
  if(index===active)return
  active=index
  links.forEach((link,i)=>i===index?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'))
  const link=links[index]
  if(link){
   const a=link.getBoundingClientRect(),b=nav.getBoundingClientRect()
   if(a.left<b.left+8||a.right>b.right-8)nav.scrollTo({left:nav.scrollLeft+(a.left+a.right-b.left-b.right)/2,behavior:'instant'})
  }
  root.style.setProperty('--dv2-nav-progress',((index+1)/sections.length*100)+'%')
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 update()
 window.addEventListener('scroll',schedule,{passive:true})
 window.addEventListener('resize',schedule,{passive:true})
 const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(schedule)
 observer?.observe(root)
 return()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);observer?.disconnect();if(frame)cancelAnimationFrame(frame)}
}
