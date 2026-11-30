import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {getScene,SCENE_BACKGROUNDS} from '../templates/sectionDesign.js'
import {studioElements,resolveStudioLayout,isStudioText,safeStudioHref} from '../templates/studioModel.js'
import {portfolioPalette,visiblePortfolioSections} from './portfolioDomain.js'
import {resolveArtistPortfolio} from '../templates/resolvedPortfolio.js'
import {safeSourceLinks} from '../templates/PortfolioSourceLinks.jsx'
import PortfolioBackdrop from './PortfolioBackdrop.jsx'
import {mediaLoadingPolicy} from './publicMediaCache.js'
import {mobileLayerStyle,coordinateHeight} from './mobileLayout.js'
import {defaultFrame,visibleFrame,galleryOverrides,adaptiveMobileGallery} from './photoLayout.js'
import {frameKey,defaultImageFrame,resizeFrame,moveFrame,panFrame,geometryForItem,frameForItem} from './imageFrameModel.js'
import {normalizeTextDesign,textDesignStyle} from './textDesign.js'
import {layerRole} from './textRoles.js'
import AnimatedText from './AnimatedText.jsx'
import Snowfall from './Snowfall.jsx'
import {matchingRender} from './imageRenderModel.js'
import {isLayerDeleted} from './layerDeletion.js'
import {attachFreeNavigation,jumpToPage} from './pageNavigation.js'
import SectionHeader from '../../../shared/ui/section-header/SectionHeader.jsx'
import {createSectionReveal} from './sectionReveal.js'
import {attachAmbientVisibility} from './ambientMotion.js'
import {attachDescriptionWave} from './descriptionWave.js'
import './portfolio-v2.css'
import './section-reveal.css'
import './section-transition.css'
import './text-motion.css'
import './ambient-motion.css'
import './description-motion.css'
import './snowfall.css'
import './image-frame.css'
import './photo-interaction.css'
import {attachPhotoFocus} from './photoFocus.js'
import {attachMotionBudget} from './motionBudget.js'
import './motion-budget.css'
import {compactLayoutMode,compactTextStyle,compactOrder} from './responsiveLayout.js'
import './responsive-layout.css'
import './direct-page-transition.css'

