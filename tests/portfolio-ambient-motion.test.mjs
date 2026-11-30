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
test('all public desktop images have stable hover hitboxes and reversible visual-only scale',()=>{
 const read=p=>readFileSync(new URL('../src/features/portfolio/v2/'+p,import.meta.url),'utf8')
 const css=read('photo-interaction.css')
 assert.match(read('PortfolioV2.jsx'),/import '\.\/photo-interaction\.css'/)
 assert.match(css,/\(hover:hover\) and \(pointer:fine\) and \(prefers-reduced-motion:no-preference\)/)
 assert.match(css,/data-kind=image\]:not\(\[data-editable\]\)/)
 assert.match(css,/pointer-events:auto/)
 assert.match(css,/> \[data-dv2-visual\]\{\s*pointer-events:none;\s*scale:1;/)
 assert.match(css,/transition:scale 620ms/)
 assert.match(css,/:hover > \[data-dv2-visual\]\{\s*scale:1\.075;/)
 assert.match(css,/transition-duration:420ms/)
 assert.match(css,/z-index:30!important/)
 assert.match(css,/:not\(\[data-scroll-moving\]\)/)
 assert.doesNotMatch(css,/data-ambient-role|object-position:|object-fit:|\btransform:|\bwidth:|\bheight:|\bmargin:|\bpadding:/)
})
