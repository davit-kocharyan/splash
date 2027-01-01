import test from 'node:test';
import assert from 'node:assert/strict';
import {loadTS} from './load-ts.mjs';
const {fishExpression}=await loadTS('../src/fish-expression.ts');
const neutral={effort:.25,speed:.8,impact:0,focus:0,air:false};
test('each portrait blink meets, reopens immediately, and eases all the way to neutral',()=>{
 for(let fish=0;fish<7;fish++){
  const end=2*(4.6+fish*.17)-fish*1.13,at=t=>fishExpression(end+t,fish,neutral).lid;
  assert.ok(at(-.16)>.999);
  let previous=at(-.16);
  for(let ms=159;ms>=1;ms--){const open=at(-ms/1000);assert.ok(open<previous);previous=open}
  assert.ok(previous<.001);assert.equal(at(.001),0);
 }
});
test('airborne joy softens concentration and gives way to the splash reaction on entry',()=>{
 const focused={...neutral,speed:2,focus:.5};
 const leap=fishExpression(1,0,{...focused,air:true,airJoy:1});
 assert.equal(leap.joy,1);assert.ok(leap.lid<fishExpression(1,0,focused).lid);
 assert.equal(fishExpression(1,0,{...neutral,air:true}).joy,0);
 const landing=fishExpression(1,0,{...neutral,airJoy:.8,impact:1});
 assert.equal(landing.joy,0);assert.ok(landing.lid>.4&&landing.lid<.7);
});
