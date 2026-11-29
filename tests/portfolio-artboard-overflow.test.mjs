import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const css=readFileSync(new URL('../src/features/portfolio/v2/portfolio-v2.css',import.meta.url),'utf8')
test('artboard permits layers to overflow above and below page edges',()=>{
 const page=css.match(/\.dv2-page\{([^}]+)\}/)?.[1]
 assert.match(page,/overflow:visible/)
 assert.doesNotMatch(page,/overflow:(?:clip|hidden|auto|scroll)/)
 assert.ok(css.includes('.dv2-page:has(>.dv2-layer[data-selected][data-editable]){z-index:2}'))
})
test('text has visible overflow but photo crop remains local',()=>{
 assert.ok(css.includes('.dv2-layer[data-text-id] [data-dv2-visual]{height:auto}'))
 assert.ok(css.includes('.dv2-layer[data-frame-id] [data-dv2-visual]{overflow:hidden'))
 assert.ok(css.includes('overflow-x:clip'))
})
