import test from 'node:test'
import assert from 'node:assert/strict'
import {photoFocusRect,pointInside,photoFlight} from '../src/features/portfolio/v2/photoFocus.js'
test('focus geometry centers the full displayed crop within desktop and mobile viewports',()=>{
 for(const [width,height] of [[1440,900],[390,844],[820,1180]]){
  const r=photoFocusRect({width:300,height:400},width,height)
  assert.ok(r.width<=width*.88+.001&&r.height<=height*.86+.001)
  assert.ok(Math.abs(r.width/r.height-.75)<.001)
  assert.equal(r.left+r.width/2,width/2)
  assert.equal(r.top+r.height/2,height/2)
 }
})
test('flight maps the centered frame to the exact original bounds and pointer zones are stable',()=>{
 const from={left:40,top:60,width:120,height:180},to={left:200,top:100,width:480,height:720}
 assert.equal(photoFlight(from,to),'translate3d(-160px,-40px,0) scale(0.25,0.25)')
 assert.ok(pointInside(from,42,62));assert.ok(!pointInside(from,170,62))
 assert.ok(pointInside(to,195,100,6))
})
