import test from 'node:test'
import assert from 'node:assert/strict'
import {readPublicMediaCache,writePublicMediaCache,clearPublicMediaCache,MEDIA_CACHE_TTL,mediaLoadingPolicy} from '../src/features/portfolio/v2/publicMediaCache.js'
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}}
test('verified publication reuses the same signed URLs across tab reload',()=>{
 const s=memory(),urls={a:'https://example.com/a',b:'https://example.com/b'}
 writePublicMediaCache(s,'one','v1',['b','a','a'],urls,1000)
 assert.deepEqual(readPublicMediaCache(s,'one','v1',['a','b'],2000),urls)
 assert.equal(readPublicMediaCache(s,'one','v2',['a','b'],2000),null)
 assert.equal(readPublicMediaCache(s,'one','v1',['a'],2000),null)
 assert.equal(readPublicMediaCache(s,'one','v1',['a','b'],1000+MEDIA_CACHE_TTL),null)
 clearPublicMediaCache(s,'one');assert.equal(readPublicMediaCache(s,'one','v1',['a','b'],2000),null)
})
test('incomplete media manifests and inaccessible browser storage fail open',()=>{
 const s=memory()
 writePublicMediaCache(s,'one','v1',['a','b'],{a:'https://example.com/a'},1000)
 assert.equal(readPublicMediaCache(s,'one','v1',['a','b'],2000),null)
 assert.equal(readPublicMediaCache(null,'one','v1',['a'],2000),null)
})
test('first and next sections are eager, later sections lazy; deep links prioritized',()=>{
 assert.equal(mediaLoadingPolicy(0).loading,'eager')
 assert.equal(mediaLoadingPolicy(1).loading,'eager')
 assert.equal(mediaLoadingPolicy(2).loading,'lazy')
 assert.equal(mediaLoadingPolicy(4,5).loading,'eager')
 assert.equal(mediaLoadingPolicy(5,5).loading,'eager')
 assert.equal(mediaLoadingPolicy(7,5).loading,'lazy')
})
