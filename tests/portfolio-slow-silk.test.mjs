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
 assert.match(page,/svgMotion=\{revealScope&&device==='desktop'\}/)
 assert.match(jsx,/if\(svgMotion\)\{setBitmap\(false\);ready.current\?\.\(\);return\}/)
 assert.match(jsx,/data-render=\{svgMotion\?'svg':'bitmap'\}/)
 assert.match(jsx,/!svgMotion&&<canvas/)
 assert.match(jsx,/<Backdrop palette=\{palette\}/)
})
test('live silk animates independent ribbon groups, not the entire SVG or each thread',()=>{
 const css=read('silk-motion.css'),base=read('portfolio-v2.css')
 assert.match(css,/> svg > :is\(\.pt-silk-stage__fabric,\.pt-flow-stage__sheet\)/)
 assert.match(css,/animation:dv2-svg-ribbon-flow var\(--dv2-silk-period/)
 assert.doesNotMatch(css,/> svg\s*\{/)
 assert.doesNotMatch(css,/dv2-svg-silk-drift|__billow/)
 assert.match(css,/data-ambient-paused/)
 assert.match(css,/animation-play-state:paused!important/)
 assert.match(css,/prefers-reduced-motion:reduce/)
 assert.match(base,/\.dv2-silk-static > :is\(\.pt-silk-stage,\.pt-flow-stage\) \*\{animation:none!important/)
})
test('each original ribbon has distinct direction, period and phase with lighter mobile settings',()=>{
 const css=read('silk-motion.css')
 for(const [i,period,mobile] of [[1,22,30],[2,29,39],[3,26,35]]){
  const selector=new RegExp('fabric--'+i+',\\.pt-flow-stage__sheet--'+i+'\\)\\{([^}]+)\\}','g')
  const blocks=[...css.matchAll(selector)].map(m=>m[1])
  assert.equal(blocks.length,2)
  assert.ok(blocks[0].includes('--dv2-silk-period:'+period+'s'))
  assert.ok(blocks[1].includes('--dv2-silk-period:'+mobile+'s'))
  assert.match(blocks[0],/--dv2-silk-phase:-\d+s/)
  assert.ok(Math.abs(parseInt(blocks[1].match(/--dv2-silk-x:(-?\d+)px/)[1]))<Math.abs(parseInt(blocks[0].match(/--dv2-silk-x:(-?\d+)px/)[1])))
 }
 assert.match(css,/--dv2-silk-x:-34px/)
 assert.match(css,/scaleX\(1\.025\)/)
})

test('central orb and sparse original SVG stars move with independent bounded transforms',()=>{
 const css=read('silk-motion.css')
 assert.match(css,/\.pt-silk-stage__lightfield\{[\s\S]*?animation:dv2-svg-orb-breathe 14s/)
 assert.match(css,/\.pt-silk-stage__spark:nth-child\(4n\+1\)\{[\s\S]*?animation:dv2-svg-star-drift/)
 assert.match(css,/nth-child\(12n\+5\)/)
 assert.match(css,/nth-child\(12n\+9\)/)
 assert.match(css,/--dv2-star-period:12s/)
 assert.match(css,/--dv2-star-period:15s/)
 assert.match(css,/data-motion-device=mobile[^\n]*\.pt-silk-stage__spark:nth-child\(4n\+1\):not\(:nth-child\(12n\+1\)\)/)
 assert.equal(Array.from({length:115},(_,i)=>i).filter(i=>i%4===0).length,29)
 assert.equal(Array.from({length:115},(_,i)=>i).filter(i=>i%12===0).length,10)
 assert.match(css,/data-ambient-paused[^\n]*:is\(\.pt-silk-stage__lightfield,\.pt-silk-stage__spark\)\{\s*animation-play-state:paused!important/)
 assert.match(css,/prefers-reduced-motion:reduce\)\{\s*\.dv2-silk-static\[data-render=svg\]\[data-motion=slow\] :is\(\.pt-silk-stage__lightfield,\.pt-silk-stage__spark\)\{\s*animation:none!important/)
})

test('mobile uses the pre-rendered static silk while desktop keeps independent SVG animation',()=>{
 const page=read('PortfolioV2.jsx'),backdrop=read('PortfolioBackdrop.jsx'),css=read('silk-motion.css')
 assert.match(page,/svgMotion=\{revealScope&&device==='desktop'\}/)
 assert.match(backdrop,/!svgMotion&&<canvas/)
 assert.match(backdrop,/rasterizeSilk\(svg,canvas.current,size.width,size.height/)
 assert.match(backdrop,/Math.abs\(old.height-height\)<=\(device==='mobile'\?8:0\)/)
 assert.match(css,/\.dv2-silk-static\[data-bitmap=ready\] \.dv2-silk-bitmap\{animation:none;transform:none\}/)
 assert.match(backdrop,/setBitmap\(previous=>ok\|\|previous\)/)
})
