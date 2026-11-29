import React,{forwardRef,useImperativeHandle,useLayoutEffect,useRef,useState} from 'react'
import styles from './SectionHeader.module.css'
import {headerTheme,headerProgress,headerScrollLeft} from './headerModel.js'

/**
 * Reusable sticky section navigation. No dependency on portfolio layers,
 * artboards, storage or scroll controllers. Items may also be normal links.
 * Consumers can supply activeIndex or update it through the optional ref
 * without re-rendering the surrounding page.
 */
const SectionHeader=forwardRef(function SectionHeader({
 items=[],palette='red-gold',compact=false,activeIndex,initialIndex=0,
 onNavigate,ariaLabel='Điều hướng các khu vực',sticky=true,theme
},ref){
 const [localIndex,setLocalIndex]=useState(initialIndex)
 const index=items.length?Math.min(items.length-1,Math.max(0,activeIndex??localIndex)):-1
 const scroller=useRef(null),activeLink=useRef(null)
 useImperativeHandle(ref,()=>({setActiveIndex:setLocalIndex}),[])
 const activeId=items[index]?.id
 useLayoutEffect(()=>{
  const viewport=scroller.current,link=activeLink.current
  if(!viewport||!link)return
  const outer=viewport.getBoundingClientRect(),inner=link.getBoundingClientRect()
  const left=headerScrollLeft({scrollLeft:viewport.scrollLeft,scrollWidth:viewport.scrollWidth,clientWidth:viewport.clientWidth,outerLeft:outer.left,outerRight:outer.right,innerLeft:inner.left,innerRight:inner.right})
  if(left!==viewport.scrollLeft)viewport.scrollLeft=left
 },[index,activeId,compact,items.length])
 return <header className={styles.root} data-dortis-header="" data-compact={compact?'true':undefined}
  data-sticky={sticky?'true':undefined} style={{...headerTheme(palette),...theme}}>
  <nav className={styles.scroller} ref={scroller} aria-label={ariaLabel}>
   <div className={styles.track}>
    {items.map((item,i)=><a key={item.id} href={item.href} className={styles.link}
     ref={i===index?activeLink:undefined} aria-current={i===index?'location':undefined}
     onClick={event=>onNavigate?.(item,event)}>
     <span className={styles.number} aria-hidden="true">{String(i+1).padStart(2,'0')}</span>
     <span className={styles.label}>{item.label}</span>
    </a>)}
   </div>
  </nav>
  <div className={styles.progressTrack} aria-hidden="true">
   <span className={styles.progress} style={{transform:'scaleX('+headerProgress(index,items.length)+')'}}/>
  </div>
 </header>
})
export default SectionHeader
