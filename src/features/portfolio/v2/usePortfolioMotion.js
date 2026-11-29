import {useEffect} from 'react'
import {textMotionFrames} from '../templates/textLayerMotion.js'
// One observer and one animation per visible layer, never a scroll loop.
export default function usePortfolioMotion(root,paused,replayKey){
 useEffect(()=>{
  const host=root.current
  if(!host||paused||typeof IntersectionObserver==='undefined'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const running=new Map(),observed=new Set(),seen=new WeakSet()
  const observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
    running.get(target)?.cancel();running.delete(target)
    const m=target.dataset
    if(m.effect==='none'||!target.animate)continue
    if(!isIntersecting&&!seen.has(target))continue
    if(!isIntersecting&&m.reverse==='false')continue
    if(isIntersecting)seen.add(target)
    const frames=textMotionFrames(m.effect||'rise',m.direction,Number(m.distance)||0)
    const a=target.animate(isIntersecting?frames:[...frames].reverse(),{duration:Number(m.duration)||620,delay:isIntersecting?Number(m.delay)||0:0,easing:'cubic-bezier(.22,1,.36,1)',fill:isIntersecting?'backwards':'none'})
    running.set(target,a)
    a.onfinish=()=>{if(running.get(target)===a)running.delete(target)}
   }
  },{threshold:0})
  function sync(){
   const nodes=new Set(host.querySelectorAll('[data-dv2-visual]'))
   for(const node of observed)if(!nodes.has(node)){observer.unobserve(node);observed.delete(node);running.get(node)?.cancel();running.delete(node)}
   for(const node of nodes)if(!observed.has(node)){observed.add(node);observer.observe(node)}
  }
  sync()
  const mutations=new MutationObserver(sync)
  mutations.observe(host,{childList:true,subtree:true})
  return()=>{mutations.disconnect();observer.disconnect();running.forEach(a=>a.cancel())}
 },[root,paused,replayKey])
}
