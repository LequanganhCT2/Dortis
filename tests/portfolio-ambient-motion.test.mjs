import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {attachAmbientVisibility} from '../src/features/portfolio/v2/ambientMotion.js'
test('ambient pauses in hidden tabs and releases the listener on disposal',()=>{
 const attrs=new Set(),listeners=new Map(),root={setAttribute:k=>attrs.add(k),removeAttribute:k=>attrs.delete(k)},doc={hidden:false,addEventListener:(k,v)=>listeners.set(k,v),removeEventListener:k=>listeners.delete(k)}
 const detach=attachAmbientVisibility(root,doc)
 assert.equal(attrs.size,0)
 doc.hidden=true;listeners.get('visibilitychange')();assert.ok(attrs.has('data-ambient-paused'))
 doc.hidden=false;listeners.get('visibilitychange')();assert.equal(attrs.size,0)
 detach();assert.equal(listeners.size,0)
})
test('idle motion is delayed, scoped, pausable and avoids modifying saved crop transforms',()=>{
 const css=readFileSync(new URL('../src/features/portfolio/v2/ambient-motion.css',import.meta.url),'utf8')
 assert.match(css,/1600ms\) infinite/)
 assert.match(css,/data-reveal-active/)
 assert.match(css,/data-page-exit/)
 assert.match(css,/data-ambient-paused/)
 assert.match(css,/prefers-reduced-motion/)
 assert.match(css,/scale:var\(--dv2-photo-peak,1\.03\)/)
 assert.doesNotMatch(css,/object-fit:|object-position:|filter:|will-change:|\.dv2-silk/)
})

test('focal photo uses bounded cinematic zoom, light sweep and theme glow with lighter mobile motion',()=>{
 const css=readFileSync(new URL('../src/features/portfolio/v2/ambient-motion.css',import.meta.url),'utf8')
 assert.match(css,/dv2-ambient-photo 12s/)
 assert.match(css,/dv2-ambient-sheen 16s/)
 assert.match(css,/dv2-photo-glow 8s/)
 assert.match(css,/--dv2-photo-peak:1\.015/)
 assert.match(css,/animation-duration:14s/)
 assert.match(css,/var\(--dv2-paper,#efbd64\)/)
 assert.match(css,/data-scroll-moving/)
 assert.match(css,/animation-play-state:paused!important/)
 assert.doesNotMatch(css,/data-ambient-role=image\] > \[data-dv2-visual\]\{position:relative/)
})
test('public image focus is active-page only and has a separate fixed dark overlay',()=>{
 const read=p=>readFileSync(new URL('../src/features/portfolio/v2/'+p,import.meta.url),'utf8')
 const css=read('photo-interaction.css'),jsx=read('PortfolioV2.jsx'),js=read('photoFocus.js')
 assert.match(jsx,/import '\.\/photo-interaction\.css'/)
 assert.match(jsx,/revealEnabled\?attachPhotoFocus/)
 assert.match(jsx,/data-photo-preview=\{photoPreview\?true:undefined\}/)
 assert.match(css,/data-reveal-active\]:not\(\[data-page-exit\]\)/)
 assert.match(css,/position:fixed;inset:0/)
 assert.match(css,/rgba\(5,5,8,\.92\)/)
 assert.match(css,/data-photo-focused-source/)
 assert.match(js,/doc.body.append\(overlay\)/)
 assert.match(js,/image.currentSrc\|\|image.src/)
 assert.match(js,/e.key==='Escape'/)
 assert.match(js,/layer===blocked/)
 assert.match(js,/removeEventListener\('pointermove',move\)/)
})
