import test from 'node:test'
import assert from 'node:assert/strict'
import {normalizeFrame,moveFrame,resizeFrame,panFrame,frameStylesheet,parseFrameStylesheet,pageAspect} from '../src/features/portfolio/v2/imageFrameModel.js'
import {readFileSync} from 'node:fs'
for(const device of ['desktop','mobile'])test('locked image frame moves beyond artboard and roundtrips CSS '+device,()=>{
 const original=normalizeFrame({x:10,y:10,w:20,ratio:.75},device)
 const moved=moveFrame(original,-30,-25,device)
 assert.equal(moved.x,-20);assert.equal(moved.y,-15)
 assert.equal(moved.w,original.w);assert.equal(moved.h,original.h)
 const below=moveFrame(moved,125,130,device)
 assert.equal(below.x,105);assert.equal(below.y,115)
 const records={[device+'/gala/image:0']:moved,[device+'/gala/image:1']:below}
 assert.deepEqual(parseFrameStylesheet(frameStylesheet(records)),records)
 const resized=resizeFrame(moved,5,5,device)
 assert.equal(resized.x,-20);assert.equal(resized.y,-15)
 assert.ok(Math.abs(resized.w*pageAspect(device)/resized.h-.75)<.001)
 const panned=panFrame(moved,10,10,{width:150,height:200},{width:500,height:400},device)
 assert.equal(panned.x,-20);assert.equal(panned.y,-15)
})
test('signed coordinate parser does not allow negative crop or size',()=>{
 const css=frameStylesheet({'desktop/gala/image:0':normalizeFrame({x:-10,y:-20})})
 assert.throws(()=>parseFrameStylesheet(css.replace('--df-cropX:50%','--df-cropX:-50%')))
 assert.throws(()=>parseFrameStylesheet(css.replace(/--df-w:[^;]+/,'--df-w:-10%')))
})
test('drag defaults to moving even with locked ratio; crop is explicit',()=>{
 const source=readFileSync(new URL('../src/features/portfolio/v2/PortfolioV2.jsx',import.meta.url),'utf8')
 assert.ok(source.includes("(cropMode||e.altKey)&&image?.naturalWidth?'pan':'move'"))
 assert.ok(source.includes('className="dv2-frame-crop-toggle"'))
})
