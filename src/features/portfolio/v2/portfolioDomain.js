import {FORM_COLOR_PALETTES,SILK_FLOW_COLOR_PALETTES} from '../templates/portfolioPalette.js'
export const PORTFOLIO_PALETTES=[...FORM_COLOR_PALETTES,...SILK_FLOW_COLOR_PALETTES]
export function chooseSharedTemplate(templates=[]){
 const active=templates.filter(t=>t.status==='active')
 return active.find(t=>t.slug==='template-1')||active[0]||null
}
export function portfolioPalette(id){
 return PORTFOLIO_PALETTES.find(p=>p.id===id)||PORTFOLIO_PALETTES[0]
}
export function visiblePortfolioSections(view,content={}){
 const order=content.contentBlockOrder||[]
 const rank=id=>{const i=order.indexOf(id);return i<0?Infinity:i}
 return (view?.sections||[]).filter(s=>!content.contentBlockHidden?.[s.id])
   .slice().sort((a,b)=>rank(a.id)-rank(b.id))
}
