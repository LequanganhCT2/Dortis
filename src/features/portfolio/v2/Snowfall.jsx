import React,{memo} from 'react'
// Fixed deterministic particle positions; never allocate a canvas or timer.
// Each particle is only a few pixels square and covers the full section.
const flakes=Array.from({length:12},(_,i)=>({
 x:4+(i*37)%93,size:2+(i%3),duration:9+(i*3)%8,phase:-(9+(i*3)%8)*((i*7)%12)/12,
 sway:(i%2?1:-1)*(8+(i%4)*4)
}))
function Snowfall(){
 return <div className="dv2-snow" aria-hidden="true">{flakes.map((f,i)=><span className="dv2-snow-track" key={i} style={{'--snow-x':f.x+'%','--snow-size':f.size+'px','--snow-duration':f.duration+'s','--snow-phase':f.phase+'s','--snow-sway':f.sway+'px'}}></span>)}</div>
}
export default memo(Snowfall)
