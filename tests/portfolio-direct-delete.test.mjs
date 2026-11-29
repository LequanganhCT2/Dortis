import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../src/features/portfolio/'+p,import.meta.url),'utf8')
test('direct delete handle is gated to selected editing layer and authorized callback',()=>{
 const renderer=read('v2/PortfolioV2.jsx'),page=read('templates/PublishedPortfolio.jsx')
 assert.ok(renderer.includes('active&&editing&&!textEditing&&editor.onDeleteLayer'))
 assert.ok(renderer.includes('editor.onDeleteLayer(section.id,{id:key,kind,custom})'))
 assert.ok(page.includes('onDeleteLayer={editorActive?deleteLayer:undefined}'))
})
test('direct delete handle confirms and isolates pointer events from dragging',()=>{
 const source=read('v2/PortfolioV2.jsx').split('className="dv2-layer-delete"')[1].split('</button>')[0]
 assert.ok(source.includes('onPointerDown={e=>e.stopPropagation()}'))
 assert.ok(source.includes('onClick={e=>{e.stopPropagation();'))
 assert.ok(source.includes('window.confirm('))
 assert.ok(source.includes('disabled={editor.layerDeleteBusy}'))
})
