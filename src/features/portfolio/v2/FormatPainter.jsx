import React,{useState} from 'react'
export default function FormatPainter({label,onApply,disabled,image=false}){
 const [both,setBoth]=useState(false)
 if(!label||!onApply)return null
 return <fieldset className="ds-format-painter" disabled={disabled}>
  <legend>Sao chép định dạng</legend>
  <small>{image?'Sao chép kích thước, tỷ lệ, khóa khung và crop.':'Sao chép font, cỡ chữ, độ đậm, màu, căn chữ và giãn cách.'} Giữ nội dung và vị trí riêng.</small>
  <label className="ds-check"><input type="checkbox" checked={both} onChange={e=>setBoth(e.target.checked)}/> Cả Desktop và Mobile</label>
  <button type="button" onClick={()=>onApply('section',both)}>Áp dụng {label} trong khu vực này</button>
  <button type="button" onClick={()=>onApply('portfolio',both)}>Áp dụng {label} toàn bộ Portfolio</button>
  <small>{both?'Dùng định dạng đang chọn cho cả hai thiết bị.':'Chỉ áp dụng thiết bị đang chỉnh sửa.'}</small>
 </fieldset>
}