const pct=v=>Number(v||0)+'%'
function Layer({item,section,device,urls,content,scene,editor,photoCount,autoFrame,autoResponsive=false,singlePhoto=false,identityPart}){
  const custom=Boolean(item.kind),key=item.id,kind=custom?item.kind:key.startsWith('image:')?'image':key==='title'?'title':key==='eyebrow'?'eyebrow':'body'
  const sourceDevice=autoResponsive?'desktop':device
  const raw=custom?item[sourceDevice]||{}:scene?.layers?.[key]||content.positions?.[section.id]?.[sourceDevice]?.[key]||{}
  const type=custom?resolveStudioLayout(raw,kind,sourceDevice):scene?.layers?.[key]||content.typography?.[section.id]?.[sourceDevice]?.[key]||{}
  const abs=custom||Boolean(scene),base=defaultFrame(key,section,sourceDevice,photoCount)
  let g=abs?{...base,...raw}:{...base,x:base.x+base.w*(raw.x||0)/100,y:base.y+base.h*(raw.y||0)/100,w:raw.widthPct??base.w*(raw.scaleX||1),h:base.h*(raw.scaleY||1)}
  if(custom)Object.assign(g,type)
  else if(Number.isFinite(raw.z))g.z=raw.z
  if(!abs)g=visibleFrame(g,base)
  if(autoFrame)g={...g,...autoFrame}
  const ref=useRef(null),drag=useRef(null),[preview,setPreview]=useState(null),[inline,setInline]=useState(false),[cropMode,setCropMode]=useState(false)
  const active=custom?editor.studio?.selection?.sectionId===section.id&&editor.studio?.selection?.id===key:(editor.publicSelection?.sectionId===section.id&&editor.publicSelection?.layerId===key)||(editor.editSectionId===section.id&&editor.selectedLayer===key)
  const adminPreview=editor.editSectionId===section.id
  const editing=!autoResponsive&&(custom?Boolean(editor.studio):Boolean(editor.onPublicSelect)||adminPreview)
  const textEditing=custom?inline&&editing:editor.editingText?.sectionId===section.id&&editor.editingText?.layerId===key
  useEffect(()=>{if(!active||!editing){setInline(false);setCropMode(false)}},[active,editing])
  const text=custom?item.text||'':item.text
  const asset=custom?item:item.asset
  const originalSrc=urls[asset?.path]
  if((raw.hidden||type.hidden)&&!editing)return null
  if(kind==='image'&&!asset?.path&&!editing)return null
  if(!custom&&kind!=='image'&&!text&&!editing)return null
  function select(){if(custom)editor.studio?.select(section.id,key);else if(editor.onPublicSelect)editor.onPublicSelect(section.id,key,ref.current);else editor.onSelectLayer?.(key)}
  const framed=kind==='image'
  const textLayer=kind!=='image'&&kind!=='shape'
  const record=editor.frameRecords?.[frameKey(section.id,key,sourceDevice)]
  const textDesign=textLayer&&record?.kind==='text'?record:null
  const textEditingCSS=textLayer&&editing&&Boolean(editor.onFramePatch)
  const frame=framed?(autoResponsive?frameForItem(content,section,item,'desktop',editor.frameRecords):((record?.kind!=='text'&&record)||defaultImageFrame(g,device))):null
  const frameEditing=framed&&editing&&Boolean(editor.onFramePatch)
  const rendered=framed&&!editing?matchingRender(editor.renderedImages,section.id,key,sourceDevice,asset?.path,frame):null
  const optimizedSrc=rendered&&urls[rendered.path]
  const src=optimizedSrc||originalSrc
  function start(e,resize=false){
    if(!editing||e.button!==0||e.target.closest('input,textarea,select,label')||textEditing||(!framed&&type.locked)||(!resize&&e.detail>1))return
    e.stopPropagation();select()
    if((framed&&!frameEditing||textLayer&&!textEditingCSS)&&editor.publicPage)return
    const rect=ref.current.parentElement.getBoundingClientRect()
    const box={width:rect.width,height:coordinateHeight(device,rect.width,rect.height)}
    if(frameEditing){
      const image=ref.current.querySelector('img'),cropBox=ref.current.getBoundingClientRect()
      const mode=resize===true?'resize':resize==='frame'?'move':(cropMode||e.altKey)&&image?.naturalWidth?'pan':'move'
      drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,box,mode,frame,cropBox,image:{width:image?.naturalWidth||1,height:image?.naturalHeight||1},next:null}
      e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();return
    }
    if(textEditingCSS){drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,box,resize,textDesign:normalizeTextDesign(textDesign||{x:g.x,y:g.y,w:g.w}),next:null};e.currentTarget.setPointerCapture(e.pointerId);return}
    drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,box,resize,next:null}
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e){
    const d=drag.current;if(!d||d.id!==e.pointerId)return
    const dx=(e.clientX-d.x)*100/d.box.width,dy=(e.clientY-d.y)*100/d.box.height
    if(!d.next&&Math.abs(dx)+Math.abs(dy)<.15)return
    if(device==='mobile')ref.current?.setAttribute('data-dv2-dragging','')
    if(d.frame){d.next=d.mode==='pan'?panFrame(d.frame,e.clientX-d.x,e.clientY-d.y,d.cropBox,d.image,device):d.mode==='resize'?resizeFrame(d.frame,dx,dy,device):moveFrame(d.frame,dx,dy,device);setPreview(d.next);return}
    if(d.textDesign){d.next=normalizeTextDesign({...d.textDesign,...(d.resize?{w:d.textDesign.w+dx}:{x:d.textDesign.x+dx,y:d.textDesign.y+dy})});setPreview(d.next);return}
    d.next=d.resize?{w:Math.max(8,g.w+dx),h:kind==='image'||kind==='shape'?Math.max(3,g.h+dy):g.h}:{x:g.x+dx,y:g.y+dy}
    setPreview(d.next)
  }
  function finish(e,commit){
    const d=drag.current;if(!d||d.id!==e.pointerId)return
    drag.current=null;setPreview(null)
    if(ref.current?.hasAttribute('data-dv2-dragging')){ref.current.removeAttribute('data-dv2-dragging');ref.current.dispatchEvent(new Event('dv2-layout-commit',{bubbles:true}))}
    if(!commit||!d.next)return
    if(d.frame||d.textDesign){editor.onFramePatch?.(section.id,key,device,d.next);return}
    if(custom)editor.studio.patch(section.id,key,autoFrame?{...autoFrame,...d.next}:d.next)
    else if(abs){if(editor.onDirectPatchLayer)editor.onDirectPatchLayer(section.id,key,d.next);else editor.onPatchLayer?.(key,d.next)}
    else {const patch=d.resize?(kind==='image'?{scaleX:d.next.w/base.w,scaleY:d.next.h/base.h}:{widthPct:d.next.w}):{x:(d.next.x-base.x)*100/base.w,y:(d.next.y-base.y)*100/base.h};if(editor.onDirectMoveElement)editor.onDirectMoveElement(section.id,key,{...raw,...patch});else editor.onMoveElement?.(key,{...raw,...patch})}
  }
  function begin(e){if(!editing||kind==='image'||kind==='shape'||type.locked)return;e.stopPropagation();select();if(custom)setInline(true);else if(editor.onDirectStartTextEdit)editor.onDirectStartTextEdit(section.id,key,ref.current);else editor.onEditText?.(key)}
  const p={...(frame||textDesign||g),...preview},Tag=kind==='title'?'h2':kind==='eyebrow'?'small':'p'
  // Keep layout coordinates and content only. Saved decorative styles remain in the document.
  const style={left:pct(p.x),top:pct(p.y),width:pct(p.w),height:kind==='image'||kind==='shape'?pct(p.h):undefined,zIndex:g.z??(kind==='image'?3:10),opacity:(raw.hidden||type.hidden)&&editing ? .25 : undefined,...(kind==='shape'?{background:type.fill?type.background:undefined}: {})}
  if(frame){
    for(const [cssKey,key] of [['left','x'],['top','y'],['width','w'],['height','h']])style[cssKey]=preview?pct(p[key]):'var(--df-'+key+','+pct(p[key])+')'
    style.zIndex=g.z??3
  }
  if(device==='mobile')Object.assign(style,mobileLayerStyle(p,kind))
  const role=layerRole(item,section.id,editor.frameRecords)||'body'
  if(autoResponsive)Object.assign(style,{left:'auto',top:'auto',marginLeft:0,marginTop:0,width:undefined,height:kind==='shape'?'12px':undefined,aspectRatio:frame?String(frame.ratio):undefined,zIndex:undefined})
  const textStyle=autoResponsive?compactTextStyle(textDesign,role,item.textRole==='eyebrow'):textDesignStyle(textDesign)
  const animateText=Boolean(textLayer&&text&&!editing&&editor.publicPage&&!editor.studioActive&&!editor.studio&&!editor.onPublicSelect)
  const textContent=animateText?<AnimatedText text={text} role={role} font={textDesign?.font} scriptNickname={item.textRole==='eyebrow'&&role==='eyebrow'}/>:text
  const crop=optimizedSrc?{objectFit:'fill',transform:'none'}:autoResponsive&&frame?{objectFit:'cover',objectPosition:pct(p.cropX)+' '+pct(p.cropY),transform:p.zoom===1?'none':'scale('+p.zoom+')',transformOrigin:pct(p.cropX)+' '+pct(p.cropY)}:frame?{objectFit:'cover',objectPosition:preview?pct(p.cropX)+' '+pct(p.cropY):'var(--df-cropX,'+pct(p.cropX)+') var(--df-cropY,'+pct(p.cropY)+')',transform:p.zoom===1?'none':preview?'scale('+p.zoom+')':'scale(var(--df-zoom,'+p.zoom+'))',transformOrigin:preview?pct(p.cropX)+' '+pct(p.cropY):'var(--df-cropX,'+pct(p.cropX)+') var(--df-cropY,'+pct(p.cropY)+')'}:undefined
  const photoPreview=Boolean(framed&&src&&!editing&&editor.publicPage&&!editor.studioActive&&!editor.studio&&!editor.onPublicSelect)
  return <div ref={ref} className="dv2-layer" data-photo-preview={photoPreview?true:undefined} role={photoPreview?'button':undefined} tabIndex={photoPreview?0:undefined} aria-label={photoPreview?'Xem ảnh lớn'+(asset.alt?' · '+asset.alt:''):undefined} data-reveal-role={!editing&&kind!=='shape'&&(kind==='image'?Boolean(src):Boolean(text))?layerRole(item,section.id,editor.frameRecords)||'body':undefined} data-script-nickname={textLayer&&item.textRole==='eyebrow'&&layerRole(item,section.id,editor.frameRecords)==='eyebrow'?true:undefined} data-text-section={textLayer?section.id:undefined} data-text-id={textLayer?key:undefined} data-frame-section={frame?section.id:undefined} data-frame-id={frame?key:undefined} data-frame-crop={frameEditing&&cropMode?true:undefined} data-kind={kind} data-identity-part={autoResponsive?identityPart:undefined} data-single-photo={autoResponsive&&singlePhoto?true:undefined} data-selected={active||undefined} data-editable={editing||undefined} data-pt-public-selected={!custom&&active?'true':undefined} data-studio-text-id={custom&&isStudioText(kind)?key:undefined} style={style}
    onClick={editing?select:undefined} onDoubleClick={editing?begin:undefined} onPointerDown={editing?start:undefined} onPointerMove={editing?move:undefined} onPointerUp={editing?e=>finish(e,true):undefined} onPointerCancel={editing?e=>finish(e,false):undefined} onLostPointerCapture={editing?e=>finish(e,false):undefined}>
    <div data-dv2-visual="">
      {kind==='image'?(src?<img src={src} alt={asset.alt||''} draggable={false} loading={item.loading||"lazy"} fetchPriority={item.priority?"high":item.fetchPriority||"auto"} decoding="async" style={crop}/>:<span>{adminPreview&&editor.onUploadImage?<label>Thêm ảnh<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={e=>{const file=e.target.files?.[0];if(file)editor.onUploadImage(Number(key.slice(6)),file)}}/></label>:'Chưa có ảnh'}</span>):kind==='shape'?null:textEditing?<textarea autoFocus aria-label="Nội dung" defaultValue={text} onPointerDown={e=>e.stopPropagation()} onBlur={e=>{if(custom){editor.studio.patch(section.id,key,{text:e.target.value});setInline(false)}else{editor.onDirectTextChange?.(section.id,key,e.target.value);editor.onDirectTextFinish?.()}}}/>:kind==='button'&&!editing&&safeStudioHref(item.href)?<a href={safeStudioHref(item.href)} style={textStyle}>{textContent}</a>:<Tag style={textStyle}>{textContent||'＋ Thêm nội dung'}</Tag>}
    </div>
    {active&&editing&&!textEditing&&editor.onDeleteLayer&&<button type="button" className="dv2-layer-delete" aria-label="Xóa layer đang chọn" title="Xóa layer khỏi Portfolio" disabled={editor.layerDeleteBusy}
      onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onDoubleClick={e=>e.stopPropagation()}
      onClick={e=>{e.stopPropagation();if(!editor.layerDeleteBusy&&window.confirm('Xóa layer này khỏi Portfolio? Dữ liệu gốc được giữ nguyên.'))editor.onDeleteLayer(section.id,{id:key,kind,custom})}}>
      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2M5 6l1 14h12l1-14M10 10v6M14 10v6"/></svg>
    </button>}
    {active&&frameEditing&&<button type="button" className="dv2-frame-crop-toggle" aria-pressed={cropMode} aria-label={cropMode?'Thoát căn ảnh':'Căn ảnh trong khung'} title={cropMode?'Thoát căn ảnh':'Căn ảnh trong khung'} onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onDoubleClick={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();setCropMode(v=>!v)}}><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3v15h15M3 6h15v15"/></svg></button>}
    {active&&frameEditing&&<button type="button" className="dv2-frame-move" aria-label="Di chuyển khung ảnh" onPointerDown={e=>start(e,'frame')}>✥</button>}
    {active&&editing&&(framed?(frameEditing||!editor.publicPage):!type.locked)&&<button className="dv2-resize" type="button" aria-label="Đổi kích thước" onPointerDown={e=>start(e,true)}>↘</button>}
  </div>
}
export default function PortfolioV2({publishedView,instance,profile,device='desktop',compactVariant='mobile',urls={},motionPaused=false,template,...editor}){
  const view=publishedView||resolveArtistPortfolio(template,instance,profile)
  const content=instance?.content||{}
  const sections=visiblePortfolioSections(view,content)
  const palette=portfolioPalette(view?.colorPalette)
  const root=useRef(null),header=useRef(null),navigation=useRef(null)
  const sectionKey=sections.map(s=>s.id).join('|')
  const linkedIndex=sections.findIndex(s=>window.location.hash==='#pt-'+s.id)
  const revealScope=Boolean(editor.publicPage&&!editor.studioActive&&!editor.studio&&!editor.onPublicSelect)
  const revealEnabled=revealScope&&!motionPaused
  const autoResponsive=device==='mobile'&&compactLayoutMode(editor.frameRecords)==='auto'&&Boolean(editor.publicPage)
  useLayoutEffect(()=>{
    if(!root.current)return
    const reveal=createSectionReveal(root.current)
    const detachAmbient=attachAmbientVisibility(root.current,document)
    const detachPhoto=revealEnabled?attachPhotoFocus(root.current,document):()=>{}
    const detachBudget=revealEnabled?attachMotionBudget(root.current,document):()=>{}
    const descriptionWave=attachDescriptionWave(root.current,document)
    const controller=attachFreeNavigation(root.current,{
      enabled:revealEnabled,
      pageWheel:revealEnabled&&device==='desktop',
      isolatedPages:autoResponsive&&revealEnabled,
      onActive:index=>header.current?.setActiveIndex(index),
      onReveal:(index,outgoing)=>{reveal.activate(index,revealEnabled,outgoing);descriptionWave.activate(index,revealEnabled)}
    })
    navigation.current=controller
    return()=>{navigation.current=null;controller.dispose();reveal.clear();descriptionWave.dispose();detachPhoto();detachBudget();detachAmbient()}
  },[sectionKey,device,revealEnabled,autoResponsive])
  return <main ref={root} className="dv2" data-reveal-mode={revealScope?'active':undefined} data-device={device} data-responsive={autoResponsive?"auto":undefined} data-compact-variant={device==="mobile"?compactVariant:undefined} data-palette={palette.id} data-style={view.style||"editorial"} data-theme={['ice-blue','seafoam-white','silver-white','navy-white','yellow-white'].includes(palette.id)?'light':'dark'} style={{'--dv2-accent':palette.swatches[0],'--dv2-paper':palette.swatches[1]}}>
    <PortfolioBackdrop palette={palette.id} layout={view.ribbonLayout} direction={view.ribbonDirection} onReady={editor.onBackdropReady} motionPaused={motionPaused||Boolean(editor.studioActive)} device={device} svgMotion={revealScope&&device==='desktop'}/>
    <SectionHeader ref={header} palette={palette.id} compact={device==='mobile'} initialIndex={Math.max(0,linkedIndex)}
      ariaLabel="Các khu vực Portfolio" items={sections.map(s=>({id:s.id,href:'#pt-'+s.id,label:s.label||s.title||s.id}))}
      onNavigate={(item,event)=>{event.preventDefault();const page=document.getElementById('pt-'+item.id);if(navigation.current)navigation.current.navigate(page);else jumpToPage(root.current,page)}}/>

    {sections.map((s,i)=>{
      const scene=getScene(content,s,autoResponsive?'desktop':device)
      const items=[...['eyebrow','title','body'].map(id=>({id,text:s[id]||''})),...(s.images||[]).map((asset,j)=>({id:'image:'+j,asset,priority:i===0&&j===0})),...(scene?.notes||[]).map(n=>({id:'note:'+n.id,text:n.text})),...studioElements(content,s.id)].filter(item=>!isLayerDeleted(content,s.id,item.id))
      const photoCount=items.filter(item=>item.kind==='image'?item.path&&!item[device]?.hidden:item.asset?.path).length
      const auto=!autoResponsive&&device==='mobile'?adaptiveMobileGallery(items,s,editor.frameRecords,content):galleryOverrides(items,device,s.layout==='mosaic'&&!s.body)
      const ordered=autoResponsive?compactOrder(items.filter(item=>{
        const role=layerRole(item,s.id,editor.frameRecords)||'body'
        const raw=item.kind?item.desktop||{}:scene?.layers?.[item.id]||content.positions?.[s.id]?.desktop?.[item.id]||{}
        return !raw.hidden&&(role==='image'?Boolean(item.kind?item.path:item.asset?.path):role==='shape'||Boolean(String(item.text||'').trim()))
      }).map(item=>{
        const role=layerRole(item,s.id,editor.frameRecords)||'body'
        const g=editor.frameRecords?.[frameKey(s.id,item.id,'desktop')]||geometryForItem(content,s,item,'desktop',editor.frameRecords)
        return {item,role,x:g.x,y:g.y}
      })) :items.map(item=>({item}))
      const firstPhoto=items.find(item=>item.kind==='image'?item.path:item.asset?.path)
      const priorityId=i===(linkedIndex>=0?linkedIndex:0)?firstPhoto?.id:undefined
      const media=mediaLoadingPolicy(i,linkedIndex)
      const links=safeSourceLinks(s.links)
      return <section className="dv2-page" key={s.id} id={'pt-'+s.id} aria-label={s.label||s.title} onClickCapture={editor.onSelectSection?()=>editor.onSelectSection(s.id):undefined} style={scene&&scene.background!=='ribbon-luxury'?{background:SCENE_BACKGROUNDS.find(b=>b.id===scene.background)?.css}:undefined}>
        {ordered.map(({item,singlePhoto,identityPart})=><Layer key={item.id} {...{section:s,device,urls,content,scene,editor,photoCount,autoResponsive,singlePhoto,identityPart}} item={{...item,priority:item.id===priorityId,loading:media.loading,fetchPriority:media.priority}} autoFrame={autoResponsive?undefined:auto[item.id]}/>)}
        {revealScope&&<Snowfall/>}
        {links.length>0&&<div className="dv2-links">{links.map(link=><a key={link} href={link} target="_blank" rel="noopener noreferrer">{link}</a>)}</div>}
      </section>
    })}
    {revealScope&&<div className="dv2-direct-veil" aria-hidden="true"/>}
    <footer className="dv2-footer">{view?.artistName}</footer>
  </main>
}
