import test from 'node:test'
import assert from 'node:assert/strict'
import {preloadPortfolioImages} from '../src/features/portfolio/v2/preloadPortfolioImages.js'
test('preload deduplicates and limits simultaneous image preparation',async()=>{
 let active=0,max=0;const events=[],urls=['a','b','a','c','d','e']
 const result=await preloadPortfolioImages(urls,{concurrency:2,onProgress:p=>events.push(p.completed),load:async()=>{active++;max=Math.max(max,active);await Promise.resolve();active--;return true}})
 assert.deepEqual(result,{total:5,completed:5,failed:0});assert.equal(max,2);assert.equal(events.at(-1),5)
})
test('failed images do not block portfolio entry',async()=>{
 const result=await preloadPortfolioImages(['a','b'],{load:async url=>{if(url==='b')throw Error('network');return true}})
 assert.deepEqual(result,{total:2,completed:2,failed:1})
})
test('abort stops scheduling pending images',async()=>{
 const controller=new AbortController();let count=0
 const result=await preloadPortfolioImages(['a','b','c'],{signal:controller.signal,concurrency:1,load:async()=>{count++;controller.abort();return false}})
 assert.equal(count,1);assert.equal(result.failed,3)
})
test('empty image list resolves immediately',async()=>{
 assert.deepEqual(await preloadPortfolioImages([]),{total:0,completed:0,failed:0})
})
test('global timeout stops pending images',async()=>{
 const result=await preloadPortfolioImages(['a','b'],{concurrency:1,timeout:5,load:(_url,{signal})=>new Promise(resolve=>signal.addEventListener('abort',()=>resolve(false),{once:true}))})
 assert.equal(result.failed,2)
})
