import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createPageTransition,EXIT_MS} from '../src/features/portfolio/v2/pageTransition.js'
import {sectionIndexAt} from '../src/features/portfolio/v2/pageNavigation.js'
function node(){const attrs=new Map();return {attrs,setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k)}}
function harness(reduced=false){
 const root=node(),from=node(),to=node(),events=[],timers=new Map(),frames=new Map()
 let y=0,clock=0,id=0
 const t=createPageTransition(root,{scroll:(top,behavior)=>{events.push([top,behavior]);if(behavior==='instant')y=top},position:()=>y,now:()=>clock,requestFrame:fn=>{frames.set(++id,fn);return id},cancelFrame:key=>frames.delete(key),delay:(fn,ms)=>{assert.equal(ms,EXIT_MS);timers.set(++id,fn);return id},clearDelay:key=>timers.delete(key),notify:()=>events.push('arrived'),reducedMotion:()=>reduced})
 function flush(map){const list=[...map.values()];map.clear();list.forEach(fn=>fn())}
 return {root,from,to,t,events,timers,frames,exit:()=>flush(timers),frame:(next,time=0)=>{y=next;clock+=time;flush(frames)}}
}
test('exit runs before native scroll, arrival releases only when target reached',()=>{
 const h=harness(),{t,root,from,to,events}=h
 assert.ok(t.start({from,to,top:800,direction:1}))
 assert.equal(from.attrs.get('data-page-exit'),'down')
 assert.ok(to.attrs.has('data-page-pending'));assert.ok(root.attrs.has('data-page-transition'))
 assert.deepEqual(events,[])
 assert.equal(t.start({from,to,top:1600,direction:1}),false)
 h.exit();assert.deepEqual(events,[[800,'smooth']])
 h.frame(400);assert.ok(t.busy);assert.ok(to.attrs.has('data-page-pending'))
 h.frame(799);assert.equal(t.busy,false);assert.deepEqual(events,[[800,'smooth'],'arrived'])
 assert.equal(root.attrs.size+from.attrs.size+to.attrs.size,0)
})
test('reverse exit, cancellation and reduced motion do not leave content hidden',()=>{
 const h=harness()
 h.t.start({from:h.from,to:h.to,top:800,direction:-1})
 assert.equal(h.from.attrs.get('data-page-exit'),'up')
 h.exit();h.frame(300);h.t.cancel()
 assert.deepEqual(h.events,[[800,'smooth'],[300,'instant'],'arrived'])
 assert.equal(h.root.attrs.size+h.from.attrs.size+h.to.attrs.size,0)
 const a=harness(true);a.t.start({from:a.from,to:a.to,top:800,direction:1})
 assert.deepEqual(a.events,[[800,'instant'],'arrived']);assert.equal(a.t.busy,false)
})
test('footer and short sections resolve the same active index as navigation',()=>{
 assert.equal(sectionIndexAt([0,700,1400],710,1700),1)
 assert.equal(sectionIndexAt([0,700,1400],1300,1300),2)
})
test('reveal is gated throughout exit and scroll and separate from backdrop',()=>{
 const read=p=>readFileSync(new URL('../src/features/portfolio/v2/'+p,import.meta.url),'utf8')
 const css=read('section-transition.css'),nav=read('pageNavigation.js')
 assert.match(css,/260ms/)
 assert.match(css,/scale\(\.86\)/)
 assert.match(nav,/if\(root.hasAttribute\('data-page-transition'\)\)return/)
 assert.doesNotMatch(css,/\.dv2-silk|\.dv2-nav|filter:|will-change/)
 assert.match(read('PortfolioV2.jsx'),/import '\.\/section-transition.css'/)
})
