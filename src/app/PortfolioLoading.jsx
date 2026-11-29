import React from 'react'
// Shared by lazy route loading, image preparation, and static backdrop setup.
export default function PortfolioLoading({progress,stage='images'}){
 const total=progress?.total||0,done=progress?.completed||0
 return <div className="dv2-loading" role="status" aria-live="polite"><div className="dv2-loading__content">
  <span className="dv2-loading__brand">DORTIS</span>
  <p>{stage==='background'?'Đang chuẩn bị nền lụa…':total?'Đang chuẩn bị hình ảnh · '+done+'/'+total:'Đang chuẩn bị hình ảnh…'}</p>
  {stage==='background'?<progress aria-label="Chuẩn bị nền lụa"/>:total>0?<progress aria-label="Tiến độ tải ảnh" max={total} value={done}/>:<progress aria-label="Đang tải hình ảnh"/>}
 </div></div>
}
