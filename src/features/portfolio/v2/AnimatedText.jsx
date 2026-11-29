import React,{memo,useMemo} from 'react'
import {textMotionParts} from './textMotion.js'
// Preserve whitespace and original entrance delays. A short ordinary word
// keeps its graphemes together; long paragraphs animate by word.
function AnimatedText({text,role,font,scriptNickname}){
 const parts=useMemo(()=>textMotionParts(text,role,font,scriptNickname),[text,role,font,scriptNickname])
 const description=role==='body'||role==='note'
 if(!description)return <>{parts.map(({value,delay},i)=>delay===null?<React.Fragment key={i}>{value}</React.Fragment>:<span key={i} data-dv2-text-unit="" style={{'--dv2-text-delay':delay+'ms'}}>{value}</span>)}</>
 const groups=[]
 let word=[]
 const flush=()=>{if(word.length){groups.push(word);word=[]}}
 for(const part of parts){
  if(part.delay===null||/\s/u.test(part.value)){flush();groups.push([part])}
  else word.push(part)
 }
 flush()
 const renderPart=(part,i)=>{
  if(part.delay===null)return <React.Fragment key={i}>{part.value}</React.Fragment>
  const tokens=part.value.match(/\S+|\s+/gu)||[]
  return <span key={i} data-dv2-text-unit="" style={{'--dv2-text-delay':part.delay+'ms'}}>{tokens.map((value,k)=>/^\s+$/u.test(value)?<React.Fragment key={k}>{value}</React.Fragment>:<span key={k} data-dv2-text-wave="">{value}</span>)}</span>
 }
 return <>{groups.map((group,i)=>group.length>1&&group.map(p=>p.value).join('').length<=24?<span key={i} data-dv2-motion-word="">{group.map(renderPart)}</span>:<React.Fragment key={i}>{group.map(renderPart)}</React.Fragment>)}</>
}
export default memo(AnimatedText)
