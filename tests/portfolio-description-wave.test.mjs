import test from 'node:test'
import assert from 'node:assert/strict'
import {createDescriptionWave,WAVE_BATCH,WAVE_STAGGER,WAVE_DURATION,waveTiming,waveLoopDelay,WAVE_RUN,collectTextWave,gentleWaveKeyframes} from '../src/features/portfolio/v2/descriptionWave.js'
import {textWaveGroups,textWaveVariation} from '../src/features/portfolio/v2/textMotion.js'
test('all text units are visited in order with 80ms spacing and bounded handles',()=>{
 let cb=null,ms=0,active=0,peak=0,seen=[]
 const w=createDescriptionWave({delay:(f,d)=>{cb=f;ms=d;return 1},clearDelay:()=>{cb=null},paused:()=>false,animate:id=>{seen.push(id);active++;peak=Math.max(peak,active);return {cancel(){active--}}}})
 w.start(Array.from({length:31},(_,i)=>i),100)
 assert.equal(ms,100)
 for(let i=0;i<31;i++){const run=cb;cb=null;run();assert.equal(ms,i===30?waveLoopDelay(31):WAVE_STAGGER)}
 assert.deepEqual(seen,Array.from({length:31},(_,i)=>i))
 assert.equal(WAVE_STAGGER,80);assert.ok(peak<=WAVE_BATCH)
 cb();assert.equal(seen.at(-1),0)
 w.stop();assert.equal(active,0);assert.equal(cb,null)
})
test('new page cancels old wave; paused tab never creates new animations',()=>{
 let cb=null,paused=false,seen=[]
 const w=createDescriptionWave({delay:f=>{cb=f;return 1},clearDelay:()=>{cb=null},paused:()=>paused,animate:id=>{seen.push(id);return {cancel(){}}}})
 w.start([1,2,3]);cb()
 w.start([8,9]);paused=true;cb();assert.deepEqual(seen,[1])
 paused=false;cb();cb();assert.deepEqual(seen,[1,8,9])
 w.stop();assert.equal(cb,null)
})
const units=groups=>groups.flatMap(g=>g.units||[])
const restore=groups=>groups.map(g=>g.space??g.units.map(p=>p.value).join('')).join('')
test('title, nickname and numbered subtitles wave by grapheme even with script fonts',()=>{
 const text='Đỏ Vie\u0323\u0302t 🇻🇳\nNhật'
 for(const role of ['title','eyebrow','subtitle2']){
  const g=textWaveGroups(text,role,'dancing',true)
  assert.equal(restore(g),text)
  assert.ok(units(g).some(p=>p.value==='e\u0323\u0302'))
  assert.ok(units(g).some(p=>p.value==='🇻🇳'))
  assert.ok(units(g).some(p=>p.value==='Đ'))
 }
})
test('long descriptions wave by word throughout and retain whitespace',()=>{
 const text=('Một đoạn mô tả dài dành cho nghệ sĩ.  \n').repeat(20)
 const g=textWaveGroups(text,'body')
 assert.equal(restore(g),text)
 assert.deepEqual(units(g).map(p=>p.value),text.match(/\S+/gu))
})
test('text waves travel along contiguous layers without skipping later descriptions',()=>{
 const layer=(order,words)=>({getAttribute:()=>String(order),querySelectorAll:()=>words})
 const title=layer(0,['T','i']),body=layer(2,['a','b','c','d']),body2=layer(3,['x','y']),body3=layer(4,['z'])
 const page={querySelectorAll:selector=>{assert.match(selector,/data-text-id/);assert.doesNotMatch(selector,/data-ambient-role/);return [body2,body3,body,title]}}
 assert.deepEqual(collectTextWave(page).units,['T','i','a','b','c','d','x','y','z'])
})

test('gentle wave rises quickly and settles slowly without overshoot or early cancellation',()=>{
 const frames=gentleWaveKeyframes()
 assert.equal(WAVE_DURATION,1050)
 assert.equal(WAVE_STAGGER,80)
 assert.equal(frames[0].translate,'0 0')
 assert.equal(frames[1].translate,'0 max(-.065em, -2px)')
 assert.equal(frames[1].offset,.1)
 assert.equal(frames[2].translate,'0 0')
 assert.equal(frames[2].offset,1)
 assert.ok(frames[1].offset*WAVE_DURATION<110)
 assert.ok((1-frames[1].offset)*WAVE_DURATION>900)
 assert.ok(WAVE_BATCH*WAVE_STAGGER>WAVE_DURATION)
})

