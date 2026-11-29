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

test('bitmap stays static while the live SVG experiment runs',()=>{
 const css=read('silk-motion.css')
 assert.match(css,/\.dv2-silk-static\[data-bitmap=ready\] \.dv2-silk-bitmap\{animation:none;transform:none\}/)
})

test('public SVG motion uses the original vector and skips bitmap rasterization',()=>{
 const jsx=read('PortfolioBackdrop.jsx'),page=read('PortfolioV2.jsx')
 assert.match(page,/svgMotion=\{revealScope\}/)
 assert.match(jsx,/if\(svgMotion\)\{setBitmap\(false\);ready.current\?\.\(\);return\}/)
 assert.match(jsx,/data-render=\{svgMotion\?'svg':'bitmap'\}/)
 assert.match(jsx,/!svgMotion&&<canvas/)
 assert.match(jsx,/<Backdrop palette=\{palette\}/)
})
test('live silk moves one SVG node only with bounded transform and slower mobile timing',()=>{
 const css=read('silk-motion.css'),base=read('portfolio-v2.css')
 assert.match(css,/data-render=svg\]\[data-motion=slow\] > :is\(\.pt-silk-stage,\.pt-flow-stage\) > svg/)
 assert.match(css,/dv2-svg-silk-drift 24s ease-in-out infinite!important/)
 assert.match(css,/animation-duration:34s!important/)
 assert.match(css,/data-ambient-paused/)
 assert.match(css,/animation-play-state:paused!important/)
 assert.match(css,/prefers-reduced-motion:reduce/)
 assert.match(css,/translate3d\(-1.5%,0,0\) scaleX\(1.05\)/)
 assert.match(base,/\.dv2-silk-static > :is\(\.pt-silk-stage,\.pt-flow-stage\) \*\{animation:none!important/)
})
