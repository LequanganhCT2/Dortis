import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {frameKey,normalizeFrame,frameStylesheet,parseFrameStylesheet} from '../src/features/portfolio/v2/imageFrameModel.js'
const read=p=>readFileSync(new URL('../src/features/portfolio/'+p,import.meta.url),'utf8')
test('Studio image preparation is loaded with the editor instead of a later dynamic chunk',()=>{
 const src=read('templates/useStudioSession.js')
 assert.match(src,/import \{preparePortfolioImages\} from '\.\.\/v2\/preparePortfolioImages\.js'/)
 assert.doesNotMatch(src,/await import\('\.\.\/v2\/preparePortfolioImages\.js'\)/)
 assert.match(src,/const snapshot=await optimizedSnapshot\(s,records\|\|\{\}\)/)
})
test('CSS save completes before optional image preparation and retains success on optimization failure',()=>{
 const src=read('v2/useImageFrameStyles.js')
 const save=src.slice(src.indexOf('async function save(prepare)'),src.indexOf('const css=useMemo'))
 const upload=save.indexOf('.upload('),saved=save.indexOf('saved.current=value'),prepare=save.indexOf('await prepare(value)')
 assert.ok(upload>=0&&saved>upload&&prepare>saved)
 assert.match(save,/if\(error\)throw error/)
 assert.match(save,/saved.current=value;setDirty\(false\)/)
 assert.match(save,/try\{prepared=Boolean\(await prepare\(value\)\)\}catch\{prepared=false\}/)
 assert.match(save,/Đã lưu thiết kế CSS. Chưa tối ưu được ảnh/)
 assert.match(save,/return true/)
 assert.doesNotMatch(save,/thiết kế chưa lưu/)
})
test('saving mobile layout retains separate desktop records',()=>{
 const d=frameKey('gala','image:0','desktop'),m=frameKey('gala','image:0','mobile')
 const desktop=normalizeFrame({x:18,w:23},'desktop'),mobile=normalizeFrame({x:8,w:42},'mobile')
 assert.deepEqual(parseFrameStylesheet(frameStylesheet({[d]:desktop,[m]:mobile})),{[d]:desktop,[m]:mobile})
})