test('micro stagger is deterministic and subdued for long descriptions',()=>{
 const title=Array.from({length:14},(_,i)=>textWaveVariation(i,'title'))
 const body=Array.from({length:14},(_,i)=>textWaveVariation(i,'body'))
 assert.deepEqual(title.slice(0,7).map(v=>v.offset),title.slice(7).map(v=>v.offset))
 assert.deepEqual(title.slice(0,11).map(v=>v.peak),title.slice(3).map(v=>v.peak))
 assert.deepEqual(title,Array.from({length:14},(_,i)=>textWaveVariation(i,'title')))
 assert.ok(title.some(v=>v.offset<0)&&title.some(v=>v.offset>0))
 assert.ok(title.some(v=>v.peak<1)&&title.some(v=>v.peak>1))
 assert.ok(title.every(v=>Math.abs(v.offset)<=.04&&v.peak>=.98&&v.peak<=1.028))
 assert.ok(body.every(v=>Math.abs(v.offset)<=.022&&v.peak>=.988&&v.peak<=1.016))
})
test('small scale changes share the existing hop timing and return to neutral',()=>{
 for(const peak of [.98,1.028,.988,1.016]){
  const frames=gentleWaveKeyframes(peak)
  assert.equal(frames[0].scale,'1')
  assert.equal(frames[1].scale,String(peak))
  assert.equal(frames[2].scale,'1')
  assert.equal(frames[1].offset,.1)
 }
 assert.equal(gentleWaveKeyframes(99)[1].scale,'1.028')
 assert.equal(gentleWaveKeyframes(-99)[1].scale,'0.98')
 assert.equal(gentleWaveKeyframes('bad')[1].scale,'1')
})

test('long text sweeps in adjacent runs and does not starve additional descriptions',()=>{
 const layer=(order,words)=>({getAttribute:()=>String(order),querySelectorAll:()=>words})
 const first=Array.from({length:WAVE_RUN+4},(_,i)=>'a'+i)
 const second=['b0','b1']
 const page={querySelectorAll:()=>[layer(0,first),layer(1,second)]}
 assert.deepEqual(collectTextWave(page).units,[...first.slice(0,WAVE_RUN),...second,...first.slice(WAVE_RUN)])
})
test('new letters start while previous letters are still moving and long loops have no pause',()=>{
 assert.ok(WAVE_STAGGER<WAVE_DURATION*.1)
 assert.equal(waveLoopDelay(100),WAVE_STAGGER)
 assert.ok(waveLoopDelay(1)>WAVE_DURATION)
 assert.ok((WAVE_BATCH-1)*WAVE_STAGGER>=WAVE_DURATION)
})

test('sparse opening pages sweep more slowly without slowing long descriptions',()=>{
 const sparse=waveTiming(18)
 assert.equal(sparse.stagger,260)
 assert.equal(sparse.duration,1800)
 assert.deepEqual(waveTiming(100),{stagger:80,duration:1050})
 assert.equal(waveTiming(40,true).stagger,160)
 assert.ok(sparse.stagger<sparse.duration)
 assert.equal(waveLoopDelay(18,sparse),sparse.stagger)
 assert.ok((WAVE_BATCH-1)*sparse.stagger>=sparse.duration)
 assert.equal(gentleWaveKeyframes(1,sparse.duration)[1].offset*sparse.duration,105)
})
test('scheduler uses the sparse-page timing and restores normal timing on a long page',()=>{
 let cb,ms,seen=[]
 const w=createDescriptionWave({delay:(f,d)=>{cb=f;ms=d;return 1},clearDelay:()=>{cb=null},paused:()=>false,animate:(id,_delay,duration)=>{seen.push([id,duration]);return {cancel(){}}}})
 w.start(Array.from({length:18},(_,i)=>i),0,true)
 for(let i=0;i<18;i++){cb();assert.equal(ms,260)}
 assert.equal(seen.length,18)
 assert.ok(seen.every((x,i)=>x[0]===i&&x[1]===1800))
 cb();assert.deepEqual(seen.at(-1),[0,1800])
 w.start(Array.from({length:40},(_,i)=>i),0)
 cb();assert.equal(ms,80);assert.deepEqual(seen.at(-1),[0,1050])
 w.stop()
})

test('opening page uses a moderate sweep and other pages retain their existing timings',()=>{
 assert.deepEqual(waveTiming(18,true,true),{stagger:150,duration:1350})
 assert.deepEqual(waveTiming(40,true,true),{stagger:120,duration:1350})
 assert.deepEqual(waveTiming(18,true,false),{stagger:260,duration:1800})
 assert.deepEqual(waveTiming(100,false,true),{stagger:80,duration:1050})
 const opening=waveTiming(18,true,true)
 assert.equal(waveLoopDelay(18,opening),opening.stagger)
 assert.ok((WAVE_BATCH-1)*opening.stagger>=opening.duration)
 assert.ok(Math.abs(gentleWaveKeyframes(1,opening.duration)[1].offset*opening.duration-105)<.001)
})
test('opening timing is used only until the next page is activated',()=>{
 let cb,ms,duration
 const w=createDescriptionWave({delay:(f,d)=>{cb=f;ms=d;return 1},clearDelay:()=>{},paused:()=>false,animate:(_id,_delay,d)=>{duration=d;return {cancel(){}}}})
 const units=Array.from({length:18},(_,i)=>i)
 w.start(units,0,true,true);cb();assert.equal(ms,150);assert.equal(duration,1350)
 w.start(units,0,true,false);cb();assert.equal(ms,260);assert.equal(duration,1800)
 w.start(Array.from({length:50},(_,i)=>i),0);cb();assert.equal(ms,80);assert.equal(duration,1050)
 w.stop()
})
