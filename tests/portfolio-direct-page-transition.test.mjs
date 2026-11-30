import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createDirectPageTransition,DIRECT_EXIT_MS,DIRECT_ENTER_MS,DIRECT_TOTAL_MS} from '../src/features/portfolio/v2/directPageTransition.js'
function harness(reduced=false){
 const pages=Array.from({length:8},()=>({attrs:new Set(),setAttribute(k){this.attrs.add(k)},removeAttribute(k){this.attrs.delete(k)}}))
 let y=0,id=0,clock=0
 const timers=new Map(),events=[]
 const t=createDirectPageTransition({pages:()=>pages,scroll:top=>{y=top;events.push(['scroll',top,clock])},position:()=>y,delay:(fn,ms)=>{timers.set(++id,{fn,at:clock+ms});return id},clearDelay:key=>timers.delete(key),reducedMotion:()=>reduced,onPhase:p=>events.push(['phase',p,clock]),onReveal:i=>events.push(['reveal',i,clock]),onActive:i=>events.push(['active',i,clock])})
 function tick(ms){const end=clock+ms;for(;;){const next=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end)break;clock=next[1].at;timers.delete(next[0]);next[1].fn()}clock=end}
 t.activate(0);events.length=0
 return {t,pages,events,timers,tick}
}
test('one-page and seven-page navigation use identical fixed 340ms cuts and one scroll write',()=>{
 for(const index of [1,7]){
  const h=harness();h.t.navigate(index,index*800)
  h.tick(DIRECT_EXIT_MS-1);assert.equal(h.events.filter(e=>e[0]==='scroll').length,0)
  h.tick(1);assert.deepEqual(h.events.filter(e=>e[0]==='scroll'),[['scroll',index*800,DIRECT_EXIT_MS]])
  assert.deepEqual(h.events.filter(e=>e[0]==='reveal'),[['reveal',index,DIRECT_EXIT_MS]])
  h.tick(DIRECT_ENTER_MS);assert.deepEqual(h.events.at(-1),['phase',null,DIRECT_TOTAL_MS])
  assert.equal(h.timers.size,0)
 }
 assert.equal(DIRECT_TOTAL_MS,340)
})
test('rapid multi-page requests coalesce without restarting the departure or showing intermediate pages',()=>{
 const h=harness();h.t.navigate(1,800);h.tick(25);h.t.navigate(3,2400);h.tick(25);h.t.navigate(6,4800)
 h.t.activate(2);h.tick(60)
 assert.deepEqual(h.events.filter(e=>e[0]==='scroll'),[['scroll',4800,110]])
 assert.deepEqual(h.events.filter(e=>e[0]==='reveal'),[['reveal',6,110]])
 assert.equal(h.t.destination,null)
 assert.ok(h.pages[6].attrs.has('data-direct-arrival'))
 h.tick(230);h.t.activate(7);assert.ok(!h.pages[6].attrs.has('data-direct-arrival'))
})
test('native scrolling, reversal, reduced motion and disposal leave no pending cut',()=>{
 const h=harness();h.t.navigate(4,3200);h.tick(40);h.t.navigate(0,0);h.tick(500)
 assert.equal(h.events.filter(e=>e[0]==='scroll').length,0)
 h.t.navigate(3,2400);h.t.interrupt();h.tick(500);h.t.activate(2)
 assert.equal(h.t.active,2);assert.equal(h.timers.size,0)
 h.t.navigate(6,4800);h.t.clear();assert.equal(h.timers.size,0)
 const reduced=harness(true);reduced.t.navigate(7,5600)
 assert.deepEqual(reduced.events.filter(e=>e[0]==='scroll'),[['scroll',5600,0]])
 assert.equal(reduced.timers.size,0)
})
test('production navigation has no per-frame page scroll and veil timing matches controller',()=>{
 const read=p=>readFileSync(new URL('../src/features/portfolio/v2/'+p,import.meta.url),'utf8')
 const nav=read('pageNavigation.js'),css=read('direct-page-transition.css'),jsx=read('PortfolioV2.jsx')
 assert.match(nav,/createDirectPageTransition\(/)
 assert.doesNotMatch(nav,/createFastPageScroll|motion.start\(/)
 assert.match(css,new RegExp('opacity '+DIRECT_EXIT_MS+'ms'))
 assert.match(css,new RegExp('opacity '+DIRECT_ENTER_MS+'ms'))
 assert.match(css,/data-direct-arrival/)
 assert.match(css,/animation:none!important/)
 assert.match(jsx,/className="dv2-direct-veil"/)
})
