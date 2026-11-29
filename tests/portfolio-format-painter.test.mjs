import test from 'node:test'
import assert from 'node:assert/strict'
import {formatUpdates,copyImageFormat,effectiveTextFormat} from '../src/features/portfolio/v2/studioBulkActions.js'
import {normalizeFrame,pageAspect} from '../src/features/portfolio/v2/imageFrameModel.js'
import {normalizeTextDesign} from '../src/features/portfolio/v2/textDesign.js'
const a={id:'a',title:'Title A',body:'Body A',images:[{path:'a.jpg'},{path:'b.jpg'}]},b={id:'b',title:'Title B',body:'Body B',images:[{path:'c.jpg'}]}
const publication={view:{sections:[a,b]},studioElements:{a:[{id:'t',kind:'title',text:'Other title'},{id:'p',kind:'text',text:'Other body'}]}}
const title=normalizeTextDesign({x:12,y:14,w:41,size:36,font:'serif',weight:700,align:'center',spacing:2,lineHeight:1.2,color:'#ffcc00'})
test('copy style within selected page only and retain target geometry',()=>{
 const records={'desktop/a/t':normalizeTextDesign({x:29,y:51,w:22,size:16})}
 const u=formatUpdates({publication,content:publication,records,selected:{section:a,id:'title',item:{id:'title'}},source:title,device:'desktop'})
 assert.equal(u.length,1);assert.equal(u[0].layer,'t')
 assert.deepEqual(u[0].value,{...title,x:29,y:51,w:22})
})
test('portfolio scope and optional devices target only same semantic type',()=>{
 const opts={publication,content:publication,records:{},selected:{section:a,id:'body',item:{id:'body'}},source:title,device:'desktop',scope:'portfolio',bothDevices:true}
 const u=formatUpdates(opts);assert.equal(u.length,5);assert.ok(u.every(x=>['body','p'].includes(x.layer)));assert.ok(u.some(x=>x.section==='b'&&x.device==='mobile'));assert.ok(!u.some(x=>x.section==='a'&&x.layer==='body'&&x.device==='desktop'))
})
test('image format copies frame and crop without copying source or position',()=>{
 const source=normalizeFrame({x:5,y:10,w:20,ratio:.75,zoom:1.8,cropX:32,cropY:65})
 const target=normalizeFrame({x:30,y:20,w:10})
 const copied=copyImageFormat(target,source,'desktop','desktop')
 assert.equal(copied.x,30);assert.equal(copied.y,20);assert.equal(copied.w,source.w);assert.equal(copied.h,source.h);assert.equal(copied.zoom,1.8);assert.equal(copied.cropX,32)
 const mobile=copyImageFormat(normalizeFrame({x:10,y:10,w:20},'mobile'),source,'desktop','mobile')
 assert.ok(Math.abs(mobile.w*pageAspect('mobile')/mobile.h-.75)<.001)
 const u=formatUpdates({publication,content:publication,records:{},selected:{section:a,id:'image:0',item:{id:'image:0'}},source,device:'desktop',scope:'portfolio'})
 assert.deepEqual(u.map(x=>x.layer),['image:1','image:0']);assert.ok(u.every(x=>!('path' in x.value)))
})
test('format resolves actual rendered size, weight and inherited font',()=>{
 const v=effectiveTextFormat(normalizeTextDesign({}),{fontSize:'32px',fontWeight:'700',fontFamily:'"Cormorant Garamond", serif',color:'rgb(12, 34, 56)',lineHeight:'40px',letterSpacing:'1px',textAlign:'center'})
 assert.equal(v.size,32);assert.equal(v.weight,700);assert.equal(v.font,'serif');assert.equal(v.color,'#0c2238');assert.equal(v.lineHeight,1.25);assert.equal(v.align,'center')
})
