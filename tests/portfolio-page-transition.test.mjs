import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createPageTransition,EXIT_MS,HEADER_TIMEOUT_MS} from '../src/features/portfolio/v2/pageTransition.js'
import {sectionIndexAt,createWheelStepper,wheelDestination} from '../src/features/portfolio/v2/pageNavigation.js'
function node(){const attrs=new Map();return {attrs,setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k)}}
function harness(reduced=false,options={}){
 const pages=Array.from({length:6},node),events=[],timers=new Map()
 let y=0,id=0
 const t=createPageTransition({pages:()=>pages,scroll:(top,behavior)=>{events.push(['scroll',top,behavior]);if(behavior==='instant')y=top},position:()=>y,delay:(fn,ms)=>{timers.set(++id,{fn,ms});return id},clearDelay:key=>timers.delete(key),reducedMotion:()=>reduced,...options,onActive:i=>events.push(['active',i]),onReveal:i=>events.push(['reveal',i])})
 return {pages,events,t,timers,setY:v=>{y=v},flush:ms=>{for(const [id,v] of [...timers])if(v.ms===ms){timers.delete(id);v.fn()}}}
}
test('native scroll may skip sections while only the latest exit remains',()=>{
 const h=harness(),{t,pages,events}=h
 t.activate(0);t.activate(3);t.activate(5)
 assert.deepEqual(events,[['reveal',0],['active',0],['reveal',3],['active',3],['reveal',5],['active',5]])
 assert.equal(pages[0].attrs.size,0)
 assert.equal(pages[3].attrs.get('data-page-exit'),'down')
 t.activate(1);assert.equal(pages[3].attrs.size,0)
 assert.equal(pages[5].attrs.get('data-page-exit'),'up')
 h.flush(EXIT_MS);assert.ok(pages.every(p=>p.attrs.size===0))
})
test('rapid wheel steps accumulate against requested destination before any arrival',()=>{
 const h=harness(),{t,events}=h
 t.activate(0)
 for(const steps of [1,1,1,-1]){
  const index=wheelDestination(t.active,t.destination,steps,6)
  t.navigate(index,index*700)
 }
 assert.deepEqual(events.filter(e=>e[0]==='scroll'),[['scroll',700,'smooth'],['scroll',1400,'smooth'],['scroll',2100,'smooth'],['scroll',1400,'smooth']])
 assert.equal(t.destination,2)
 assert.ok(!events.some(e=>e[0]==='reveal'&&e[1]>0))
 h.setY(1395);t.activate(2);assert.equal(t.destination,2)
 h.setY(1400);t.activate(2);assert.equal(t.destination,null)
 assert.deepEqual(events.at(-1),['reveal',2])
})
test('header retargets immediately; intermediate pages do not reveal',()=>{
 const h=harness(),{t,pages,events}=h
 t.activate(0);t.navigate(4,2800)
 assert.deepEqual(events.slice(-2),[['reveal',-1],['scroll',2800,'smooth']])
 t.activate(2);assert.deepEqual(events.at(-1),['active',2])
 t.navigate(5,3500);assert.deepEqual(events.at(-1),['scroll',3500,'smooth'])
 t.activate(3);h.setY(3500);t.activate(5)
 assert.deepEqual(events.slice(-2),[['reveal',5],['active',5]])
 assert.ok(pages.every(p=>p.attrs.size===0));assert.equal(h.timers.size,0)
})
test('wheel notch, fast deltas and trackpad increments never depend on CSS timing',()=>{
 const step=createWheelStepper(),e=deltaY=>({deltaY,deltaX:0,deltaMode:0})
 assert.equal(step(e(100),0),1)
 assert.equal(step(e(120),12),1)
 assert.equal(step(e(360),24),3)
 assert.equal(step(e(-120),30),-1)
 assert.equal(step(e(30),400),0)
 assert.equal(step(e(30),410),0)
 assert.equal(step(e(30),420),1)
 assert.equal(step({deltaY:3,deltaX:0,deltaMode:1},430),1)
 assert.equal(wheelDestination(0,5,2,6),5)
})
test('manual interruption and timeout recover current section',()=>{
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
 assert.deepEqual(h.events.filter(e=>e[0]==='scroll'),[['scroll',2800,'instant']])
 assert.deepEqual(h.events.at(-1),['active',4])
 assert.ok(h.pages.every(p=>p.attrs.size===0))
})
test('footer and short sections resolve the same active index as navigation',()=>{
 assert.equal(sectionIndexAt([0,700,1400],710,1700),1)
 assert.equal(sectionIndexAt([0,700,1400],1300,1300),2)
})
test('desktop wheel steps without a lock; mobile and editor stay native',()=>{
 const read=p=>readFileSync(new URL('../src/features/portfolio/v2/'+p,import.meta.url),'utf8')
 const css=read('section-transition.css'),nav=read('pageNavigation.js'),jsx=read('PortfolioV2.jsx')
 assert.match(css,/440ms/);assert.match(css,/scale\(\.975\)/)
 assert.match(nav,/addEventListener\('wheel',wheel,\{passive:!pageWheel\}\)/)
 assert.match(nav,/wheelDestination\(current,target,steps,sections.length\)/)
 assert.doesNotMatch(nav,/transition.busy|data-page-transition/)
 assert.match(jsx,/pageWheel:revealEnabled&&device==='desktop'/)
 assert.match(jsx,/navigation.current.navigate\(page\)/)
})

