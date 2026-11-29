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
 assert.match(css,/scale:1\.022/)
 assert.doesNotMatch(css,/object-fit:|object-position:|filter:|will-change:|\.dv2-silk/)
})
