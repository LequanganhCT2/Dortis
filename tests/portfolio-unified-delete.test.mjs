import test from 'node:test'
import assert from 'node:assert/strict'
import {deletePortfolioLayer,isLayerDeleted} from '../src/features/portfolio/v2/layerDeletion.js'
import {layerRows} from '../src/features/portfolio/v2/layerListModel.js'
const section={id:'gala',title:'Title',eyebrow:'',body:'Description',slots:2,images:[{path:'original'},null]}
const pair={content:{images:{'gala:0':{path:'original'}},sections:{gala:{title:'Title'}},studioElements:{gala:[{id:'custom',kind:'image',path:'other'}]}},snapshot:{view:{sections:[section]},studioElements:{gala:[{id:'custom',kind:'image',path:'other'}]}}}
test('delete original text, filled image and empty slot without touching other layers',()=>{
 let p=deletePortfolioLayer(pair,'gala','title')
 p=deletePortfolioLayer(p,'gala','image:0')
 p=deletePortfolioLayer(p,'gala','image:1')
 for(const id of ['title','image:0','image:1']){
  assert.ok(isLayerDeleted(p.content,'gala',id));assert.ok(isLayerDeleted(p.snapshot,'gala',id))
  assert.ok(!layerRows(p.snapshot,p.snapshot.view.sections[0],'desktop').some(r=>r.id===id))
  assert.ok(!layerRows(p.snapshot,p.snapshot.view.sections[0],'mobile').some(r=>r.id===id))
 }
 assert.equal(pair.snapshot.view.sections[0].images[0].path,'original')
 assert.equal(p.snapshot.view.sections[0].body,'Description')
 assert.equal(p.snapshot.view.sections[0].images.length,2)
})
test('delete custom layer with same action; original pair stays available for undo',()=>{
 const next=deletePortfolioLayer(pair,'gala','custom')
 assert.equal(next.snapshot.studioElements.gala.length,0)
 assert.equal(next.content.studioElements.gala.length,0)
 assert.equal(pair.snapshot.studioElements.gala.length,1)
 assert.equal(deletePortfolioLayer(pair,'gala','unknown'),pair)
})
