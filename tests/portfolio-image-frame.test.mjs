import test from 'node:test'
import assert from 'node:assert/strict'
import {defaultImageFrame,pageAspect,resizeFrame,changeFrameRatio,normalizeFrame,panFrame,frameKey,frameStylesheet,parseFrameStylesheet} from '../src/features/portfolio/v2/imageFrameModel.js'
for(const device of ['desktop','mobile'])test('3:4 default and locked resize '+device,()=>{
 const f=defaultImageFrame({x:10,y:10,w:45,h:60},device)
 assert.ok(Math.abs(f.w*pageAspect(device)/f.h-.75)<.0001)
 const g=resizeFrame(f,8,4,device);assert.ok(Math.abs(g.w*pageAspect(device)/g.h-.75)<.0001)
 const q=changeFrameRatio(g,16/9,device);assert.ok(Math.abs(q.w*pageAspect(device)/q.h-16/9)<.0002)
})
test('unlocked resize changes ratio',()=>{const f=normalizeFrame({w:20,h:40,locked:false},'desktop');assert.notEqual(resizeFrame(f,10,0,'desktop').ratio,f.ratio)})
test('crop moves within overflow without changing frame',()=>{const f=normalizeFrame({w:20,zoom:2});const g=panFrame(f,20,10,{width:150,height:200},{width:800,height:800},'desktop');assert.equal(g.w,f.w);assert.ok(g.cropX<f.cropX&&g.cropY<f.cropY)})
test('CSS roundtrip and device isolation',()=>{const a=frameKey('gala','image:0','desktop'),b=frameKey('gala','image:0','mobile');const records={[a]:normalizeFrame({x:12,w:20},'desktop'),[b]:normalizeFrame({x:9,w:40,zoom:2},'mobile')};assert.deepEqual(parseFrameStylesheet(frameStylesheet(records)),records)})
test('reject arbitrary remote CSS',()=>{assert.throws(()=>parseFrameStylesheet('body{display:none}'));assert.throws(()=>parseFrameStylesheet('/* DORTIS IMAGE FRAMES v1 */\n@import url(evil);'));assert.equal(frameKey('x"]','image:0','desktop'),null)})
