import test from 'node:test'
import assert from 'node:assert/strict'
import {defaultFrame,visibleFrame,photoGrid,galleryOverrides} from '../src/features/portfolio/v2/photoLayout.js'
test('legacy Gala Dinner title outside artboard falls back to safe heading',()=>{const base=defaultFrame('title',{layout:'mosaic',body:''},'desktop',4);assert.deepEqual(visibleFrame({...base,y:-69},base),base)})
test('authored partial overlap remains',()=>{const f={x:-3,y:20,w:30,h:40};assert.equal(visibleFrame(f,{}),f)})
test('four identical mobile photo frames form nonoverlapping grid',()=>{const items=Array.from({length:4},(_,i)=>({id:String(i),kind:'image',path:'image'+i,mobile:{x:10,y:32,w:80,h:40}}));const boxes=Object.values(galleryOverrides(items,'mobile',true));assert.equal(boxes.length,4);for(const a of boxes){assert.ok(a.x+a.w<=100&&a.y+a.h<=100);for(const b of boxes)if(a!==b)assert.ok(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y)}assert.equal(items[0].mobile.x,10)})
test('desktop positions and distinct mobile geometry preserved',()=>{const items=[{id:'1',kind:'image',path:'a',mobile:{x:10}},{id:'2',kind:'image',path:'b',mobile:{x:30}}];assert.deepEqual(galleryOverrides(items,'desktop',true),{});assert.deepEqual(galleryOverrides(items,'mobile',true),{})})
test('gallery grid uses actual images and fits artboard',()=>{for(let n=1;n<=10;n++)for(let i=0;i<n;i++){const p=photoGrid(i,n,true,true);assert.ok(p.x+p.w<=100&&p.y+p.h<=100)}})
