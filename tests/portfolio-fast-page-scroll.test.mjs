import test from 'node:test'
import assert from 'node:assert/strict'
import {pageScrollDuration,pageScrollEase,createFastPageScroll} from '../src/features/portfolio/v2/fastPageScroll.js'
function harness(){
 let y=0,time=0,id=0,finished=0
 const frames=new Map()
 const motion=createFastPageScroll({position:()=>y,write:v=>{y=v},viewport:()=>800,now:()=>time,requestFrame:fn=>{frames.set(++id,fn);return id},cancelFrame:key=>frames.delete(key),onFinish:()=>finished++})
 return {motion,frames,get y(){return y},get finished(){return finished},tick(ms){time+=ms;const pending=[...frames.values()];frames.clear();pending.forEach(fn=>fn(time))}}
}
test('page scroll has gentle bounded durations and no overshoot',()=>{
 assert.equal(pageScrollDuration(800,800),580)
 assert.equal(pageScrollDuration(4800,800),820)
 assert.equal(pageScrollDuration(0,800),440)
 assert.equal(pageScrollEase(0),0);assert.equal(pageScrollEase(1),1)
 assert.equal(pageScrollEase(.5),.5)
 assert.ok(pageScrollEase(.1)<.1);assert.ok(pageScrollEase(.9)>.9)
})
test('single page arrives exactly at requested position in 580ms',()=>{
 const h=harness();h.motion.start(800)
 h.tick(290);assert.equal(h.y,400);assert.equal(h.finished,0)
 h.tick(290);assert.equal(h.y,800);assert.equal(h.finished,1);assert.equal(h.frames.size,0)
})
test('rapid new destinations cancel the old motion and reverse from actual position',()=>{
 const h=harness();h.motion.start(800);h.tick(60)
 const actual=h.y
 h.motion.start(3200);assert.equal(h.y,actual);h.tick(80)
 const next=h.y
 h.motion.start(0);assert.equal(h.y,next);h.tick(820)
 assert.equal(h.y,0);assert.equal(h.finished,1);assert.equal(h.frames.size,0)
})
test('disposal cancels pending frames without changing position',()=>{
 const h=harness();h.motion.start(1600);h.tick(40)
 const before=h.y;h.motion.cancel();h.tick(400)
 assert.equal(h.y,before);assert.equal(h.finished,0);assert.equal(h.frames.size,0)
})

test('smootherstep has a clear slow-fast-slow speed profile',()=>{
 const speed=t=>pageScrollEase(t+.02)-pageScrollEase(t)
 assert.ok(speed(.49)>speed(.08)*5)
 assert.ok(speed(.49)>speed(.9)*5)
 assert.ok(Math.abs(speed(.08)-speed(.9))<1e-12)
})
