import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compactLayoutMode,COMPACT_MODE_KEY,compactOrder,compactTextStyle,viewportVariant} from '../src/features/portfolio/v2/responsiveLayout.js'
import {frameStylesheet,parseFrameStylesheet,frameKey,normalizeFrame} from '../src/features/portfolio/v2/imageFrameModel.js'
const read=p=>readFileSync(new URL('../src/features/portfolio/'+p,import.meta.url),'utf8')
test('phone tablet desktop classification and automatic mode default',()=>{
 assert.deepEqual([390,680,681,768,1024,1025,1440].map(width=>viewportVariant(width)),['mobile','mobile','tablet','tablet','tablet','desktop','desktop'])
 assert.equal(compactLayoutMode({}),'auto')
})
test('compact manual mode roundtrips without removing existing per-device records',()=>{
 const records={[frameKey('gala','image:0','mobile')]:normalizeFrame({x:7,w:41},'mobile'),[COMPACT_MODE_KEY]:{kind:'layout',mode:'manual'}}
 const parsed=parseFrameStylesheet(frameStylesheet(records))
 assert.deepEqual(parsed,records);assert.equal(compactLayoutMode(parsed),'manual')
 delete parsed[COMPACT_MODE_KEY]
 assert.equal(compactLayoutMode(parseFrameStylesheet(frameStylesheet(parsed))),'auto')
 assert.ok(parsed['mobile/gala/image:0'])
})
test('compact order retains heading priority and sequential photo groups',()=>{
 const entries=[{id:'a',role:'image',y:10,x:55},{id:'b',role:'image',y:10,x:80},{id:'t',role:'title',y:24,x:7},{id:'s',role:'subtitle2',y:60,x:7},{id:'c',role:'image',y:80,x:55}]
 const result=compactOrder(entries)
 assert.deepEqual(result.map(e=>e.id),['t','a','b','s','c'])
 assert.equal(result[1].singlePhoto,false);assert.equal(result[4].singlePhoto,true)
})
test('desktop typography is inherited with readable responsive size and line height',()=>{
 const s=compactTextStyle({size:96,font:'poster',weight:700,color:'#abcdef',lineHeight:.7,align:'center'},'title')
 assert.match(s.fontSize,/clamp\(26px, 7\.5000cqw, 78px\)/)
 assert.match(s.fontFamily,/Barlow Condensed/);assert.equal(s.color,'#abcdef');assert.equal(s.textAlign,'center');assert.equal(s.fontWeight,700)
 assert.ok(s.lineHeight>=1.08)
 assert.match(compactTextStyle({size:20},'body').fontSize,/clamp\(15px,/)
})
test('auto responsive renderer uses grid flow, desktop crop and visible native scroll',()=>{
 const page=read('v2/PortfolioV2.jsx'),css=read('v2/responsive-layout.css'),published=read('templates/PublishedPortfolio.jsx')
 assert.match(page,/sourceDevice=autoResponsive\?'desktop':device/)
 assert.match(page,/frameForItem\(content,section,item,'desktop'/)
 assert.match(page,/compactTextStyle\(textDesign,role/)
 assert.match(css,/grid-area:auto;grid-column:1\/-1/)
 assert.match(css,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/)
 assert.match(css,/visibility:visible;opacity:1/)
 assert.match(published,/variant==='desktop'\?'desktop':'mobile'/)
 assert.match(read('templates/StudioPanel.jsx'),/Tự động theo Desktop/)
})

test('later custom title remains between photo groups and landscape tablets stay compact',()=>{
 const items=[{id:'title',role:'title',y:15},{id:'a',role:'image',y:30},{id:'gala-heading',role:'title',y:55},{id:'b',role:'image',y:75}]
 assert.deepEqual(compactOrder(items).map(e=>e.id),['title','a','gala-heading','b'])
 assert.equal(viewportVariant(1180,true),'tablet')
 assert.equal(viewportVariant(1366,true),'tablet')
 assert.equal(viewportVariant(1180,false),'desktop')
})

test('name and nickname stay adjacent even when the desktop photo lies between them',()=>{
 const items=[{item:{id:'title'},role:'title',y:12},{item:{id:'image:0'},role:'image',y:30},{item:{id:'nick'},role:'eyebrow',y:78},{item:{id:'gala'},role:'title',y:90}]
 const result=compactOrder(items)
 assert.deepEqual(result.map(e=>e.item.id),['title','nick','image:0','gala'])
 assert.equal(result[0].identityPart,'name');assert.equal(result[1].identityPart,'nickname')
 assert.equal(result[2].singlePhoto,true)
})
test('compact pages reserve a viewport, clip their own content and show only active layers',()=>{
 const css=read('v2/responsive-layout.css'),page=read('v2/PortfolioV2.jsx'),nav=read('v2/pageNavigation.js')
 assert.match(css,/min-height:calc\(100svh - 56px\)/)
 assert.match(css,/overflow:clip/)
 assert.match(css,/\.dv2-page:not\(\[data-reveal-active\]\) > :is\(\.dv2-layer,\.dv2-links\)\{\s*visibility:hidden;opacity:0;pointer-events:none/)
 assert.match(css,/data-identity-part=nickname/)
 assert.match(page,/isolatedPages:autoResponsive&&revealEnabled/)
 assert.match(nav,/strict:pageWheel\|\|isolatedPages/)
 assert.match(nav,/createDirectPageTransition\(/)
 assert.match(nav,/scroll:top=>window.scrollTo\(\{top,behavior:'instant'\}\)/)
})

test('compact arrivals fade slowly without reviving inactive or outgoing sections',()=>{
 const css=read('v2/responsive-layout.css')
 assert.match(css,/@keyframes dv2-compact-page-arrive/)
 assert.match(css,/\.dv2-page\[data-reveal-active\]:not\(\[data-page-exit\]\) > :is\(\.dv2-layer,\.dv2-links\)\{\s*animation:dv2-compact-page-arrive 780ms/)
 assert.match(css,/prefers-reduced-motion:reduce/)
 assert.match(css,/0%\{opacity:\.12;transform:translate3d\(0,12px,0\)\}/)
 assert.match(css,/\.dv2-page:not\(\[data-reveal-active\]\) > :is\(\.dv2-layer,\.dv2-links\)\{\s*visibility:hidden;opacity:0/)
})
