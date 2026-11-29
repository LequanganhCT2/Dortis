import React,{memo,useMemo} from 'react'
import {textWaveGroups,textWaveVariation} from './textMotion.js'
// All text layers share the same renderer, including additional Studio text.
function AnimatedText({text,role,font,scriptNickname}){
 const groups=useMemo(()=>textWaveGroups(text,role,font,scriptNickname),[text,role,font,scriptNickname])
 let rank=0
 function renderUnits(units){
  return units.map(({value,delay},i)=>{
   const variation=textWaveVariation(rank++,role)
   return <span key={i} data-dv2-text-unit="" data-dv2-text-wave="" data-dv2-wave-peak={variation.peak} style={{'--dv2-text-delay':delay+'ms','--dv2-rest-offset':variation.offset+'em'}}>{value}</span>
  })
 }
 return <>{groups.map((group,i)=>group.space!==undefined?<React.Fragment key={i}>{group.space}</React.Fragment>:group.keepTogether?<span key={i} data-dv2-motion-word="">{renderUnits(group.units)}</span>:<React.Fragment key={i}>{renderUnits(group.units)}</React.Fragment>)}</>
}
export default memo(AnimatedText)
