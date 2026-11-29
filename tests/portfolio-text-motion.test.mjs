import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {textMotionParts} from '../src/features/portfolio/v2/textMotion.js'
test('Vietnamese grapheme animation preserves accents, emoji and whitespace',()=>{
 const s='Vie\u0323\u0302t Nam 🇻🇳\nĐỏ'
 const parts=textMotionParts(s,'title')
 assert.equal(parts.map(p=>p.value).join(''),s)
 assert.ok(parts.some(p=>p.value==='e\u0323\u0302'))
 assert.ok(parts.some(p=>p.value==='🇻🇳'))
 assert.equal(parts[0].delay,0);assert.equal(parts[1].delay,34)
 assert.ok(parts.some(p=>p.value==='\n'&&p.delay===null))
})
test('script fonts keep joined letters in whole words',()=>{
 const s='Long Nhật'
 for(const p of [textMotionParts(s,'eyebrow','dancing'),textMotionParts(s,'eyebrow','default',true)]){
  assert.deepEqual(p.map(x=>x.value),['Long',' ','Nhật'])
  assert.deepEqual(p.map(x=>x.delay),[0,null,85])
 }
})
test('long body text remains unchanged and bounds animated spans and delay',()=>{
 const s=Array.from({length:500},(_,i)=>'từ'+i).join(' ')+'\n\nKết thúc.'
 const p=textMotionParts(s,'body'),animated=p.filter(x=>x.delay!==null)
 assert.equal(p.map(x=>x.value).join(''),s)
 assert.ok(animated.length<=34);assert.ok(animated.every(x=>x.delay<=760))
})
test('text CSS is scoped to active pages and paused on exit',()=>{
 const read=p=>readFileSync(new URL('../src/features/portfolio/v2/'+p,import.meta.url),'utf8')
 const css=read('text-motion.css')
 assert.match(css,/data-reveal-active/)
 assert.match(css,/data-page-exit/)
 assert.match(css,/animation-play-state:paused/)
 assert.match(css,/prefers-reduced-motion:reduce/)
 assert.doesNotMatch(css,/display:inline-block|font-size:|letter-spacing:|infinite/)
 assert.match(read('PortfolioV2.jsx'),/textLayer&&text&&!editing&&editor.publicPage&&!editor.studioActive/)
})
