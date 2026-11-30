// One transient viewport overlay; never reparent or change the saved image.
export const PHOTO_FOCUS_TIMING=Object.freeze({open:320,close:280,shadeIn:240,shadeOut:240,hover:70,leave:65,travelGrace:220})
export function photoFocusRect(rect,width,height){
 const factor=Math.min(width*.88/rect.width,height*.86/rect.height,1280/rect.width)
 const w=rect.width*factor,h=rect.height*factor
 return {left:(width-w)/2,top:(height-h)/2,width:w,height:h}
}
export function pointInside(rect,x,y,pad=0){
 return x>=rect.left-pad&&x<=rect.left+rect.width+pad&&y>=rect.top-pad&&y<=rect.top+rect.height+pad
}
export function photoFlight(from,to){
 return 'translate3d('+(from.left-to.left)+'px,'+(from.top-to.top)+'px,0) scale('+from.width/to.width+','+from.height/to.height+')'
}
export function attachPhotoFocus(root,doc){
 const win=doc.defaultView
 if(!win)return ()=>{}
 let current=null,pending=null,leaveTimer=null,blocked=null,hoverTimer=null
 const clearHover=()=>{clearTimeout(hoverTimer);hoverTimer=null;pending=null}
 const clearLeave=()=>{clearTimeout(leaveTimer);leaveTimer=null}
 const eligible=node=>node?.matches?.('[data-photo-preview]:not([data-editable])')&&node.parentElement?.matches('.dv2-page[data-reveal-active]:not([data-page-exit])')
 const source=e=>e.target?.closest?.('[data-photo-preview]')
 const duration=ms=>win.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:ms
 function remove(state){
  state.flight?.cancel();state.fade?.cancel()
  state.overlay.remove();state.visual.removeAttribute('data-photo-focused-source')
  root.removeAttribute('data-photo-focus');current=null
  if(state.keyboard&&state.layer.isConnected)state.layer.focus({preventScroll:true})
 }
 function close(immediate=false){
  clearHover();clearLeave()
  const s=current
  if(!s)return
  if(s.closing){if(immediate)remove(s);return}
  s.closing=true;blocked=s.layer
  if(immediate||!s.layer.isConnected||!duration(PHOTO_FOCUS_TIMING.close)){remove(s);return}
  const from=s.frame.getBoundingClientRect(),to=s.visual.getBoundingClientRect()
  const opacity=win.getComputedStyle(s.shade).opacity
  const transform=photoFlight(from,s.target)
  s.flight?.cancel();s.fade?.cancel()
  if(!to.width||!to.height){remove(s);return}
  s.flight=s.frame.animate([{transform},{transform:photoFlight(to,s.target)}],{duration:PHOTO_FOCUS_TIMING.close,easing:'cubic-bezier(.22,.8,.26,1)',fill:'forwards'})
  s.fade=s.shade.animate([{opacity},{opacity:0}],{duration:PHOTO_FOCUS_TIMING.shadeOut,easing:'ease-out',fill:'forwards'})
  s.flight.onfinish=()=>{if(current===s)remove(s)}
 }
 function open(layer,mode,keyboard=false){
  clearHover()
  if(current||!eligible(layer)||root.hasAttribute('data-scroll-moving'))return
  const visual=layer.querySelector(':scope > [data-dv2-visual]'),image=visual?.querySelector(':scope > img')
  if(!image?.complete||!image.naturalWidth)return
  const original=visual.getBoundingClientRect()
  if(!original.width||!original.height)return
  const target=photoFocusRect(original,win.innerWidth,win.innerHeight)
  const overlay=doc.createElement('div'),shade=doc.createElement('div'),frame=doc.createElement('div'),clone=image.cloneNode(false)
  overlay.className='dv2-photo-focus';shade.className='dv2-photo-focus-shade';frame.className='dv2-photo-focus-frame'
  overlay.setAttribute('aria-label','Xem ảnh lớn');overlay.setAttribute('role','dialog');overlay.tabIndex=-1
  const computed=win.getComputedStyle(image)
  clone.removeAttribute('style');clone.removeAttribute('loading');clone.removeAttribute('fetchpriority');clone.src=image.currentSrc||image.src
  Object.assign(clone.style,{objectFit:computed.objectFit,objectPosition:computed.objectPosition,transform:computed.transform,transformOrigin:computed.transformOrigin,scale:computed.scale})
  Object.assign(frame.style,{left:target.left+'px',top:target.top+'px',width:target.width+'px',height:target.height+'px',borderRadius:win.getComputedStyle(visual).borderRadius})
  frame.append(clone);overlay.append(shade,frame);doc.body.append(overlay)
  const s={layer,visual,original,target,overlay,shade,frame,mode,keyboard,entered:false,closing:false}
  current=s;root.setAttribute('data-photo-focus','');visual.setAttribute('data-photo-focused-source','')
  // The clone uses the already decoded displayed asset and crop.
  s.flight=frame.animate([{transform:photoFlight(original,target)},{transform:'none'}],{duration:duration(PHOTO_FOCUS_TIMING.open),easing:'cubic-bezier(.22,1,.36,1)',fill:'both'})
  s.fade=shade.animate([{opacity:0},{opacity:1}],{duration:duration(PHOTO_FOCUS_TIMING.shadeIn),easing:'ease-out',fill:'both'})
  overlay.addEventListener('click',e=>{if(!frame.contains(e.target)||mode==='hover')close()})
  overlay.addEventListener('wheel',e=>{e.preventDefault();close()},{passive:false})
  if(keyboard)overlay.focus({preventScroll:true})
 }
 function over(e){
  const layer=source(e)
  if(e.pointerType!=='mouse'||current||!eligible(layer)||layer===blocked||root.hasAttribute('data-scroll-moving'))return
  if(layer===pending)return
  clearHover();pending=layer
  hoverTimer=setTimeout(()=>open(layer,'hover'),PHOTO_FOCUS_TIMING.hover)
 }
 function out(e){
  if(pending&&!pending.contains(e.relatedTarget))clearHover()
 }
 function move(e){
  const s=current
  if(!s){if(blocked&&!pointInside(blocked.getBoundingClientRect(),e.clientX,e.clientY))blocked=null;return}
  if(s.mode!=='hover'||s.closing||e.pointerType!=='mouse')return
  const {clientX:x,clientY:y}=e
  if(pointInside(s.target,x,y,6)){s.entered=true;clearLeave();return}
  // Keep the original hit area alive until the pointer reaches the enlarged
  // image. A small travel grace bridges the gap without hover flicker.
  if(!s.entered&&pointInside(s.original,x,y,6)){clearLeave();return}
  if(leaveTimer===null)leaveTimer=setTimeout(()=>close(),s.entered?PHOTO_FOCUS_TIMING.leave:PHOTO_FOCUS_TIMING.travelGrace)
 }
 function click(e){
  const layer=source(e)
  if(!eligible(layer)||current)return
  open(layer,'click',e.detail===0)
 }
 function key(e){
  if(e.key==='Escape'&&current){e.preventDefault();close();return}
  if((e.key==='Enter'||e.key===' ')&&eligible(source(e))){e.preventDefault();open(source(e),'click',true)}
 }
 const reset=()=>{clearHover();close(true)}
 const scroll=()=>{clearHover();if(current)close(true)}
 const leaveWindow=e=>{if(!e.relatedTarget&&current?.mode==='hover')close()}
 root.addEventListener('pointerover',over);root.addEventListener('pointerout',out);root.addEventListener('click',click)
 doc.addEventListener('pointermove',move,{passive:true});doc.addEventListener('pointerout',leaveWindow);doc.addEventListener('keydown',key)
 win.addEventListener('resize',reset);win.addEventListener('scroll',scroll,{passive:true});win.addEventListener('blur',reset)
 return()=>{reset();root.removeEventListener('pointerover',over);root.removeEventListener('pointerout',out);root.removeEventListener('click',click);doc.removeEventListener('pointermove',move);doc.removeEventListener('pointerout',leaveWindow);doc.removeEventListener('keydown',key);win.removeEventListener('resize',reset);win.removeEventListener('scroll',scroll);win.removeEventListener('blur',reset)}
}
