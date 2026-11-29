import React,{memo,useMemo} from 'react'
import {textMotionParts} from './textMotion.js'
// Inline spans reserve the final text geometry from the first frame.
// Nothing is typed into the DOM at runtime or animated in Studio.
function AnimatedText({text,role,font,scriptNickname}){
 const parts=useMemo(()=>textMotionParts(text,role,font,scriptNickname),[text,role,font,scriptNickname])
 return <>{parts.map(({value,delay},i)=>delay===null?<React.Fragment key={i}>{value}</React.Fragment>:<span key={i} data-dv2-text-unit="" style={{'--dv2-text-delay':delay+'ms'}}>{value}</span>)}</>
}
export default memo(AnimatedText)
