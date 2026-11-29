import {useEffect} from 'react'
import {textMotionFrames} from '../templates/textLayerMotion.js'
// Observe fixed layout frames, animate only their inner visuals.
export default function usePortfolioMotion(root,paused,replayKey){
 useEffect(()=>{
  const host=root.current
  if(!host||paused||typeof IntersectionObserver==='undefined'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const running=new Map(),observed=new Set(),inside=new WeakSet()
  const stop=frame=>{running.get(frame)?.cancel();running.delete(frame)}
  const observer=new IntersectionObserver(entries=>{
   for(const {target:frame,isIntersecting,intersectionRatio} of entries){
    const target=frame.querySelector(':scope > [data-dv2-visual]')
    if(!target)continue
    if(!isIntersecting){inside.delete(frame);stop(frame);continue}
    if(inside.has(frame)||intersectionRatio<.08)continue
    inside.add(frame)
    const m=target.dataset
    if(m.effect==='none'||!target.animate)continue
    const photo=frame.dataset.kind==='image'
    // Photos never use perspective, filters or large transforms.
    const frames=photo?[{opacity:.12,transform:'translate3d(0,12px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}]:textMotionFrames(m.effect||'rise',m.direction,Number(m.distance)||0)
    const a=target.animate(frames,{duration:photo?420:Number(m.duration)||620,delay:photo?Math.min(120,Number(m.delay)||0):Number(m.delay)||0,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'})
    running.set(frame,a)
    a.onfinish=()=>{if(running.get(frame)===a)running.delete(frame)}
   }
  },{threshold:[0,.08]})
  function sync(){
   const nodes=new Set(host.querySelectorAll('.dv2-layer'))
   for(const node of observed)if(!nodes.has(node)){observer.unobserve(node);observed.delete(node);stop(node)}
   for(const node of nodes)if(!observed.has(node)){observed.add(node);observer.observe(node)}
  }
  sync()
  const mutations=new MutationObserver(records=>{
   if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.('.dv2-layer')||n.querySelector?.('.dv2-layer')))))sync()
  })
  mutations.observe(host,{childList:true,subtree:true})
  return()=>{mutations.disconnect();observer.disconnect();running.forEach(a=>a.cancel())}
 },[root,paused,replayKey])
}
