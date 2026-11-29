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
 assert.equal(b.styles.get('--dv2-reveal-delay'),'220ms')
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

test('cinematic entrance uses role-specific burst keyframes without changing the original crop',()=>{
 const css=readFileSync(new URL('../src/features/portfolio/v2/section-reveal.css',import.meta.url),'utf8')
 for(const name of ['dv2-title-burst','dv2-nickname-sweep','dv2-subtitle-burst','dv2-photo-enter','dv2-mobile-burst'])assert.ok(css.includes('@keyframes '+name))
 assert.match(css,/scale\(1\.035\)/)
 assert.match(css,/data-device=mobile/)
 assert.doesNotMatch(css,/object-position:|object-fit:|clip-path:|filter:|will-change:/)
})
test('dense sections accelerate later photos while retaining sequential delays',()=>{
 const layers=Array.from({length:9},(_,i)=>layer('image','photo'+i))
 const p=page(layers)
 createSectionReveal({querySelectorAll:()=>[p]}).activate(0)
 assert.deepEqual(layers.map(n=>n.styles.get('--dv2-reveal-delay')),['0ms','220ms','440ms','660ms','880ms','1100ms','1240ms','1380ms','1520ms'])
})

test('initial public render hides every inactive page before JS animation starts',()=>{
 const read=p=>readFileSync(new URL('../src/features/portfolio/v2/'+p,import.meta.url),'utf8')
 const css=read('section-reveal.css'),jsx=read('PortfolioV2.jsx')
 assert.match(css,/\.dv2\[data-reveal-mode=active\] > \.dv2-page:not\(\[data-reveal-active\]\)/)
 assert.match(css,/visibility:hidden;opacity:0;pointer-events:none/)
 assert.doesNotMatch(css,/display:none/)
 assert.match(jsx,/data-reveal-mode=\{revealScope\?'active':undefined\}/)
 assert.match(jsx,/const revealEnabled=revealScope&&!motionPaused/)
})
test('outgoing reveal state is held until exit completes and then fully hidden',()=>{
 const a=layer('title','a'),b=layer('image','b'),c=layer('title','c'),p=page([a,b]),q=page([c])
 const r=createSectionReveal({querySelectorAll:()=>[p,q]})
 r.activate(0);r.activate(-1,true,p)
 assert.ok(p.attrs.has('data-reveal-active'));assert.ok(b.attrs.has('data-reveal-order'))
 assert.ok(!q.attrs.has('data-reveal-active'))
 r.finishExit(p)
 assert.ok(!p.attrs.has('data-reveal-active'));assert.ok(!b.attrs.has('data-reveal-order'))
 r.activate(1)
 assert.ok(q.attrs.has('data-reveal-active'));assert.ok(!p.attrs.has('data-reveal-active'))
 r.clear();assert.ok(!q.attrs.has('data-reveal-active'))
})

test('ambient motion selects only one title, nickname and image and cleans up on departure',()=>{
 const a=layer('title','a'),b=layer('title','b'),c=layer('eyebrow','c'),d=layer('image','d'),e=layer('image','e'),f=layer('body','f'),p=page([a,b,c,d,e,f]),q=page([])
 const r=createSectionReveal({querySelectorAll:()=>[p,q]})
 r.activate(0)
 assert.deepEqual([a,b,c,d,e,f].map(n=>n.attrs.get('data-ambient-role')),['title',undefined,'eyebrow','image',undefined,'description'])
 r.activate(1);assert.ok([a,b,c,d,e,f].every(n=>!n.attrs.has('data-ambient-role')))
})
