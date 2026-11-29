import test from 'node:test'
import assert from 'node:assert/strict'
import {nextPageStop,wheelDirection,activePageIndex} from '../src/features/portfolio/v2/pageNavigation.js'
test('wheel advances one page and reverses even after fractional scroll',()=>{
 assert.equal(nextPageStop([0,700,1400,1900],0,1),700)
 assert.equal(nextPageStop([0,700,1400],703,-1),0)
 assert.equal(nextPageStop([0,700,1400],703,1),1400)
 assert.equal(nextPageStop([0,700,1400],1400,1),undefined)
})
test('wheel ignores pinch zoom, horizontal and negligible movements',()=>{
 assert.equal(wheelDirection({deltaX:0,deltaY:120}),1)
 assert.equal(wheelDirection({deltaX:0,deltaY:-120}),-1)
 assert.equal(wheelDirection({deltaX:0,deltaY:120,ctrlKey:true}),0)
 assert.equal(wheelDirection({deltaX:50,deltaY:10}),0)
})
test('active page follows actual edges including tall mobile pages',()=>{
 assert.equal(activePageIndex([0,700,2500,3100],2300),1)
 assert.equal(activePageIndex([0,700,2500,3100],2505),2)
 assert.equal(activePageIndex([30,700],10),0)
})
