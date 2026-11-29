import {useLayoutEffect} from 'react'
import {textMotionFrames} from '../templates/textLayerMotion.js'
import {createPhotoReveal} from './photoReveal.js'
// Keep observers on fixed layout frames, never on the moving visual.
export default function usePortfolioMotion(root,paused,replayKey){
 useLayoutEffect(()=>{
  const host=root.current
  if(!host||paused||typeof IntersectionObserver==='undefined'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const running=new Map(),observed=new Set(),inside=new WeakSet()
  const photos=createPhotoReveal()
  const stop=frame=>{running.get(frame)?.cancel();running.delete(frame)}
  const photoObserver=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
    if(isIntersecting)photos.enter(target)
    else photos.leave(target)
   }
  },{rootMargin:'180px 0px',threshold:0})
  const observer=new IntersectionObserver(entries=>{
   for(const {target:frame,isIntersecting,intersectionRatio} of entries){
    const target=frame.querySelector(':scope > [data-dv2-visual]')
    if(!target)continue
    if(!isIntersecting){inside.delete(frame);stop(frame);continue}
    if(inside.has(frame)||intersectionRatio<.08)continue
    inside.add(frame)
    const m=target.dataset
    if(m.effect==='none'||!target.animate)continue
    const frames=textMotionFrames(m.effect||'rise',m.direction,Number(m.distance)||0)
    const a=target.animate(frames,{duration:Number(m.duration)||620,delay:Number(m.delay)||0,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'})
    running.set(frame,a)
    a.onfinish=()=>{if(running.get(frame)===a)running.delete(frame)}
   }
  },{threshold:[0,.08]})
  function sync(){
   const nodes=new Set(host.querySelectorAll('.dv2-layer'))
   for(const node of observed)if(!nodes.has(node)){
    observer.unobserve(node);photoObserver.unobserve(node);photos.remove(node);observed.delete(node);stop(node)
   }
   for(const node of nodes)if(!observed.has(node)){
    observed.add(node)
    if(node.dataset.kind==='image'){photos.add(node);photoObserver.observe(node)}
    else observer.observe(node)
   }
  }
  sync()
  const mutations=typeof MutationObserver==='undefined'?null:new MutationObserver(records=>{
   if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.('.dv2-layer')||n.querySelector?.('.dv2-layer')))))sync()
  })
  mutations?.observe(host,{childList:true,subtree:true})
  return()=>{mutations?.disconnect();observer.disconnect();photoObserver.disconnect();photos.clear();running.forEach(a=>a.cancel())}
 },[root,paused,replayKey])
}
