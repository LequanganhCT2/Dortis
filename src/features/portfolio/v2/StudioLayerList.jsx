import React,{useState,useRef} from 'react'
import {TEXT_ROLES} from './textRoles.js'
import {layerRows,filterLayers,reorderLayerIds} from './layerListModel.js'
function Glyph({name,size=16}){
 const paths={image:<><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7"/></>,text:<><path d="M4 5h16M12 5v14M8 19h8"/></>,shape:<rect x="4" y="4" width="16" height="16" rx="2"/>,eye:<><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,hidden:<><path d="m3 3 18 18M10 5a12 12 0 0 1 2 0c6 0 10 7 10 7a17 17 0 0 1-3 4M6 6a18 18 0 0 0-4 6s4 7 10 7a10 10 0 0 0 4-1"/></>,more:<><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,grip:<><path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01" strokeWidth="3"/></>,search:<><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></>}
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}
export default function StudioLayerList({publication,section,device,current,disabled,onSelect,onEdit,onToggle,onDuplicate,onDelete,onReorder,records={},onRoleChange,roleDisabled}){
 const [filter,setFilter]=useState('all'),[role,setRole]=useState('all'),[query,setQuery]=useState(''),[menu,setMenu]=useState(null),[drop,setDrop]=useState(null)
 const dragging=useRef(null)
 const rows=layerRows(publication,section,device,records),visible=filterLayers(rows,filter,query,filter==='text'?role:'all'),filled=visible.filter(r=>!r.empty),empty=visible.filter(r=>r.empty)
 const canDrag=Boolean(onReorder)&&!disabled&&filter==='all'&&!query.trim()&&rows.filter(r=>!r.empty).length<=99
 function reorder(row,target,after){const ids=reorderLayerIds(rows,row.id,target.id,after);if(ids)onReorder(ids);setMenu(null)}
 function renderRow(row,emptyRow=false){
  const active=current?.section.id===section.id&&current.id===row.id,idx=filled.findIndex(x=>x.id===row.id)
  const enabled=canDrag&&!row.empty
  const select=()=>{onSelect(row);setMenu(null)}
  return <div className={'ds-layer-entry'+(active?' is-selected':'')+(row.hidden?' is-hidden':'')+(drop?.id===row.id?(drop.after?' drop-after':' drop-before'):'')} key={row.id}
    onDragOver={e=>{if(enabled&&dragging.current&&dragging.current!==row.id){e.preventDefault();e.dataTransfer.dropEffect='move';const rect=e.currentTarget.getBoundingClientRect();setDrop({id:row.id,after:e.clientY>rect.top+rect.height/2})}}}
    onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget))setDrop(d=>d?.id===row.id?null:d)}}
    onDrop={e=>{e.preventDefault();if(enabled&&dragging.current){const ids=reorderLayerIds(rows,dragging.current,row.id,Boolean(drop?.after));if(ids)onReorder(ids)}dragging.current=null;setDrop(null)}}>
   <div className="ds-layer-line">
    <span className="ds-layer-grip" draggable={enabled} title={enabled?'Kéo để đổi thứ tự lớp':undefined} onDragStart={e=>{dragging.current=row.id;setMenu(null);e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',row.id)}} onDragEnd={()=>{dragging.current=null;setDrop(null)}}><Glyph name="grip" size={13}/></span>
    <button type="button" className="ds-layer-select" aria-pressed={active} title={row.name} onClick={select} onDoubleClick={()=>{onSelect(row);onEdit();setMenu(null)}}>
      <span className="ds-layer-kind" data-kind={row.kind}><Glyph name={row.kind}/></span><span className="ds-layer-name"><strong>{row.name}</strong><small>{row.empty?'Trống':row.kind==='image'?'Ảnh':row.kind==='text'?(row.roleLabel||'Chữ'):'Hình khối'} · {row.custom?'Studio':'Gốc'}</small></span>
    </button>
    {!emptyRow&&<button type="button" className="ds-layer-icon" disabled={disabled||!onToggle} aria-label={row.hidden?'Hiện '+row.name:'Ẩn '+row.name} title={row.hidden?'Hiện layer':'Ẩn layer'} onClick={()=>onToggle(row)}><Glyph name={row.hidden?'hidden':'eye'}/></button>}
    <button type="button" className="ds-layer-icon" aria-label={'Thao tác '+row.name} aria-expanded={menu===row.id} onClick={()=>setMenu(v=>v===row.id?null:row.id)}><Glyph name="more"/></button>
   </div>
   {menu===row.id&&<div className="ds-layer-actions">
     {row.kind==='text'&&<label className="ds-layer-role-edit">Phân loại chữ<select disabled={disabled||roleDisabled} value={row.role||'body'} onChange={e=>onRoleChange?.(row,e.target.value)}>{TEXT_ROLES.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>}
     <button onClick={()=>{select();onEdit()}}>Chỉnh sửa</button>
     <button disabled={disabled||row.empty} onClick={()=>{onDuplicate(row);setMenu(null)}}>Nhân bản</button>
     <button disabled={!canDrag||idx<=0} onClick={()=>reorder(row,filled[idx-1],false)}>Lên một lớp</button>
     <button disabled={!canDrag||idx<0||idx>=filled.length-1} onClick={()=>reorder(row,filled[idx+1],true)}>Xuống một lớp</button>
     {!row.empty&&<button className="ds-layer-danger" disabled={disabled} onClick={()=>{if(window.confirm('Xóa layer khỏi Portfolio? Dữ liệu gốc được giữ nguyên.')){onDelete(row);setMenu(null)}}}>Xóa layer</button>}
   </div>}
  </div>
 }
 return <div className="ds-layer-browser">
  <div className="ds-label">Danh sách layer <strong>{rows.filter(r=>!r.empty).length} phần tử</strong></div>
  <label className="ds-layer-search"><Glyph name="search"/><input aria-label="Tìm layer" placeholder="Tìm tên ảnh, chữ…" value={query} onChange={e=>{setQuery(e.target.value);setMenu(null)}}/></label>
  <div className="ds-segment ds-layer-filters">{[['all','Tất cả'],['image','Ảnh'],['text','Chữ'],['shape','Khác']].map(([id,label])=><button key={id} aria-pressed={filter===id} onClick={()=>{setFilter(id);setMenu(null)}}>{label}</button>)}</div>
  {filter==='text'&&<label>Loại chữ<select value={role} onChange={e=>{setRole(e.target.value);setMenu(null)}}><option value="all">Tất cả loại chữ</option>{TEXT_ROLES.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>}
  <div className="ds-layer-stack-label"><small>Trên cùng</small><small>{canDrag?'Kéo ⠿ để sắp xếp':'Bỏ lọc để sắp xếp'}</small></div>
  <div className="ds-layer-stack">{filled.map(r=>renderRow(r))}{!filled.length&&<p className="ds-layer-empty">Không có layer phù hợp.</p>}</div>
  {empty.length>0&&<details className="ds-layer-unused"><summary>Ô chưa có nội dung ({empty.length})</summary><div className="ds-layer-stack">{empty.map(r=>renderRow(r,true))}</div></details>}
  {current&&<button className="ds-layer-edit" onClick={onEdit}>Chỉnh sửa layer đang chọn ›</button>}
  <small>Nhấp để chọn · nhấp đúp để chỉnh sửa</small>
 </div>
}
