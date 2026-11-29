import React,{useState} from 'react'
import {roleOptions as buildRoleOptions} from './textRoles.js'
import {MOBILE_Y_MAX} from './mobileLayout.js'
import FormatPainter from './FormatPainter.jsx'
import {TEXT_FONTS,normalizeTextDesign} from './textDesign.js'
export default function TextDesignInspector({design,content,onContent,onChange,disabled,actualSize,actualColor,formatLabel,onApplyFormat,role,onRoleChange,roleChoices=[],device='desktop'}){
 const [tab,setTab]=useState('text')
 const patch=p=>onChange(normalizeTextDesign({...design,...p}))
 const num=(label,key,min,max,step=1,fallback=0)=><label>{label}<input type="number" min={min} max={max} step={step} value={design[key]||fallback} onChange={e=>{if(e.target.value!=='')patch({[key]:Number(e.target.value)})}}/></label>
 return <div className="ds-inspector">
  <label className="ds-role-field">Loại chữ<select disabled={disabled} value={role||'body'} onChange={e=>onRoleChange?.(e.target.value)}>{buildRoleOptions([...roleChoices,role]).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select><small>Sao chép định dạng chỉ áp dụng cho cùng loại chữ.</small></label>
  <div className="ds-segment" role="group" aria-label="Công cụ chữ">{[['text','Nội dung'],['type','Kiểu chữ'],['layout','Bố cục']].map(([id,label])=><button key={id} type="button" aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}</button>)}</div>
  {tab==='text'?<><label>Nội dung<textarea rows={5} value={content||''} onChange={e=>onContent(e.target.value)}/></label><small>Nhấp đúp vào chữ trên trang để sửa trực tiếp. Nội dung lưu theo bản nháp.</small></>:<fieldset className="ds-fields" disabled={disabled}>
   {tab==='type'?<>
    <label>Font chữ<select value={design.font} onChange={e=>patch({font:e.target.value})}>{TEXT_FONTS.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
    <div className="ds-grid">{num('Cỡ chữ (px)','size',8,240,1,actualSize||16)}<label>Độ đậm<select value={design.weight} onChange={e=>patch({weight:Number(e.target.value)})}>{[0,400,500,600,700,800,900].map(n=><option key={n} value={n}>{n||'Mặc định'}</option>)}</select></label>{num('Giãn dòng','lineHeight',.7,3,.05,1.45)}{num('Giãn chữ (px)','spacing',-8,20,.1)}</div>
    <label>Màu chữ<input type="color" value={design.color==='default'?(actualColor||'#ffffff'):design.color} onChange={e=>patch({color:e.target.value})}/></label>
    <div className="ds-segment">{[['left','Trái'],['center','Giữa'],['right','Phải']].map(([id,label])=><button key={id} type="button" aria-pressed={design.align===id} onClick={()=>patch({align:id})}>{label}</button>)}</div>
    <button type="button" onClick={()=>patch({size:0,font:'default',weight:0,lineHeight:0,spacing:0,color:'default',align:'left'})}>Đặt lại kiểu chữ</button>
   </>:<><div className="ds-grid">{num('X (%)','x',-100,200,.5)}{num('Y (%)','y',-100,device==='mobile'?MOBILE_Y_MAX:200,.5)}{num('Rộng (%)','w',4,180,.5)}</div><small>Kéo trực tiếp chữ để đổi vị trí, kéo góc dưới để đổi chiều rộng.</small></>}
   <small>Kiểu chữ và vị trí được lưu vào CSS thiết kế.</small>
  </fieldset>}
  <FormatPainter label={formatLabel} onApply={onApplyFormat} disabled={disabled}/>
 </div>
}
