import test from 'node:test'
import assert from 'node:assert/strict'
import {silkBitmapSize} from '../src/features/portfolio/v2/silkBitmap.js'
test('silk full document bitmap stays within bounded texture size',()=>{
 for(const [w,h] of [[1920,10000],[390,18000],[5000,30000],[320,500]]){
  const s=silkBitmapSize(w,h);assert.ok(s.width<=4096&&s.height<=8192&&s.width*s.height<=8000000)
  assert.ok(Math.abs(s.width/s.height-w/h)<.005)
 }
})
test('small backdrop avoids upscale',()=>assert.deepEqual(silkBitmapSize(320,500),{width:320,height:500}))
