import React,{useEffect,useRef,useState} from 'react'
import {getScene,sceneFont,SCENE_BACKGROUNDS} from '../templates/sectionDesign.js'
import {studioElements,resolveStudioLayout,isStudioText,safeStudioHref} from '../templates/studioModel.js'
import {normalizeTextMotion} from '../templates/textLayerMotion.js'
import {portfolioPalette,visiblePortfolioSections} from './portfolioDomain.js'
import {resolveArtistPortfolio} from '../templates/resolvedPortfolio.js'
import usePortfolioMotion from './usePortfolioMotion.js'
import {safeSourceLinks} from '../templates/PortfolioSourceLinks.jsx'
import PortfolioBackdrop from './PortfolioBackdrop.jsx'
import {defaultFrame,visibleFrame,galleryOverrides} from './photoLayout.js'
import './portfolio-v2.css'

const pct=v=>Number(v||0)+'%'
function Layer({item,section,device,urls,content,scene,editor,photoCount,autoFrame}){
  const custom=Boolean(item.kind),key=item.id,kind=custom?item.kind:key.startsWith('image:')?'image':key==='title'?'title':key==='eyebrow'?'eyebrow':'body'
  const raw=custom?item[device]||{}:scene?.layers?.[key]||content.positions?.[section.id]?.[device]?.[key]||{}
  const type=custom?resolveStudioLayout(raw,kind,device):scene?.layers?.[key]||content.typography?.[section.id]?.[device]?.[key]||{}
  const abs=custom||Boolean(scene),base=defaultFrame(key,section,device,photoCount)
  let g=abs?{...base,...raw}:{...base,x:base.x+base.w*(raw.x||0)/100,y:base.y+base.h*(raw.y||0)/100,w:raw.widthPct??base.w*(raw.scaleX||1),h:base.h*(raw.scaleY||1)}
  if(custom)Object.assign(g,type)
  if(!abs)g=visibleFrame(g,base)
  if(autoFrame)g={...g,...autoFrame}
  const ref=useRef(null),drag=useRef(null),[preview,setPreview]=useState(null),[inline,setInline]=useState(false)
  const active=custom?editor.studio?.selection?.sectionId===section.id&&editor.studio?.selection?.id===key:(editor.publicSelection?.sectionId===section.id&&editor.publicSelection?.layerId===key)||(editor.editSectionId===section.id&&editor.selectedLayer===key)
  const adminPreview=editor.editSectionId===section.id
  const editing=custom?Boolean(editor.studio):Boolean(editor.onPublicSelect)||adminPreview
  const textEditing=custom?inline&&editing:editor.editingText?.sectionId===section.id&&editor.editingText?.layerId===key
  useEffect(()=>{if(!active||!editing)setInline(false)},[active,editing])
  const text=custom?item.text||'':item.text
  const asset=custom?item:item.asset
  const src=urls[asset?.path]
  const inherited=scene?.layers?.[kind==='title'?'title':'body']||content.typography?.[section.id]?.[device]?.[kind==='title'?'title':'body']||{}
  const authored=k=>!custom||type.textOverrides?.[k]
  const value=k=>authored(k)?type[k]:inherited[k]
  const motion=normalizeTextMotion(custom?type.motion||{...inherited.motion,effect:type.effect==='inherit'?inherited.motion?.effect:type.effect==='letters'?'rise':type.effect,duration:type.effect==='inherit'?inherited.motion?.duration:type.duration*1000,delay:type.delay*1000}:type.motion)
  const effect=kind==='image'?(type.effect==='none'||asset?.motion==='none'?'none':'fade'):motion.effect==='auto'?'rise':motion.effect
  if((raw.hidden||type.hidden)&&!editing)return null
  if(kind==='image'&&!asset?.path&&!editing)return null
  if(!custom&&kind!=='image'&&!text&&!editing)return null
  function select(){if(custom)editor.studio?.select(section.id,key);else if(editor.onPublicSelect)editor.onPublicSelect(section.id,key,ref.current);else editor.onSelectLayer?.(key)}
  function start(e,resize=false){
    if(!editing||e.button!==0||textEditing||type.locked||(!resize&&e.detail>1))return
    e.stopPropagation();select()
    const box=ref.current.parentElement.getBoundingClientRect()
    drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,box,resize,next:null}
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e){
    const d=drag.current;if(!d||d.id!==e.pointerId)return
    const dx=(e.clientX-d.x)*100/d.box.width,dy=(e.clientY-d.y)*100/d.box.height
    if(!d.next&&Math.abs(dx)+Math.abs(dy)<.3)return
    d.next=d.resize?{w:Math.max(8,g.w+dx),h:kind==='image'||kind==='shape'?Math.max(3,g.h+dy):g.h}:{x:g.x+dx,y:g.y+dy}
    setPreview(d.next)
  }
  function finish(e,commit){
    const d=drag.current;if(!d||d.id!==e.pointerId)return
    drag.current=null;setPreview(null)
    if(!commit||!d.next)return
    if(custom)editor.studio.patch(section.id,key,autoFrame?{...autoFrame,...d.next}:d.next)
    else if(abs){if(editor.onDirectPatchLayer)editor.onDirectPatchLayer(section.id,key,d.next);else editor.onPatchLayer?.(key,d.next)}
    else {const patch=d.resize?(kind==='image'?{scaleX:d.next.w/base.w,scaleY:d.next.h/base.h}:{widthPct:d.next.w}):{x:(d.next.x-base.x)*100/base.w,y:(d.next.y-base.y)*100/base.h};if(editor.onDirectMoveElement)editor.onDirectMoveElement(section.id,key,{...raw,...patch});else editor.onMoveElement?.(key,{...raw,...patch})}
  }
  function begin(e){if(!editing||kind==='image'||kind==='shape'||type.locked)return;e.stopPropagation();select();if(custom)setInline(true);else if(editor.onDirectStartTextEdit)editor.onDirectStartTextEdit(section.id,key,ref.current);else editor.onEditText?.(key)}
  const p={...g,...preview},Tag=kind==='title'?'h2':kind==='eyebrow'?'small':'p'
  const font=value('font')
  const style={left:pct(p.x),top:pct(p.y),width:pct(p.w),height:kind==='image'||kind==='shape'?pct(p.h):undefined,zIndex:p.z??(kind==='image'?3:10),rotate:(raw.rotation||0)+'deg',opacity:(type.hidden ? .25 : 1)*(raw.opacity??100)/100,fontFamily:font?(custom&&authored('font')?font:sceneFont(font)):undefined,fontSize:value('size')!=null?value('size')+'px':undefined,fontWeight:value('weight'),textAlign:value('align'),color:value('color'),letterSpacing:value('spacing')!=null?value('spacing')+'px':undefined,lineHeight:value('lineHeight'),borderRadius:raw.radius??(kind==='image'?12:undefined),background:custom&&type.fill?type.background:undefined,border:(raw.borderWidth||raw.border)?(raw.borderWidth||raw.border)+'px solid '+(raw.borderColor||'currentColor'):undefined}
  return <div ref={ref} className="dv2-layer" data-kind={kind} data-selected={active||undefined} data-editable={editing||undefined} data-pt-public-selected={!custom&&active?'true':undefined} data-studio-text-id={custom&&isStudioText(kind)?key:undefined} style={style}
    onClick={editing?select:undefined} onDoubleClick={begin} onPointerDown={start} onPointerMove={move} onPointerUp={e=>finish(e,true)} onPointerCancel={e=>finish(e,false)} onLostPointerCapture={e=>finish(e,false)}>
    <div data-dv2-visual="" data-effect={effect} data-direction={motion.direction} data-duration={motion.duration} data-delay={motion.delay} data-distance={motion.distance} data-reverse={type.reverse!==false}>
      {kind==='image'?(src?<img src={src} alt={asset.alt||''} draggable={false} loading={editor.publicPage||item.priority?"eager":"lazy"} fetchPriority={item.priority?"high":"auto"} decoding="async" style={{objectFit:raw.fit||'cover'}}/>:<span>{adminPreview&&editor.onUploadImage?<label>Thêm ảnh<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={e=>{const file=e.target.files?.[0];if(file)editor.onUploadImage(Number(key.slice(6)),file)}}/></label>:'Chưa có ảnh'}</span>):kind==='shape'?null:textEditing?<textarea autoFocus aria-label="Nội dung" defaultValue={text} onPointerDown={e=>e.stopPropagation()} onBlur={e=>{if(custom){editor.studio.patch(section.id,key,{text:e.target.value});setInline(false)}else{editor.onDirectTextChange?.(section.id,key,e.target.value);editor.onDirectTextFinish?.()}}}/>:kind==='button'&&!editing&&safeStudioHref(item.href)?<a href={safeStudioHref(item.href)}>{text}</a>:<Tag>{text||'＋ Thêm nội dung'}</Tag>}
    </div>
    {active&&editing&&!type.locked&&<button className="dv2-resize" type="button" aria-label="Đổi kích thước" onPointerDown={e=>start(e,true)}>↘</button>}
  </div>
}
export default function PortfolioV2({publishedView,instance,profile,device='desktop',urls={},motionPaused=false,template,...editor}){
  const view=publishedView||resolveArtistPortfolio(template,instance,profile)
  const content=instance?.content||{}
  const sections=visiblePortfolioSections(view,content)
  const palette=portfolioPalette(view?.colorPalette)
  const root=useRef(null),[active,setActive]=useState('')
  usePortfolioMotion(root,motionPaused,editor.revealReplayKey)
  const sectionKey=sections.map(s=>s.id).join('|')
  useEffect(()=>{
    const nodes=root.current?.querySelectorAll('.dv2-page')
    if(!nodes?.length||typeof IntersectionObserver==='undefined')return
    const ob=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)setActive(entry.target.id.slice(3))},{rootMargin:'-30% 0px -55% 0px'})
    nodes.forEach(n=>ob.observe(n));return()=>ob.disconnect()
  },[sectionKey])
  return <main ref={root} className="dv2" data-device={device} data-palette={palette.id} data-style={view.style||"editorial"} data-theme={['ice-blue','seafoam-white','silver-white','navy-white','yellow-white'].includes(palette.id)?'light':'dark'} style={{'--dv2-accent':palette.swatches[0],'--dv2-paper':palette.swatches[1]}}>
    <PortfolioBackdrop palette={palette.id} layout={view.ribbonLayout} direction={view.ribbonDirection} motionPaused={motionPaused}/>
    <nav className="dv2-nav" aria-label="Các khu vực Portfolio">{sections.map((s,i)=><a key={s.id} href={'#pt-'+s.id} aria-current={(active||sections[0]?.id)===s.id?'location':undefined} onClick={e=>{e.preventDefault();setActive(s.id);document.getElementById('pt-'+s.id)?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}}><span>{String(i+1).padStart(2,'0')}</span>{s.label||s.title}</a>)}</nav>
    {sections.map((s,i)=>{
      const scene=getScene(content,s,device)
      const items=[...['eyebrow','title','body'].map(id=>({id,text:s[id]||''})),...(s.images||[]).map((asset,j)=>({id:'image:'+j,asset,priority:i===0&&j===0})),...(scene?.notes||[]).map(n=>({id:'note:'+n.id,text:n.text})),...studioElements(content,s.id)]
      const photoCount=items.filter(item=>item.kind==='image'?item.path&&!item[device]?.hidden:item.asset?.path).length
      const auto=galleryOverrides(items,device,s.layout==='mosaic'&&!s.body)
      const firstPhoto=items.find(item=>item.kind==='image'?item.path:item.asset?.path)
      const priorityId=i===0?firstPhoto?.id:undefined
      const links=safeSourceLinks(s.links)
      return <section className="dv2-page" key={s.id} id={'pt-'+s.id} aria-label={s.label||s.title} onClickCapture={editor.onSelectSection?()=>editor.onSelectSection(s.id):undefined} style={scene&&scene.background!=='ribbon-luxury'?{background:SCENE_BACKGROUNDS.find(b=>b.id===scene.background)?.css}:undefined}>
        {items.map(item=><Layer key={item.id} {...{section:s,device,urls,content,scene,editor,photoCount}} item={{...item,priority:item.id===priorityId}} autoFrame={auto[item.id]}/>)}
        {links.length>0&&<div className="dv2-links">{links.map(link=><a key={link} href={link} target="_blank" rel="noopener noreferrer">{link}</a>)}</div>}
      </section>
    })}
    <footer className="dv2-footer">{view?.artistName}</footer>
  </main>
}
