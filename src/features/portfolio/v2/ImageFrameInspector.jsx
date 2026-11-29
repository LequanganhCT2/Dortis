import React from 'react'
import {changeFrameRatio,normalizeFrame} from './imageFrameModel.js'
const ratios=[['3:4',.75],['4:3',4/3],['1:1',1],['16:9',16/9],['9:16',9/16],['2:3',2/3]]
export default function ImageFrameInspector({frame,device,onChange,disabled}){
 const patch=p=>onChange(normalizeFrame({...frame,...p},device))
 const number=(label,key,min,max,step=.1)=><label>{label}<input type="number" min={min} max={max} step={step} value={frame[key]} onChange={e=>{if(e.target.value!=='')patch({[key]:Number(e.target.value)})}}/></label>
 const range=(label,key,min,max,step)=><label>{label} · {Math.round(frame[key]*(key==='zoom'?100:1))}%<input type="range" min={min} max={max} step={step} value={frame[key]} onChange={e=>patch({[key]:Number(e.target.value)})}/></label>
 return <fieldset className="dv2-frame-inspector" disabled={disabled}>
  <legend>Khung ảnh · {device==='mobile'?'Mobile':'Desktop'}</legend>
  <label>Tỷ lệ khung<select value={ratios.find(([,r])=>Math.abs(r-frame.ratio)<.0002)?.[0]||'custom'} onChange={e=>{const r=ratios.find(([name])=>name===e.target.value);if(r)onChange(changeFrameRatio(frame,r[1],device))}}>{ratios.map(([name])=><option key={name}>{name}</option>)}<option value="custom" disabled>Tùy chỉnh</option></select></label>
  <label>Tỷ lệ tùy chỉnh (rộng / cao)<input type="number" min=".2" max="5" step=".01" value={frame.ratio} onChange={e=>{if(e.target.value!=='')onChange(changeFrameRatio(frame,Number(e.target.value),device))}}/></label>
  <label><span><input type="checkbox" checked={frame.locked} onChange={e=>patch({locked:e.target.checked})}/> Khóa tỷ lệ</span></label>
  <div className="pt-studio-panel__grid">{number('X (%)','x',0,100)}{number('Y (%)','y',0,100)}{number('Rộng (%)','w',1,100)}{!frame.locked&&number('Cao (%)','h',1,100)}</div>
  <strong>Căn ảnh bên trong khung</strong>
  {range('Zoom','zoom',1,3,.01)}{range('Ngang','cropX',0,100,1)}{range('Dọc','cropY',0,100,1)}
  <button type="button" onClick={()=>patch({zoom:1,cropX:50,cropY:50})}>Đặt lại crop ảnh</button>
  <small>Kéo trong ảnh khi khóa tỷ lệ để căn ảnh. Kéo tay cầm trên khung để di chuyển; kéo góc dưới để đổi kích thước.</small>
 </fieldset>
}
