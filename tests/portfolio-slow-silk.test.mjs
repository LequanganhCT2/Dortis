import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../src/features/portfolio/v2/'+p,import.meta.url),'utf8')
test('silk animation moves only the ready bitmap and respects pause and reduced motion',()=>{
 const css=read('silk-motion.css'),base=read('portfolio-v2.css')
 assert.match(css,/\[data-bitmap=ready\] \.dv2-silk-bitmap\{/)
 assert.match(css,/18s ease-in-out infinite alternate/)
 assert.match(css,/animation-duration:24s/)
 assert.match(css,/\[data-motion=paused\] \.dv2-silk-bitmap/)
 assert.match(css,/prefers-reduced-motion:reduce/)
 assert.doesNotMatch(css,/\.dv2-layer|\.dv2-page|filter:|will-change/)
 assert.doesNotMatch(base,/\.dv2-silk-static \*\{animation:none!important/)
 assert.match(read('PortfolioBackdrop.jsx'),/motionPaused sceneHeight/)
 assert.match(read('PortfolioV2.jsx'),/motionPaused=\{motionPaused\|\|Boolean\(editor.studioActive\)\}/)
})

test('silk remains static while motion is temporarily disabled',()=>{
 const css=read('silk-motion.css')
 assert.ok(css.trimEnd().endsWith('.dv2-silk-static[data-bitmap=ready] .dv2-silk-bitmap{animation:none;transform:none}'))
})
