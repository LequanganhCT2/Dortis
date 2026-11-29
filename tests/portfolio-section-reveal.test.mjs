import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {orderRevealLayers,createSectionReveal} from '../src/features/portfolio/v2/sectionReveal.js'
function layer(role,id){
 const attrs=new Map(),styles=new Map()
 return {id,dataset:{revealRole:role},attrs,styles,setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k),style:{setProperty:(k,v)=>styles.set(k,v),removeProperty:k=>styles.delete(k)}}
}
function page(layers){
 const attrs=new Map()
 return {attrs,setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k),querySelectorAll:s=>s==='[data-reveal-order]'?layers.filter(n=>n.attrs.has('data-reveal-order')):layers}
}
test('semantic reveal order is main title, nickname, numbered subtitles, text then individual photos',()=>{
 const layers=[layer('image','a'),layer('subtitle10','s10'),layer('body','body'),layer('eyebrow','nick'),layer('title','title'),layer('subtitle2','s2'),layer('image','b')]
 assert.deepEqual(orderRevealLayers(layers).map(n=>n.id),['title','nick','s2','s10','body','a','b'])
})
test('only current section animates, exit cancels it and reentry replays it',()=>{
 const a=layer('title','a'),b=layer('image','b'),c=layer('body','c'),p=page([b,a]),q=page([c])
 const reveal=createSectionReveal({querySelectorAll:()=>[p,q]})
 reveal.activate(0)
 assert.equal(a.styles.get('--dv2-reveal-delay'),'0ms')
 assert.equal(b.styles.get('--dv2-reveal-delay'),'180ms')
 assert.ok(p.attrs.has('data-reveal-active'));assert.ok(!q.attrs.has('data-reveal-active'))
 reveal.activate(1)
 assert.ok(!p.attrs.has('data-reveal-active'));assert.ok(!b.attrs.has('data-reveal-order'))
 assert.ok(q.attrs.has('data-reveal-active'))
 reveal.activate(0)
 assert.ok(p.attrs.has('data-reveal-active'));assert.ok(!q.attrs.has('data-reveal-active'))
 reveal.activate(0,false)
 assert.ok(!p.attrs.has('data-reveal-active'))
})
test('isolated reveal CSS animates visuals only and respects reduced motion',()=>{
 const css=readFileSync(new URL('../src/features/portfolio/v2/section-reveal.css',import.meta.url),'utf8')
 assert.match(css,/\.dv2-page\[data-reveal-active\] > \.dv2-layer\[data-reveal-order\]/)
 assert.match(css,/prefers-reduced-motion/)
 assert.doesNotMatch(css,/\.dv2-silk|\.dv2-nav|filter:|will-change/)
})
