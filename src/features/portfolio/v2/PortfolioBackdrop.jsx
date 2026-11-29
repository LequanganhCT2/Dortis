import React from 'react'
import SilkFlowBackdrop from '../templates/SilkFlowBackdrop.jsx'
import SilkStageBackdrop from '../templates/SilkStageBackdrop.jsx'

const FLOW=new Set(['ice-blue','seafoam-white','silver-white','navy-white'])
export default function PortfolioBackdrop({palette,layout,direction,motionPaused}){
 const Backdrop=FLOW.has(palette)?SilkFlowBackdrop:SilkStageBackdrop
 return <Backdrop palette={palette} layout={layout||'diagonal'} direction={direction||'down-right'} motionPaused={motionPaused}/>
}