test('reversing to original page before the first movement cancels old destination',()=>{
 const h=harness();h.t.activate(0);h.t.navigate(1,700);h.t.navigate(0,0)
 assert.equal(h.t.destination,null)
 assert.deepEqual(h.events.filter(e=>e[0]==='scroll'),[['scroll',700,'smooth'],['scroll',0,'instant']])
 assert.equal(h.timers.size,0)
})

test('skipped intermediate pages never receive an exit or become visible',()=>{
 const h=harness();h.t.activate(0);h.t.navigate(4,2800);h.t.activate(2)
 h.t.navigate(5,3500)
 assert.equal(h.pages[2].attrs.size,0)
 assert.equal(h.pages[0].attrs.size,0)
 assert.ok(!h.events.some(e=>e[0]==='reveal'&&e[1]===2))
 h.setY(3500);h.t.activate(5)
 assert.ok(h.pages.every(p=>p.attrs.size===0))
})

test('desktop exit duration matches the softer CSS fade',()=>{
 const css=readFileSync(new URL('../src/features/portfolio/v2/section-transition.css',import.meta.url),'utf8')
 assert.equal(EXIT_MS,440)
 assert.ok(css.includes('dv2-page-exit-down '+EXIT_MS+'ms'))
 assert.ok(HEADER_TIMEOUT_MS>820)
})

test('only destination reveals near the end of travel and never replays at arrival',()=>{
 const h=harness(false,{arrivalLead:()=>120})
 h.t.activate(0);h.t.navigate(4,2800)
 h.setY(1400);h.t.activate(2)
 assert.ok(!h.events.some(e=>e[0]==='reveal'&&e[1]>0))
 h.setY(2690);h.t.activate(3)
 assert.equal(h.t.destination,4)
 assert.equal(h.events.filter(e=>e[0]==='reveal').at(-1)[1],4)
 h.setY(2800);h.t.activate(4)
 assert.equal(h.t.destination,null)
 assert.equal(h.events.filter(e=>e[0]==='reveal'&&e[1]===4).length,1)
})
test('compact native scrolling isolates sections, but menu navigation has a graceful departure',()=>{
 const h=harness(false,{skipNativeExit:true,arrivalLead:()=>120})
 h.t.activate(0);h.t.activate(1)
 assert.ok(h.pages.every(p=>p.attrs.size===0))
 h.t.navigate(3,2100)
 assert.equal(h.pages[1].attrs.get('data-page-exit'),'down')
 assert.deepEqual(h.events.at(-1),['scroll',2100,'smooth'])
 h.setY(2000);h.t.activate(2)
 assert.ok(h.pages.every(p=>p.attrs.size===0))
 assert.equal(h.events.filter(e=>e[0]==='reveal').at(-1)[1],3)
})

test('scroll geometry is cached between layout changes and SVG pauses without reloading',()=>{
 const read=p=>readFileSync(new URL('../src/features/portfolio/v2/'+p,import.meta.url),'utf8')
 const nav=read('pageNavigation.js'),css=read('silk-motion.css')
 assert.match(nav,/if\(needsMeasure\)measure\(\)/)
 assert.match(nav,/tops=sections.map\(section=>section.getBoundingClientRect\(\).top\+y\)/)
 assert.match(nav,/activePageIndex\(tops,marker\)/)
 assert.match(nav,/new ResizeObserver\(invalidate\)/)
 assert.match(nav,/removeEventListener\('scroll',scrolling\)/)
 assert.match(css,/data-scroll-moving[\s\S]*?animation-play-state:paused!important/)
})
