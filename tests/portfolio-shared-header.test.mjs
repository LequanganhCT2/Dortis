import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {headerTheme,headerProgress,headerScrollLeft} from '../src/shared/ui/section-header/headerModel.js'
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
test('shared header provides eight independent palette themes',()=>{
 const palettes=['red-gold','red-white','yellow-white','black-white','ice-blue','seafoam-white','silver-white','navy-white']
 const themes=palettes.map(headerTheme)
 assert.equal(new Set(themes.map(x=>x['--dh-mid'])).size,8)
 for(const tokens of themes)assert.equal(Object.keys(tokens).length,11)
 assert.deepEqual(headerTheme('unknown'),headerTheme('red-gold'))
})
test('header progress and horizontal recenter clamp without moving visible tabs',()=>{
 assert.equal(headerProgress(1,4),.5)
 assert.equal(headerProgress(-1,0),0)
 const base={scrollLeft:50,scrollWidth:800,clientWidth:300,outerLeft:0,outerRight:300}
 assert.equal(headerScrollLeft({...base,innerLeft:20,innerRight:100}),50)
 assert.equal(headerScrollLeft({...base,innerLeft:280,innerRight:380}),230)
 assert.equal(headerScrollLeft({...base,scrollLeft:0,innerLeft:0,innerRight:30}),0)
})
test('header styles isolated in CSS module and page controller only publishes selection',()=>{
 const css=read('src/shared/ui/section-header/SectionHeader.module.css')
 const page=read('src/features/portfolio/v2/portfolio-v2.css')
 const renderer=read('src/features/portfolio/v2/PortfolioV2.jsx')
 const controller=read('src/features/portfolio/v2/pageNavigation.js')
 assert.doesNotMatch(css,/\.dv2|\.pt-site|backdrop-filter|@keyframes|!important/)
 assert.match(css,/prefers-reduced-motion/)
 assert.match(css,/margin-inline:auto/)
 assert.doesNotMatch(page,/\.dv2-nav/)
 assert.match(renderer,/<SectionHeader ref=\{header\}/)
 assert.match(controller,/onActive\?\.\(index\)/)
 assert.doesNotMatch(controller,/aria-current|--dv2-nav-progress/)
})
