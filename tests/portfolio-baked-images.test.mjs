import test from 'node:test'
import assert from 'node:assert/strict'
import {cropRectangle,renderSize,renderSignature,matchingRender,imageRenderJobs} from '../src/features/portfolio/v2/imageRenderModel.js'
import {normalizeFrame} from '../src/features/portfolio/v2/imageFrameModel.js'
import {snapshotImagePaths} from '../src/features/portfolio/templates/studioModel.js'
test('baked cover crop with zoom preserves CSS object position',()=>{
 assert.deepEqual(cropRectangle(4000,3000,.75,2,25,75),{x:718.75,y:1125,w:1125,h:1500})
 assert.deepEqual(cropRectangle(1200,1600,.75,1,50,50),{x:0,y:0,w:1200,h:1600})
})
test('render pixels bounded by crop and display target',()=>{
 const f=normalizeFrame({w:50},'mobile')
 const crop=cropRectangle(6000,8000,.75)
 const s=renderSize(crop,f,'mobile')
 assert.equal(s.width,480);assert.equal(s.height,640)
 assert.deepEqual(renderSize({w:90,h:120},f,'mobile'),{width:90,height:120})
})
test('variant reused after moving frame but invalidated by crop or source replacement',()=>{
 const f=normalizeFrame({w:30,zoom:1.4},'desktop'),signature=renderSignature('a.jpg',f,'desktop')
 const map={'desktop/gala/image:0':{path:'render.webp',signature}}
 assert.equal(matchingRender(map,'gala','image:0','desktop','a.jpg',{...f,x:90}).path,'render.webp')
 assert.equal(matchingRender(map,'gala','image:0','desktop','a.jpg',{...f,zoom:2}),null)
 assert.equal(matchingRender(map,'gala','image:0','desktop','b.jpg',f),null)
})
test('both devices exported and private variants included in publication path manifest',()=>{
 const snapshot={view:{sections:[{id:'gala',images:[{path:'a.jpg'}]}]},renderedImages:{'desktop/gala/image:0':{path:'render.webp'}}}
 assert.equal(imageRenderJobs(snapshot,{}).length,2)
 assert.deepEqual(snapshotImagePaths(snapshot),['a.jpg','render.webp'])
})
