import test from 'node:test'
import assert from 'node:assert/strict'
import {titleFontUpdates,removeBaseImage} from '../src/features/portfolio/v2/studioBulkActions.js'
import {normalizeTextDesign} from '../src/features/portfolio/v2/textDesign.js'
test('bulk font affects all title layers and both devices, preserves layout',()=>{
 const publication={view:{sections:[{id:'a',title:'A',slots:1,images:[{path:'img'}]},{id:'b',title:'B'}]},studioElements:{a:[{id:'headline',kind:'title',text:'Custom'},{id:'body',kind:'body',text:'Body'}]}}
 const records={'desktop/a/title':normalizeTextDesign({x:9,w:37,size:28,color:'#abcdef',font:'serif'})}
 const updates=titleFontUpdates(publication,publication,records,'sans')
 assert.equal(updates.length,6);assert.ok(updates.every(u=>u.layer!=='body'&&u.value.font==='sans'))
 const v=updates.find(u=>u.section==='a'&&u.layer==='title'&&u.device==='desktop').value
 assert.equal(v.x,9);assert.equal(v.w,37);assert.equal(v.size,28);assert.equal(v.color,'#abcdef')
 assert.deepEqual(titleFontUpdates(publication,publication,records,'url(evil)'),[])
})
test('delete base image clears only selected slot without shifting indices or deleting source',()=>{
 const pair={content:{images:{'a:0':{path:'original'},'a:1':{path:'other'}}},snapshot:{view:{sections:[{id:'a',images:[{path:'original'},{path:'other'}]}]}}}
 const result=removeBaseImage(pair,'a',0)
 assert.equal(result.content.images['a:0'],null);assert.equal(result.snapshot.view.sections[0].images[0],null)
 assert.equal(result.snapshot.view.sections[0].images[1].path,'other');assert.equal(pair.content.images['a:0'].path,'original')
})
