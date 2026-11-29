import React,{useState} from 'react'
import {MOBILE_Y_MAX} from './mobileLayout.js'
import FormatPainter from './FormatPainter.jsx'
import {changeFrameRatio,normalizeFrame,FRAME_POSITION_MIN,FRAME_POSITION_MAX} from './imageFrameModel.js'
const ratios=[['3:4',.75],['4:3',4/3],['1:1',1],['16:9',16/9],['9:16',9/16],['2:3',2/3]]
export default function ImageFrameInspector({frame,device,onChange,disabled,onApplyFormat}){
 const [tab,setTab]=useState('frame')
 const patch=p=>onChange(normalizeFrame({...frame,...p},device))
 const number=(label,key,min,max,step=.1)=><label>{label}<input type="number" min={min} max={max} step={step} value={frame[key]} onChange={e=>{if(e.target.value!=='')patch({[key]:Number(e.target.value)})}}/></label>
 const range=(label,key,min,max,step)=><label><span className="ds-range-label">{label}<strong>{Math.round(frame[key]*(key==='zoom'?100:1))}%</strong></span><input type="range" min={min} max={max} step={step} value={frame[key]} onChange={e=>patch({[key]:Number(e.target.value)})}/></label>
 return <div className="ds-inspector">
  <div className="ds-segment"><button type="button" aria-pressed={tab==='frame'} onClick={()=>setTab('frame')}>Khung ảnh</button><button type="button" aria-pressed={tab==='crop'} onClick={()=>setTab('crop')}>Căn ảnh</button></div>
  <fieldset className="ds-fields" disabled={disabled}>
   {tab==='frame'?<><div className="ds-label">Tỷ lệ khung <strong>{frame.locked?'Đã khóa':'Tự do'}</strong></div>
    <div className="ds-ratios">{ratios.map(([name,r])=><button type="button" key={name} aria-pressed={Math.abs(r-frame.ratio)<.0002} onClick={()=>onChange(changeFrameRatio(frame,r,device))}><i style={{aspectRatio:r}}/>{name}</button>)}</div>
    <label className="ds-check"><input type="checkbox" checked={frame.locked} onChange={e=>patch({locked:e.target.checked})}/> Khóa tỷ lệ khi resize</label>
    <div className="ds-grid">{number('X (%)','x',FRAME_POSITION_MIN,FRAME_POSITION_MAX)}{number('Y (%)','y',FRAME_POSITION_MIN,device==='mobile'?MOBILE_Y_MAX:FRAME_POSITION_MAX)}{number('Rộng (%)','w',1,100)}{!frame.locked?number('Cao (%)','h',1,100):<label>Cao (%)<input value={frame.h} readOnly/></label>}</div>
    <details><summary>Tỷ lệ tùy chỉnh</summary><label>Rộng / cao<input type="number" min=".2" max="5" step=".01" value={frame.ratio} onChange={e=>{if(e.target.value!=='')onChange(changeFrameRatio(frame,Number(e.target.value),device))}}/></label></details>
    <small>Kéo trực tiếp ảnh hoặc tay cầm để di chuyển khung, kể cả qua mép khu vực. Kéo góc dưới để đổi kích thước.</small>
   </>:<>{range('Zoom','zoom',1,3,.01)}{range('Ngang','cropX',0,100,1)}{range('Dọc','cropY',0,100,1)}<button type="button" onClick={()=>patch({zoom:1,cropX:50,cropY:50})}>Đặt lại crop ảnh</button><small>Bật nút Căn ảnh ở góc trên trái của khung (hoặc giữ Alt khi kéo) để căn ảnh mà không di chuyển khung.</small></>}
  </fieldset>
  <FormatPainter label="ảnh" onApply={onApplyFormat} disabled={disabled} image/>
 </div>
}
