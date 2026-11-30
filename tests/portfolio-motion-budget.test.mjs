import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {FRAME_TARGET_MS,frameWindow,nextMotionBudget,attachMotionBudget} from '../src/features/portfolio/v2/motionBudget.js'
import {PHOTO_FOCUS_TIMING} from '../src/features/portfolio/v2/photoFocus.js'
test('lightbox responds rapidly with bounded transform and fade durations',()=>{
 assert.deepEqual(PHOTO_FOCUS_TIMING,{open:320,close:280,shadeIn:240,shadeOut:240,hover:70,leave:65,travelGrace:220})
 const read=p=>readFileSync(new URL('../src/features/portfolio/v2/'+p,import.meta.url),'utf8')
 const js=read('photoFocus.js'),css=read('photo-interaction.css')
 assert.match(js,/duration:duration\(PHOTO_FOCUS_TIMING.open\)/)
 assert.match(js,/duration:PHOTO_FOCUS_TIMING.close/)
 assert.match(css,/will-change:transform/)
 assert.doesNotMatch(css,/box-shadow:/)
 assert.ok(js.indexOf('const opacity=win.getComputedStyle(s.shade).opacity')<js.indexOf('s.flight?.cancel();s.fade?.cancel()'))
})
test('60fps budget detects sustained slow frames with hysteresis',()=>{
 const good=frameWindow(Array(60).fill(FRAME_TARGET_MS)),bad=frameWindow(Array(60).fill(33.33))
 assert.equal(good.healthy,true);assert.equal(good.slow,false);assert.equal(bad.slow,true)
 let s={bad:0,good:0,pressure:false}
 s=nextMotionBudget(s,bad);assert.equal(s.pressure,false)
 s=nextMotionBudget(s,bad);assert.equal(s.pressure,true)
 for(let i=0;i<3;i++){s=nextMotionBudget(s,good);assert.equal(s.pressure,true)}
 s=nextMotionBudget(s,good);assert.equal(s.pressure,false)
})
test('motion budget samples display frames and removes all work on disposal',()=>{
 let seq=0;const frames=new Map(),timers=new Map(),attrs=new Set(),events=new Map()
 const win={requestAnimationFrame:f=>{frames.set(++seq,f);return seq},cancelAnimationFrame:id=>frames.delete(id),setTimeout:(f,ms)=>{timers.set(++seq,{f,ms});return seq},clearTimeout:id=>timers.delete(id)}
 const root={setAttribute:k=>attrs.add(k),removeAttribute:k=>attrs.delete(k)}
 const doc={defaultView:win,hidden:false,addEventListener:(k,f)=>events.set(k,f),removeEventListener:k=>events.delete(k)}
 const dispose=attachMotionBudget(root,doc)
 let time=0
 function windowSample(){
  const [id,t]=[...timers.entries()][0];timers.delete(id);t.f()
  for(let i=0;i<=60;i++){const [key,f]=[...frames.entries()][0];frames.delete(key);f(time+=32)}
 }
 windowSample();assert.equal(attrs.size,0)
 windowSample();assert.ok(attrs.has('data-motion-pressure'))
 doc.hidden=true;events.get('visibilitychange')();assert.equal(frames.size+timers.size,0)
 dispose();assert.equal(attrs.size+events.size,0)
})
