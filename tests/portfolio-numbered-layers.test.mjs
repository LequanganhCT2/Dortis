import test from 'node:test'
import assert from 'node:assert/strict'
import {creationSpec,roleLabel,layerRole,roleOptions,validTextRole,roleKey} from '../src/features/portfolio/v2/textRoles.js'
import {layerRows} from '../src/features/portfolio/v2/layerListModel.js'
import {newStudioElement} from '../src/features/portfolio/templates/studioModel.js'
import {frameStylesheet,parseFrameStylesheet} from '../src/features/portfolio/v2/imageFrameModel.js'
import {normalizeTextDesign,textDesignStyle} from '../src/features/portfolio/v2/textDesign.js'
test('dynamic subtitle roles go beyond three and roundtrip CSS',()=>{
 const spec=creationSpec('subtitle',['subtitle1','subtitle3','subtitle12'])
 assert.deepEqual(spec,{kind:'title',textRole:'subtitle13'})
 assert.equal(roleLabel(spec.textRole),'Tiêu đề phụ 13')
 const item=newStudioElement(spec.kind,'new',{textRole:spec.textRole})
 assert.equal(layerRole(item,'a'),'subtitle13')
 assert.ok(roleOptions(['subtitle13']).some(([id])=>id==='subtitle14'))
 assert.equal(validTextRole('subtitle0'),false)
 const records={[roleKey('a','new')]:{kind:'role',role:'subtitle13'}}
 assert.deepEqual(parseFrameStylesheet(frameStylesheet(records)),records)
})
test('number original and custom layers independently of z and device',()=>{
 const s={id:'a',title:'Artist',slots:2,images:[{path:'one'},null]}
 const publication={studioElements:{a:[newStudioElement('title','second'),newStudioElement('image','photo',{path:'two'}),newStudioElement('text','nick',{textRole:'eyebrow'})]}}
 for(const device of ['desktop','mobile']){
  const rows=layerRows(publication,s,device)
  const label=id=>rows.find(r=>r.id===id).displayLabel
  assert.equal(label('title'),'Tiêu đề chính 1');assert.equal(label('second'),'Tiêu đề chính 2')
  assert.equal(label('image:0'),'Ảnh 1');assert.equal(label('photo'),'Ảnh 2');assert.equal(label('image:1'),'Ảnh 3')
  assert.equal(label('nick'),'Biệt hiệu 1')
 }
})
test('calligraphy fonts are permitted in CSS and nickname creation is semantic',()=>{
 assert.deepEqual(creationSpec('eyebrow'),{kind:'text',textRole:'eyebrow'})
 for(const font of ['dancing','greatvibes','allura']){
  const value=normalizeTextDesign({font})
  assert.equal(value.font,font);assert.match(textDesignStyle(value).fontFamily,/cursive/)
  const records={'desktop/a/nick':value}
  assert.deepEqual(parseFrameStylesheet(frameStylesheet(records)),records)
 }
})
