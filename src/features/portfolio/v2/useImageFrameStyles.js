import {useEffect,useMemo,useRef,useState} from 'react'
import {COMPACT_MODE_KEY,compactLayoutMode} from './responsiveLayout.js'
import {roleKey,validTextRole} from './textRoles.js'
import {normalizeTextDesign} from './textDesign.js'
import {frameStylesheet,parseFrameStylesheet,frameKey,normalizeFrame} from './imageFrameModel.js'
const BUCKET='dortis-portfolio-styles'
const validId=id=>/^[a-f0-9-]{36}$/i.test(id||'')
export default function useImageFrameStyles(supabase,id){
 const [records,setRecords]=useState({}),[ready,setReady]=useState(false),[writable,setWritable]=useState(false),[dirty,setDirty]=useState(false),[saving,setSaving]=useState(false),[notice,setNotice]=useState('')
 const latest=useRef({}),saved=useRef({}),busy=useRef(false),history=useRef({past:[],future:[]})
 useEffect(()=>{
  let active=true;const controller=new AbortController()
  setReady(false);setWritable(false);setDirty(false);setNotice('');latest.current={};saved.current={};history.current={past:[],future:[]};setRecords({})
  if(!supabase||!validId(id)){setReady(true);return}
  const url=supabase.storage.from(BUCKET).getPublicUrl(id+'.css').data.publicUrl
  const timer=setTimeout(()=>controller.abort(),5000)
  ;(async()=>{
   try{
    let suffix=''
    try{suffix=sessionStorage.getItem('dortis-frame-version:'+id)||''}catch{}
    const response=await fetch(url+(suffix?'?v='+encodeURIComponent(suffix):''),{signal:controller.signal})
    let data={}
    if(response.ok)data=parseFrameStylesheet(await response.text())
    else if(response.status!==404){
     const body=await response.json().catch(()=>null)
     if(String(body?.statusCode)!=='404'&&body?.error!=='not_found'&&body?.error!=='Object not found'&&body?.message!=='Object not found')throw Error('Không đọc được CSS đã lưu')
    }
    if(active){latest.current=data;saved.current=data;setRecords(data);setWritable(true)}
   }catch{if(active)setNotice('Không đọc được file thiết kế. Đang dùng khung mặc định; tải lại trước khi lưu.')}
   finally{clearTimeout(timer);if(active)setReady(true)}
  })()
  return()=>{active=false;clearTimeout(timer);controller.abort()}
 },[supabase,id])
 useEffect(()=>{
  if(!dirty)return
  const warn=e=>{e.preventDefault();e.returnValue=''}
  window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)
 },[dirty])
 function patchMany(updates){
  if(!writable||busy.current||!updates.length)return false
  const next={...latest.current}
  for(const {section,layer,device,value} of updates){const key=frameKey(section,layer,device);if(key)next[key]=value?.kind==='text'?normalizeTextDesign(value):normalizeFrame(value,device)}
  history.current={past:[...history.current.past.slice(-39),latest.current],future:[]}
  latest.current=next;setRecords(next);setDirty(true);setNotice('Thiết kế chưa lưu');return true
 }
 function setCompactMode(mode){
  if(!writable||busy.current||!['auto','manual'].includes(mode)||compactLayoutMode(latest.current)===mode)return false
  const next={...latest.current}
  if(mode==='manual')next[COMPACT_MODE_KEY]={kind:'layout',mode:'manual'};else delete next[COMPACT_MODE_KEY]
  history.current={past:[...history.current.past.slice(-39),latest.current],future:[]}
  latest.current=next;setRecords(next);setDirty(true);setNotice('Đã đổi bố cục Mobile/Tablet · Chưa lưu');return true
 }
 function patch(section,layer,device,value){return patchMany([{section,layer,device,value}])}
 function setRole(section,layer,role){
  const key=roleKey(section,layer)
  if(!writable||busy.current||!key||!validTextRole(role))return false
  if(latest.current[key]?.role===role)return true
  const next={...latest.current,[key]:{kind:'role',role}}
  history.current={past:[...history.current.past.slice(-39),latest.current],future:[]}
  latest.current=next;setRecords(next);setDirty(true);setNotice('Đã phân loại chữ · CSS chưa lưu');return true
 }
 function undo(){if(busy.current||!history.current.past.length)return;const value=history.current.past.pop();history.current.future.push(latest.current);latest.current=value;setRecords(value);setDirty(frameStylesheet(value)!==frameStylesheet(saved.current));setNotice('Đã hoàn tác CSS')}
 function redo(){if(busy.current||!history.current.future.length)return;const value=history.current.future.pop();history.current.past.push(latest.current);latest.current=value;setRecords(value);setDirty(frameStylesheet(value)!==frameStylesheet(saved.current));setNotice('Đã làm lại CSS')}
 function reset(){if(busy.current)return;history.current={past:[],future:[]};latest.current=saved.current;setRecords(saved.current);setDirty(false);setNotice('Đã khôi phục thiết kế đã lưu')}
 async function save(prepare){
  if(!writable||busy.current)return false
  busy.current=true;setSaving(true);setNotice('Đang lưu CSS…')
  try{
   const value=latest.current,css=frameStylesheet(value)
   if(css.length>256000)throw Error('File CSS vượt giới hạn')
   const {error}=await supabase.storage.from(BUCKET).upload(id+'.css',new Blob([css],{type:'text/css'}),{upsert:true,contentType:'text/css',cacheControl:'60'})
   if(error)throw error
   // Persist the layout first. WebP variants are an independent optional
   // enhancement; matchingRender rejects obsolete crop signatures.
   saved.current=value;setDirty(false)
   try{sessionStorage.setItem('dortis-frame-version:'+id,String(Date.now()))}catch{}
   setNotice('Đã lưu CSS. Đang chuẩn bị ảnh…')
   let prepared=true
   if(prepare){
    try{prepared=Boolean(await prepare(value))}catch{prepared=false}
   }
   setNotice(prepared?(prepare?'Đã lưu CSS và chuẩn bị ảnh WebP. Xuất bản để dùng ảnh mới.':'Đã lưu thiết kế CSS.'):'Đã lưu thiết kế CSS. Chưa tối ưu được ảnh; có thể thử lại khi xuất bản.')
   return true
  }catch(e){setNotice('Chưa lưu được thiết kế: '+(e.message||'Lỗi Storage'));return false}
  finally{busy.current=false;setSaving(false)}
 }
 const css=useMemo(()=>frameStylesheet(records),[records])
 return {records,ready,writable,dirty,saving,notice,patch,setCompactMode,reset,save,css,patchMany,setRole,undo,redo,canUndo:history.current.past.length>0,canRedo:history.current.future.length>0}
}
