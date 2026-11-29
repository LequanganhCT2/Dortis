import React,{memo,useMemo} from 'react'
import {textMotionParts} from './textMotion.js'
// Inline spans reserve the final text geometry from the first frame.
// Nothing is typed into the DOM at runtime or animated in Studio.
function AnimatedText({text,role,font,scriptNickname}){
 const parts=useMemo(()=>textMotionParts(text,role,font,scriptNickname),[text,role,font,scriptNickname])
 let wave=0
 return <>{parts.map(({value,delay},i)=>{
  if(delay===null)return <React.Fragment key={i}>{value}</React.Fragment>
  const rank=wave++
  return <span key={i} data-dv2-text-unit="" data-dv2-text-wave={rank<12?true:undefined} style={{'--dv2-text-delay':delay+'ms','--dv2-wave-delay':rank<12?rank*110+'ms':undefined}}>{value}</span>
 })}</>
}
export default memo(AnimatedText)
