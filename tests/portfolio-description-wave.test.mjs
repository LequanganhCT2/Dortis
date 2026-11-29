import test from 'node:test'
import assert from 'node:assert/strict'
import {createDescriptionWave,WAVE_BATCH} from '../src/features/portfolio/v2/descriptionWave.js'
test('wave covers whole description and all later lines before repeating',()=>{
 let cb=null,active=0,peak=0,seen=[]
 const w=createDescriptionWave({delay:f=>{cb=f;return 1},clearDelay:()=>{cb=null},paused:()=>false,animate:id=>{seen.push(id);active++;peak=Math.max(peak,active);return {cancel(){active--}}}})
 w.start(Array.from({length:31},(_,i)=>i),100)
 for(let i=0;i<6;i++){const run=cb;cb=null;run()}
 assert.deepEqual(seen,Array.from({length:31},(_,i)=>i))
 assert.ok(peak<=WAVE_BATCH)
 w.stop();assert.equal(active,0);assert.equal(cb,null)
})
test('new page cancels old wave; paused tab never creates new animations',()=>{
 let cb=null,paused=false,seen=[]
 const w=createDescriptionWave({delay:f=>{cb=f;return 1},clearDelay:()=>{cb=null},paused:()=>paused,animate:id=>{seen.push(id);return {cancel(){}}}})
 w.start([1,2,3]);cb()
 w.start([8,9]);paused=true;cb();assert.deepEqual(seen,[1,2,3])
 paused=false;cb();assert.deepEqual(seen,[1,2,3,8,9])
 w.stop();assert.equal(cb,null)
})
