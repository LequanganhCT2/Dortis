import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {textMotionParts} from '../src/features/portfolio/v2/textMotion.js'
import {ambientLayers} from '../src/features/portfolio/v2/ambientMotion.js'
const read=p=>readFileSync(new URL('../src/features/portfolio/v2/'+p,import.meta.url),'utf8')
test('short descriptions animate complete Vietnamese graphemes without losing whitespace',()=>{
 const s='Đẹp quá!\nVie\u0323\u0302t Nam'
 const p=textMotionParts(s,'body')
 assert.equal(p.map(x=>x.value).join(''),s)
 assert.equal(p[0].value,'Đ');assert.equal(p[1].value,'ẹ')
 assert.ok(p.some(x=>x.value==='e\u0323\u0302'))
})
test('description wave visits all text units with bounded animation batches',()=>{
 const a={dataset:{revealRole:'body'}},b={dataset:{revealRole:'note'}}
 assert.equal(ambientLayers([a,b]).get('description'),a)
 const css=read('description-motion.css')
 assert.doesNotMatch(read('AnimatedText.jsx'),/rank<12/)
 assert.match(read('descriptionWave.js'),/WAVE_BATCH=19/)
 assert.match(read('descriptionWave.js'),/WAVE_STAGGER=80/)
 assert.match(read('descriptionWave.js'),/cursor\+\+/)
 assert.match(read('descriptionWave.js'),/data-text-id\]\[data-reveal-order\]/)
 assert.match(read('AnimatedText.jsx'),/data-dv2-text-wave/)
 assert.match(css,/data-dv2-text-wave/)
 assert.doesNotMatch(css,/top:-?\.?\d+em|infinite/)
 assert.match(css,/data-page-exit/)
 assert.match(css,/data-ambient-paused/)
 assert.match(css,/prefers-reduced-motion/)
})
test('snow is sparse, decorative, active-only and stops on departure',()=>{
 const css=read('snowfall.css'),jsx=read('Snowfall.jsx')
 assert.match(jsx,/length:12/)
 assert.match(jsx,/aria-hidden="true"/)
 assert.match(css,/data-reveal-active\]:not\(\[data-page-exit\]\)/)
 assert.match(css,/nth-child\(n\+6\)/)
 assert.match(css,/pointer-events:none/)
 assert.match(css,/100cqh/)
 assert.match(css,/height:var\(--snow-size\)/)
 assert.match(css,/prefers-reduced-motion/)
 assert.match(read('PortfolioV2.jsx'),/revealScope&&<Snowfall\/>/)
})
