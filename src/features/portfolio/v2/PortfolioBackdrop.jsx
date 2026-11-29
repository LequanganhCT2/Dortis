import React,{memo,useLayoutEffect,useRef,useState} from 'react'
import SilkFlowBackdrop from '../templates/SilkFlowBackdrop.jsx'
import SilkStageBackdrop from '../templates/SilkStageBackdrop.jsx'
import {rasterizeSilk} from './silkBitmap.js'
import './silk-motion.css'
const FLOW=new Set(['ice-blue','seafoam-white','silver-white','navy-white'])
function PortfolioBackdrop({palette,layout,direction,onReady,motionPaused=false,device='desktop',svgMotion=false}){
 const root=useRef(null),canvas=useRef(null),ready=useRef(onReady)
 ready.current=onReady
 const [size,setSize]=useState(null),[bitmap,setBitmap]=useState(false)
 const isFlow=FLOW.has(palette),Backdrop=isFlow?SilkFlowBackdrop:SilkStageBackdrop
 useLayoutEffect(()=>{
  const parent=root.current?.parentElement
  if(!parent){ready.current?.();return}
  let timer
  function measure(){
   if(parent.querySelector('[data-dv2-dragging]'))return
   const width=parent.clientWidth,height=parent.offsetHeight
   if(width<=0||height<=0)return
   // Ignore tiny mobile height oscillations caused by viewport/browser UI.
   // The existing background stretches over these few pixels without repainting.
   setSize(old=>old?.width===width&&Math.abs(old.height-height)<=(device==='mobile'?8:0)?old:{width,height})
  }
  measure()
  const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(()=>{
   clearTimeout(timer);timer=setTimeout(measure,250)
  })
  observer?.observe(parent)
  function settled(){clearTimeout(timer);timer=setTimeout(measure,250)}
  parent.addEventListener('dv2-layout-commit',settled)
  return()=>{clearTimeout(timer);observer?.disconnect();parent.removeEventListener('dv2-layout-commit',settled)}
 },[device])
 useLayoutEffect(()=>{
  if(!size)return
  if(svgMotion){setBitmap(false);ready.current?.();return}
  let active=true
  const controller=new AbortController()
  // Keep the old static bitmap visible while preparing its replacement.
  const svg=root.current?.querySelector('svg')
  rasterizeSilk(svg,canvas.current,size.width,size.height,{signal:controller.signal}).then(ok=>{
   if(active){
    // Keep a previously completed bitmap visible if a resize render fails.
    setBitmap(previous=>ok||previous);ready.current?.()
   }
  })
  return()=>{active=false;controller.abort()}
 },[size,palette,layout,direction,svgMotion])
 const sceneHeight=size?Math.min(isFlow?28000:26000,Math.max(900,Math.round(size.height/Math.max(320,size.width)*1000))):6400
 return <div ref={root} className="dv2-silk-static" data-render={svgMotion?'svg':'bitmap'} data-bitmap={!svgMotion&&bitmap?'ready':'fallback'} data-motion={motionPaused?'paused':'slow'} data-motion-device={device} aria-hidden="true">
   <Backdrop palette={palette} layout={layout||'diagonal'} direction={direction||'down-right'} motionPaused sceneHeight={sceneHeight}/>
   {!svgMotion&&<canvas ref={canvas} className="dv2-silk-bitmap"/>}
 </div>
}
export default memo(PortfolioBackdrop)
