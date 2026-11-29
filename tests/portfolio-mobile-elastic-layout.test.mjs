import test from 'node:test'
import assert from 'node:assert/strict'
import {mobileGalleryFrame,mobileGalleryEnd,mobileLayerStyle,coordinateHeight,MOBILE_Y_MAX} from '../src/features/portfolio/v2/mobileLayout.js'
import {adaptiveMobileGallery} from '../src/features/portfolio/v2/photoLayout.js'
import {normalizeFrame,moveFrame,frameStylesheet,parseFrameStylesheet} from '../src/features/portfolio/v2/imageFrameModel.js'
import {readFileSync} from 'node:fs'
test('mobile geometry remains stable as actual section height grows',()=>{
 assert.equal(coordinateHeight('mobile',360,760),760)
 assert.equal(coordinateHeight('mobile',360,2500),760)
 assert.deepEqual(mobileLayerStyle({x:7,y:100,w:30,h:40},'image'),{left:'auto',top:'auto',marginLeft:'7%',marginTop:'211.111111cqw',width:'30%',height:'84.444444cqw'})
 assert.equal(coordinateHeight('desktop',1920,1080),1080)
})
test('mobile gallery expands instead of shrinking frames with additional images',()=>{
 const a=mobileGalleryFrame(0,4),b=mobileGalleryFrame(0,20)
 assert.equal(a.w,b.w);assert.equal(a.h,b.h)
 assert.ok(mobileGalleryEnd(20)>mobileGalleryEnd(4))
 assert.ok(mobileGalleryFrame(2,20).y>mobileGalleryFrame(0,20).y+a.h)
})
test('adaptive gallery respects saved frames and moves default body after photos',()=>{
 const section={id:'gala',body:'description'},items=Array.from({length:8},(_,i)=>({id:'image:'+i,asset:{path:String(i)}}))
 const saved={'mobile/gala/image:0':{x:7,y:150,w:40,h:30}}
 const auto=adaptiveMobileGallery(items,section,saved,{})
 assert.equal(auto['image:0'],undefined)
 assert.ok(auto['image:1'].y>=184)
 assert.ok(auto.body.y>auto['image:7'].y+auto['image:7'].h)
})
test('long mobile coordinates persist to CSS while desktop limit is unchanged',()=>{
 const f=moveFrame(normalizeFrame({x:7,y:30,w:40},'mobile'),0,300,'mobile')
 assert.equal(f.y,330)
 assert.equal(normalizeFrame({y:500},'desktop').y,200)
 assert.equal(normalizeFrame({y:99999},'mobile').y,MOBILE_Y_MAX)
 const records={'mobile/gala/image:0':f}
 assert.deepEqual(parseFrameStylesheet(frameStylesheet(records)),records)
})
test('mobile page uses in-flow overlapping grid, with static photo crop and trailing space',()=>{
 const css=readFileSync(new URL('../src/features/portfolio/v2/portfolio-v2.css',import.meta.url),'utf8')
 assert.match(css,/\.dv2\[data-device=mobile\] \.dv2-page\{aspect-ratio:auto;display:grid/)
 assert.match(css,/padding-bottom:40px/)
 assert.match(css,/\.dv2-page>\.dv2-layer\{position:relative;grid-area:1\/1/)
})
