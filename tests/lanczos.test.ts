import test from 'node:test'
import assert from 'node:assert/strict'
import { enlarge } from '../lib/utilities/lanczos'

test('all three scales preserve constant color and alpha at the borders',()=>{
  for(const factor of [2,3,4]){
    const pixel=[46,129,200,95]
    const output=enlarge(new Uint8ClampedArray(pixel),1,1,factor)
    assert.deepEqual(Array.from(output),Array.from({length:factor*factor},()=>pixel).flat())
  }
})

test('a transparent red pixel adds no red to the adjacent blue edge',()=>{
  const result=enlarge(Uint8ClampedArray.from([255,0,0,0,0,0,255,255]),2,1,3)
  assert.ok(result.some((n,i)=>i%4===3 && n>0 && n<255))
  for(let i=0;i<result.length;i+=4) if(result[i+3]) {
    assert.equal(result[i],0)
    assert.equal(result[i+2],255)
  }
})

test('rejects oversized output before allocating it',()=>{
  assert.throws(()=>enlarge(new Uint8ClampedArray(0),4000,3000,4),/16 MP/)
})
