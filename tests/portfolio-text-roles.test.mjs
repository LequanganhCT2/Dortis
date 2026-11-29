import test from 'node:test'
import assert from 'node:assert/strict'
import {roleKey,layerRole} from '../src/features/portfolio/v2/textRoles.js'
import {frameStylesheet,parseFrameStylesheet} from '../src/features/portfolio/v2/imageFrameModel.js'
import {formatUpdates} from '../src/features/portfolio/v2/studioBulkActions.js'
import {normalizeTextDesign} from '../src/features/portfolio/v2/textDesign.js'
import {layerRows,filterLayers} from '../src/features/portfolio/v2/layerListModel.js'
const a={id:'a',title:'Main A',eyebrow:'Nickname',body:'Description'},b={id:'b',title:'Main B',body:'Description B'}
const publication={view:{sections:[a,b]},studioElements:{a:[{id:'s1',kind:'title',text:'Subtitle A'},{id:'s2',kind:'text',text:'Subtitle 2'}],b:[{id:'s1b',kind:'text',text:'Subtitle B'}]}}
const records={ [roleKey('a','s1')]:{kind:'role',role:'subtitle1'},[roleKey('a','s2')]:{kind:'role',role:'subtitle2'},[roleKey('b','s1b')]:{kind:'role',role:'subtitle1'}}
test('roles default from existing types and explicit role is separate from layout',()=>{
 assert.equal(layerRole({id:'title'},'a',records),'title')
 assert.equal(layerRole({id:'eyebrow'},'a',records),'eyebrow')
 assert.equal(layerRole({id:'s1',kind:'title'},'a',records),'subtitle1')
 assert.equal(layerRole({id:'s1',kind:'image'},'a',records),'image')
 assert.deepEqual(parseFrameStylesheet(frameStylesheet(records)),records)
 assert.throws(()=>parseFrameStylesheet(frameStylesheet(records).replace('subtitle1;','invalid;')))
})
test('format painter matches exact assigned role and preserves other titles',()=>{
 const source=normalizeTextDesign({font:'serif',size:26,weight:700})
 const updates=formatUpdates({publication,content:publication,records,selected:{section:a,id:'s1',item:{id:'s1',kind:'title'}},source,device:'desktop',scope:'portfolio'})
 assert.deepEqual(updates.map(u=>u.layer),['s1b'])
 assert.equal(updates[0].value.size,26)
})
test('layer role labels and filtering show subtitles separately',()=>{
 const rows=layerRows(publication,a,'mobile',records)
 assert.equal(rows.find(r=>r.id==='eyebrow').roleLabel,'Biệt hiệu')
 assert.deepEqual(filterLayers(rows,'text','','subtitle2').map(r=>r.id),['s2'])
 assert.deepEqual(filterLayers(rows,'text','tieu de phu 1').map(r=>r.id),['s1'])
})
