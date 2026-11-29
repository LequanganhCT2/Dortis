import React,{useEffect,useState} from 'react'
import PortfolioInstanceEditor from './PortfolioInstanceEditor'
import PortfolioTemplateSite from './PortfolioTemplateSite'
import PortfolioPalettePicker from './PortfolioPalettePicker'
import {chooseSharedTemplate,PORTFOLIO_PALETTES} from '../v2/portfolioDomain.js'
import {normalizeTemplateBlueprint,resolveInstance} from './model.js'
import {importProfileSections} from './profileSections.js'
import {clientNavigate} from '../../../app/navigation'
import './template-admin.css'

export default function PortfolioTemplateManager({supabase,user,initialArtistSlug='',initialInstanceId='',onArtistList}){
 const [templates,setTemplates]=useState([]),[profiles,setProfiles]=useState([]),[instances,setInstances]=useState([])
 const [selected,setSelected]=useState(initialInstanceId),[choice,setChoice]=useState('')
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[preview,setPreview]=useState(false)
 useEffect(()=>{
  let live=true
  Promise.all([supabase.from('artist_website_templates').select('*').order('created_at',{ascending:true}),supabase.from('artist_website_instances').select('*').order('updated_at',{ascending:false}),supabase.from('artist_profiles').select('id,name,role,slug,status,sections').order('name')]).then(([t,i,p])=>{
   if(!live)return
   if(t.error||i.error||p.error)throw t.error||i.error||p.error
   setTemplates(t.data||[]);setInstances(i.data||[]);setProfiles(p.data||[])
   setChoice((p.data||[]).find(a=>a.slug===initialArtistSlug)?.id||'')
  }).catch(e=>{if(live)setError(e.message)}).finally(()=>{if(live)setLoading(false)})
  return()=>{live=false}
 },[supabase,initialArtistSlug])
 useEffect(()=>{if(initialInstanceId)setSelected(initialInstanceId)},[initialInstanceId])
 const shared=chooseSharedTemplate(templates)
 const record=instances.find(i=>i.id===selected),artist=profiles.find(p=>p.id===record?.profile_id)
 const source=templates.find(t=>t.id===record?.template_id)
 const existing=instances.filter(i=>i.profile_id===choice)
 function close(){setSelected('');if(new URLSearchParams(window.location.search).has('edit'))clientNavigate('/admin/templates',{replace:true})}
 async function open(){
  if(!choice||!shared||busy)return
  if(existing.length){setSelected(existing[0].id);return}
  setBusy(true);setError('')
  try{
   const {data,error:e}=await supabase.from('artist_website_instances').insert({template_id:shared.id,profile_id:choice,content:importProfileSections(shared,profiles.find(p=>p.id===choice),{sections:{},images:{}}),updated_by:user.id,status:'draft'}).select().single()
   if(e)throw e
   setInstances(list=>[data,...list]);setSelected(data.id)
  }catch(e){setError(e.message)}finally{setBusy(false)}
 }
 async function changePalette(colorPalette){
  if(!shared||busy)return
  setBusy(true);setError('')
  try{
   const {data,error:e}=await supabase.from('artist_website_templates').update({blueprint:{...normalizeTemplateBlueprint(shared),colorPalette},version:shared.version+1,updated_at:new Date().toISOString()}).eq('id',shared.id).eq('version',shared.version).select().maybeSingle()
   if(e||!data)throw e||new Error('Form đã thay đổi, hãy tải lại.')
   setTemplates(list=>list.map(t=>t.id===data.id?data:t))
  }catch(e){setError(e.message)}finally{setBusy(false)}
 }
 if(loading)return <main className="pt-manager"><p role="status">Đang tải Portfolio…</p></main>
 if(record&&artist&&source)return <main className="pt-manager"><PortfolioInstanceEditor key={record.id} supabase={supabase} user={user} template={source} instance={record} profile={artist} backLabel="← Portfolio" onBack={close} onSaved={next=>setInstances(list=>list.map(i=>i.id===next.id?next:i))}/></main>
 if(preview&&shared){const view=resolveInstance(shared,{content:{}},{name:'Portfolio'});return <main className="pt-manager"><button className="pt-btn pt-btn--light" onClick={()=>setPreview(false)}>← Quay lại</button><PortfolioTemplateSite template={shared} publishedView={{...view,sections:view.sections.map(s=>({...s,title:s.label,eyebrow:'DORTIS',body:'Xem trước bố cục'}))}} instance={{content:{}}}/></main>}
 return <main className="pt-manager">
  <header className="pt-manager__header"><div><span className="pt-overline">DORTIS / DESIGN SYSTEM</span><h1>Portfolio Studio</h1><p>Một mẫu duy nhất. Nội dung và màu sắc độc lập cho từng nghệ sĩ.</p></div><button className="pt-btn pt-btn--light" onClick={onArtistList}>Hồ sơ nghệ sĩ ↗</button></header>
  {error&&<p className="pt-alert" role="alert">{error}</p>}
  {selected&&!record&&<p role="alert">Không tìm thấy Portfolio yêu cầu.</p>}
  {record&&!source&&<p role="alert">Không tải được dữ liệu gốc của Portfolio.</p>}
  {shared?<section className="pt-blueprint">
   <h2>DORTIS Portfolio</h2><p>Thiết kế chung · {instances.length} portfolio</p>
   <PortfolioPalettePicker heading="Bảng màu mặc định" options={PORTFOLIO_PALETTES} value={normalizeTemplateBlueprint(shared).colorPalette} disabled={busy} onChange={changePalette}/>
   <button className="pt-btn pt-btn--light" onClick={()=>setPreview(true)}>Xem mẫu</button>
   <label>Nghệ sĩ <select value={choice} onChange={e=>setChoice(e.target.value)}><option value="">Chọn nghệ sĩ</option>{profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
   <button className="pt-btn" disabled={!choice||busy} onClick={open}>{existing.length?'Mở chỉnh sửa':'Tạo Portfolio'}</button>
  </section>:<p role="alert">Không tìm thấy cấu hình Form đang hoạt động.</p>}
  <section className="pt-blueprint"><h2>Portfolio đã tạo</h2>{instances.map(i=>{const p=profiles.find(a=>a.id===i.profile_id);return p?<div className="pt-action-row" key={i.id}><span>{p.name} · {i.status}</span><button className="pt-btn pt-btn--light" onClick={()=>setSelected(i.id)}>Chỉnh sửa</button></div>:null})}</section>
 </main>
}
