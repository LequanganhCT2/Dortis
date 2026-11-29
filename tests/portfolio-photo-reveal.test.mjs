import test from 'node:test'
import assert from 'node:assert/strict'
import {createPhotoReveal} from '../src/features/portfolio/v2/photoReveal.js'
function fixture(effect='fade',reverse='true'){
 const attrs=new Set(),animations=[]
 const target={dataset:{effect,reverse},setAttribute:k=>attrs.add(k),removeAttribute:k=>attrs.delete(k),animate:(frames,options)=>{const a={frames,options,cancel(){this.cancelled=true}};animations.push(a);return a}}
 return {frame:{querySelector:()=>target},attrs,animations,target}
}
test('photo starts pending before first paint and reveals only once while visible',()=>{
 const {frame,attrs,animations}=fixture(),r=createPhotoReveal()
 r.add(frame);assert.ok(attrs.has('data-dv2-photo-pending'))
 r.enter(frame);assert.equal(animations.length,1);assert.equal(animations[0].frames[0].opacity,0);assert.equal(attrs.size,0)
 r.enter(frame);assert.equal(animations.length,1)
})
test('photo resets only on leaving expanded viewport; reverse off stays visible',()=>{
 const a=fixture(),b=fixture('fade','false'),r=createPhotoReveal()
 for(const f of [a,b]){r.add(f.frame);r.enter(f.frame);r.leave(f.frame)}
 assert.equal(a.attrs.size,1);assert.equal(b.attrs.size,0)
 r.enter(a.frame);r.enter(b.frame);assert.equal(a.animations.length,2);assert.equal(b.animations.length,1)
})
test('photo effect none and cleanup never hide images',()=>{
 const a=fixture('none'),b=fixture(),r=createPhotoReveal()
 r.add(a.frame);r.enter(a.frame);assert.equal(a.attrs.size,0);assert.equal(a.animations.length,0)
 r.add(b.frame);r.clear();assert.equal(b.attrs.size,0)
})
test('failed animation still makes photo visible',()=>{
 const a=fixture(),r=createPhotoReveal();a.target.animate=()=>{throw Error('unsupported')}
 r.add(a.frame);r.enter(a.frame);assert.equal(a.attrs.size,0)
})
