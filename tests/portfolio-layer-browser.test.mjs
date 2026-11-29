import test from 'node:test'
import assert from 'node:assert/strict'
import {layerRows,filterLayers,reorderLayerIds} from '../src/features/portfolio/v2/layerListModel.js'
const section={id:'gala',title:'Gala Dinner',body:'',eyebrow:'',slots:2,images:[{path:'x',alt:'Ảnh sân khấu'}]}
const publication={studioElements:{gala:[{id:'custom',kind:'image',path:'y',alt:'IMG_001',desktop:{z:20,hidden:true}}]},positions:{gala:{desktop:{title:{z:15},'image:0':{z:8}}}}}
test('layers follow render stacking and separate empty placeholders',()=>{const r=layerRows(publication,section,'desktop');assert.deepEqual(r.filter(v=>!v.empty).map(v=>v.id),['custom','title','image:0']);assert.equal(r.find(v=>v.id==='custom').hidden,true);assert.equal(r.find(v=>v.id==='image:1').empty,true)})
test('accent insensitive search and type filter',()=>{const r=layerRows(publication,section,'desktop');assert.deepEqual(filterLayers(r,'image','san khau').map(v=>v.id),['image:0']);assert.equal(filterLayers(r,'text','gala')[0].id,'title')})
test('reorder excludes empty slots and keeps unrelated order',()=>{const r=layerRows(publication,section,'desktop');assert.deepEqual(reorderLayerIds(r,'image:0','custom'),['image:0','custom','title']);assert.equal(reorderLayerIds(r,'image:1','custom'),null);assert.equal(reorderLayerIds(r,'custom','title'),null)})
