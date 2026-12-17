import test from 'node:test';
import assert from 'node:assert/strict';
import { propose, canNudge, gardenMessage } from '../src/shared/companion.ts';
import { isSnapshot } from '../server/validation.mjs';
import { momentum } from '../src/shared/domain.ts';
import { readFileSync } from 'node:fs';

const walk = { id:'walk', outside:true, open:true, preferred:'Full', planned:1020,
  window:{start:1020,end:1140}, minutes:{Full:30, Mini:15, Micro:5} };
const data = { enabled:true, resting:false, coverageComplete:true, now:1000, closes:1440, energy:'Low',
  busy:[{start:1080,end:1095}], habits:[walk], weather:{expires:1050,hours:[
    {start:1020,end:1080,rainMm:1}, {start:1080,end:1140,rainMm:0}
  ]}};
const first = input => propose(input).suggestions[0];
test('low energy + rain + 6 pm meeting gives a 6:15 Micro suggestion without edits',()=>{
  const before = structuredClone(data);
  assert.deepEqual(first(data),{id:'walk',size:'Micro',start:1095,end:1100,avoidedRain:true});
  assert.deepEqual(data,before);
});
test('manual choice wins, indoor activities ignore rain and missing sizes use the preference',()=>{
  assert.equal(first({...data,habits:[{...walk,manual:'Mini'}]}).size,'Mini');
  assert.equal(first({...data,habits:[{...walk,outside:false}]}).start,1020);
  assert.equal(first({...data,habits:[{...walk,minutes:{Full:30}}]}).size,'Full');
  assert.equal(first({...data,energy:'High'}).size,'Full');
  assert.equal(first({...data,energy:'Steady'}).size,'Mini');
});
test('stale, absent or incomplete weather cannot cause a rain move',()=>{
  for(const weather of [undefined,{...data.weather,expires:999},{...data.weather,hours:data.weather.hours.slice(0,1)}])
    assert.equal(first({...data,weather}).start,1020);
});
test('no pressure on rest, incomplete coverage, opt-out or finished items',()=>{
  for(const change of [{resting:true},{coverageComplete:false},{enabled:false},{habits:[{...walk,open:false}]}])
    assert.equal(first({...data,...change}),undefined);
});
test('plans avoid overlaps and never overrun close or guess a missing duration',()=>{
  const result=propose({...data,habits:[walk,{...walk,id:'read',outside:false,planned:1095},{...walk,id:'call',minutes:{}}]});
  assert.deepEqual(result.suggestions.map(s=>s.start),[1095,1020]);
  assert.deepEqual(result.review,['call']);
  assert.deepEqual(propose({...data,closes:1024}).review,['walk']);
});
test('a rain-free start cannot hide precipitation before the end',()=>{
  const weather={expires:1050,hours:[{start:1020,end:1023,rainMm:0},{start:1023,end:1080,rainMm:1},data.weather.hours[1]]};
  assert.equal(first({...data,weather}).start,1095);
});
test('nudge budget, quiet hours, rest, dismissal and permission',()=>{
  const ok={enabled:true,reminders:true,resting:false,open:true,quiet:false,dismissed:false,sentToday:0,cap:2};
  assert.equal(canNudge(ok),true);
  for(const change of [{sentToday:2},{cap:0},{quiet:true},{dismissed:true},{open:false},{resting:true},{reminders:false}])
    assert.equal(canNudge({...ok,...change}),false);
});
test('garden messages describe a snapshot without spending resources',()=>{
  const state=Object.freeze({pending:1,needsCare:true,memory:'First bloom'});
  assert.match(gardenMessage(state),/pending/);
  assert.match(gardenMessage({...state,pending:0}),/barrel/);
  assert.equal(gardenMessage({...state,pending:0,needsCare:false}),'First bloom');
});
test('phase 0 synthetic preview export round trips through the snapshot validator',()=>{
  const raw=readFileSync(new URL('../docs/phase-0/sample-journal.json',import.meta.url),'utf8');
  const {version,...journal}=JSON.parse(raw);
  assert.equal(version,1);
  assert.equal(isSnapshot({revision:0,journal}),true);
  const restored=JSON.parse(JSON.stringify({version:1,...journal}));
  assert.deepEqual(restored,JSON.parse(raw));
  assert.deepEqual(momentum(restored,'2026-12-16'),momentum(journal,'2026-12-16'));
  assert.equal(momentum(restored,'2026-12-16').score,50);
});
