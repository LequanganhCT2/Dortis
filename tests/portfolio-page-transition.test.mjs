import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createPageTransition,EXIT_MS,HEADER_TIMEOUT_MS} from '../src/features/portfolio/v2/pageTransition.js'
import {sectionIndexAt} from '../src/features/portfolio/v2/pageNavigation.js'
function node(){const attrs=new Map();return {attrs,setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k)}}
function harness(reduced=false){
 const pages=Array.from({length:6},node),events=[],timers=new Map()
 let y=0,id=0
 const t=createPageTransition({pages:()=>pages,scroll:(top,behavior)=>events.push(['scroll',top,behavior]),position:()=>y,delay:(fn,ms)=>{timers.set(++id,{fn,ms});return id},clearDelay:key=>timers.delete(key),reducedMotion:()=>reduced,onActive:i=>events.push(['active',i]),onReveal:i=>events.push(['reveal',i])})
 return {pages,events,t,timers,setY:v=>{y=v},flush:ms=>{for(const [id,v] of [...timers])if(v.ms===ms){timers.delete(id);v.fn()}}}
}
test('native scroll may skip any number of sections with no timer gate',()=>{
 const h=harness(),{t,pages,events}=h
 t.activate(0);t.activate(3);t.activate(5)
 assert.deepEqual(events,[['reveal',0],['active',0],['reveal',3],['active',3],['reveal',5],['active',5]])
 assert.equal(pages[0].attrs.size,0)
 assert.equal(pages[3].attrs.get('data-page-exit'),'down')
 t.activate(1);assert.equal(pages[3].attrs.size,0)
 assert.equal(pages[5].attrs.get('data-page-exit'),'up')
 h.flush(EXIT_MS);assert.ok(pages.every(p=>p.attrs.size===0))
})
test('header scroll starts immediately and latest destination replaces prior one',()=>{
 const h=harness(),{t,pages,events}=h
 t.activate(0);t.navigate(4,2800)
 assert.deepEqual(events.slice(-2),[['reveal',-1],['scroll',2800,'smooth']])
 t.activate(2);assert.deepEqual(events.at(-1),['active',2])
 t.navigate(5,3500);assert.deepEqual(events.at(-1),['scroll',3500,'smooth'])
 t.activate(3);t.activate(5)
 assert.deepEqual(events.slice(-2),[['reveal',5],['active',5]])
 assert.ok(pages.every(p=>p.attrs.size===0));assert.equal(h.timers.size,0)
})
test('wheel interruption and timeout recover current section without waiting',()=>{
 const h=harness(),{t,events}=h
 t.activate(0);t.navigate(4,2800);t.activate(1);h.setY(840);t.interrupt()
 assert.deepEqual(events.slice(-2),[['scroll',840,'instant'],['reveal',1]])
 t.activate(3);assert.deepEqual(events.slice(-2),[['reveal',3],['active',3]])
 t.navigate(5,3500);h.flush(HEADER_TIMEOUT_MS)
 assert.deepEqual(events.at(-1),['reveal',3])
 assert.ok(h.pages.every(p=>p.attrs.size===0))
})
test('reduced motion navigates instantly without exit animation',()=>{
 const h=harness(true);h.t.activate(0);h.t.navigate(4,2800);h.t.activate(4)
 assert.deepEqual(h.events,[['reveal',0],['active',0],['scroll',2800,'instant'],['reveal',4],['active',4]])
 assert.ok(h.pages.every(p=>p.attrs.size===0))
})
test('footer and short sections resolve the same active index as navigation',()=>{
 assert.equal(sectionIndexAt([0,700,1400],710,1700),1)
 assert.equal(sectionIndexAt([0,700,1400],1300,1300),2)
})
test('native wheel remains passive and header uses same section controller',()=>{
 const read=p=>readFileSync(new URL('../src/features/portfolio/v2/'+p,import.meta.url),'utf8')
 const css=read('section-transition.css'),nav=read('pageNavigation.js'),jsx=read('PortfolioV2.jsx')
 assert.match(css,/260ms/);assert.match(css,/scale\(\.86\)/)
 assert.match(nav,/addEventListener\('wheel',interrupt,\{passive:true\}\)/)
 assert.doesNotMatch(nav,/preventDefault\(|passive:false|data-page-transition|attachPageWheel/)
 assert.doesNotMatch(css,/data-page-pending|\.dv2-silk|\.dv2-nav|filter:|will-change/)
 assert.match(jsx,/navigation.current.navigate\(page\)/)
 assert.match(jsx,/import '\.\/section-transition.css'/)
})
