import {subtitleNumber} from './textRoles.js'
const scriptFonts=new Set(['dancing','greatvibes','allura'])
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('vi',{granularity:'grapheme'}):null
// Keep the original string, whitespace, and Vietnamese combining marks.
// Long descriptions use groups of words, not hundreds of individual spans.
export function textMotionParts(text,role,font='default',scriptNickname=false){
 if(typeof text!=='string'||!text)return []
 const heading=role==='title'||role==='eyebrow'||subtitleNumber(role)>0
 const letters=(heading||role==='body'||role==='note')&&!scriptNickname&&!scriptFonts.has(font)&&segmenter&&text.length<=120
 if(letters){
  const parts=Array.from(segmenter.segment(text),entry=>entry.segment)
  let i=0
  return parts.map(value=>({value,delay:/^\s+$/u.test(value)?null:Math.min(680,i++*34)}))
 }
 const pieces=text.match(/\S+|\s+/gu)||[]
 const count=pieces.filter(p=>!/^\s+$/u.test(p)).length
 const groupSize=Math.max(heading?1:3,Math.ceil(count/32))
 const result=[]
 let group='',words=0,index=0
 function flush(){
  if(!group)return
  result.push({value:group,delay:Math.min(760,index++*(heading?85:55))})
  group='';words=0
 }
 for(const piece of pieces){
  if(/^\s+$/u.test(piece)){
   if(words>=groupSize||!group||/[\r\n]/.test(piece)){flush();result.push({value:piece,delay:null})}
   else group+=piece
  }else{
   if(words>=groupSize)flush()
   group+=piece;words++
  }
 }
 flush()
 return result
}

// Wave granularity is independent of the existing entrance timing.
// Every heading uses complete graphemes, and long descriptions use words.
export function textWaveGroups(text,role,font='default',scriptNickname=false){
 if(typeof text!=='string'||!text)return []
 const heading=role==='title'||role==='eyebrow'||subtitleNumber(role)>0
 const shortDescription=(role==='body'||role==='note')&&text.length<=120&&!scriptFonts.has(font)&&!scriptNickname
 const byLetter=Boolean(segmenter&&(heading||shortDescription))
 const groups=[]
 let word=[]
 const flush=()=>{if(word.length){groups.push({units:word,keepTogether:word.map(p=>p.value).join('').length<=24});word=[]}}
 for(const part of textMotionParts(text,role,font,scriptNickname)){
  for(const token of part.value.match(/\S+|\s+/gu)||[]){
   if(/^\s+$/u.test(token)){flush();groups.push({space:token});continue}
   const units=byLetter?Array.from(segmenter.segment(token),p=>p.segment):[token]
   for(const value of units)word.push({value,delay:part.delay??0})
  }
 }
 flush()
 return groups
}

// Deterministic micro-variation, not random on render. Descriptions are
// deliberately quieter than titles. Only the animated unit changes scale.
const baselinePattern=[0,-.032,.026,-.018,.04,-.038,.015]
export function textWaveVariation(index,role){
 const heading=role==='title'||role==='eyebrow'||subtitleNumber(role)>0
 const rank=Math.max(0,Math.floor(index))
 const offset=baselinePattern[rank%baselinePattern.length]*(heading?1:.55)
 const peak=heading?(rank%3===1?.98:1.028):(rank%3===1?.988:1.016)
 return {offset:Number(offset.toFixed(4)),peak}
}
