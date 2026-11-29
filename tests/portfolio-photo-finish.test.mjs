import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../src/features/portfolio/v2/'+p,import.meta.url),'utf8')
test('photo corner treatment clips the existing visual frame and overlays the border without layout changes',()=>{
 const css=read('image-frame.css')
 assert.match(read('PortfolioV2.jsx'),/import '\.\/image-frame\.css'/)
 assert.match(css,/data-kind=image\] > \[data-dv2-visual\]:has\(> img\)/)
 assert.match(css,/overflow:hidden/)
 assert.match(css,/border-radius:clamp\(8px,1vw,16px\)/)
 assert.match(css,/::before/)
 assert.match(css,/border:1px solid/)
 assert.match(css,/pointer-events:none/)
 assert.match(css,/inset:0/)
 assert.doesNotMatch(css,/object-fit:|object-position:|transform:|animation:|padding:|margin:/)
 assert.doesNotMatch(css,/::after/)
})
