import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';const {surfaceStep,meaningfulSplash,splashStrength}=await loadTS('../src/surface.ts');
test('idle fish settles into a slow surface float without crossing the waterline',()=>{for(const dt of [1/30,1/60,1/120]){let y=130,vy=0,t=0;const settled=[];while(t<15){({y,vy}=surfaceStep(y,vy,t,dt));t+=dt;assert.ok(y>0);if(t>3){settled.push(y);assert.ok(Math.abs(vy)<2)}}assert.ok(Math.max(...settled)-Math.min(...settled)<3.2)}});
test('released water-entry momentum settles without another automatic jump',()=>{for(const velocity of [150,350,600]){let y=2,vy=velocity;for(let t=0;t<6;t+=1/60){({y,vy}=surfaceStep(y,vy,t,1/60));assert.ok(y>0&&y<50)}assert.ok(y>6&&y<10)}});
test('small surface crossings are silent while genuine leaps retain splash feedback',()=>{for(const v of [-50,-8,0,15,100])assert.equal(meaningfulSplash(v,2),false);assert.equal(meaningfulSplash(-250),true);assert.equal(meaningfulSplash(300,200),true);assert.equal(meaningfulSplash(60,20),true)});

test('spray gains strength with launch speed, landing speed and measured airtime height, up to a fixed budget',()=>{
 assert.ok(splashStrength(-120)<splashStrength(-320));
 assert.ok(splashStrength(280,25)<splashStrength(280,190));
 assert.ok(splashStrength(280,190)<splashStrength(470,190));
 assert.equal(splashStrength(1400,1200),1.9);
});
