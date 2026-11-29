import test from 'node:test'
import assert from 'node:assert/strict'
import {chooseSharedTemplate,PORTFOLIO_PALETTES,portfolioPalette,visiblePortfolioSections} from '../src/features/portfolio/v2/portfolioDomain.js'
test('single active template for new portfolios; keep old records untouched',()=>{const rows=[{slug:'old',status:'archived'},{slug:'silk-flow',status:'active'},{slug:'template-1',status:'active'}];assert.equal(chooseSharedTemplate(rows).slug,'template-1');assert.equal(rows.length,3)})
test('all eight palettes selectable independently of template',()=>{assert.equal(PORTFOLIO_PALETTES.length,8);for(const p of PORTFOLIO_PALETTES)assert.equal(portfolioPalette(p.id),p)})
test('published section order and visibility without mutation',()=>{const view={sections:[{id:'a'},{id:'b'},{id:'c'}]};assert.deepEqual(visiblePortfolioSections(view,{contentBlockOrder:['c','a'],contentBlockHidden:{b:true}}).map(s=>s.id),['c','a']);assert.equal(view.sections.length,3)})
