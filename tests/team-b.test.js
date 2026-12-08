import test from 'node:test';
import assert from 'node:assert/strict';
import {planLearning, matchingPeers, relatedNodes, readWorkspace, saveWorkspace, upsertMistake} from '../public/js/core/team-b.js';
const nodes=[{id:'a',deps:[],duration:'10 phút',courseId:'x'},{id:'b',deps:['a'],duration:'20 phút',courseId:'x'},{id:'c',deps:[],duration:'5 phút',courseId:'y'}];
test('roadmap respects prerequisite order and time',()=>{
  const p=planLearning(nodes,{},['b'],'practice',30);
  assert.deepEqual(p.planned.map(x=>x.id),['a','b']);assert.equal(p.used,30);
  assert.equal(planLearning(nodes,{},['b'],'practice',20).planned.some(x=>x.id==='b'),false);
});
test('mastered prerequisites are skipped and cyclic data does not hang',()=>{
  assert.equal(planLearning(nodes,{a:'clear'},['b'],'exam',20).planned[0].id,'b');
  assert.equal(planLearning([{id:'x',deps:['y']},{id:'y',deps:['x']}],{},[],'exam',50).blocked.length,2);
});
test('related content is cross-course and ignores missing nodes',()=>{
  assert.equal(relatedNodes('a',nodes,[['a','b','same'],['a','c','related'],['a','missing','missing']])[0].node.id,'c');
  assert.equal(relatedNodes('a',nodes,[['a','b','same']]).length,0);
});
test('workspace storage uses separate account keys and supports edits',()=>{
  const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
  const w=readWorkspace('alice',storage);
  w.mistakes=upsertMistake(w.mistakes,{id:'1',error:'first'});
  w.mistakes=upsertMistake(w.mistakes,{id:'1',error:'edited'});
  saveWorkspace('alice',w,storage);
  assert.equal(readWorkspace('alice',storage).mistakes[0].error,'edited');
  assert.equal(readWorkspace('bob',storage).mistakes.length,0);
});
test('peer matching filters course and topic',()=>{
  const list=[{id:'1',courseId:'x',nodeId:'a',goal:'Ôn thi'},{id:'2',courseId:'y',nodeId:'a',goal:'Ôn thi'}];
  assert.equal(matchingPeers(list,'x','a','ôn thi').length,1);
  assert.equal(matchingPeers(list,'x','z','ôn thi').length,0);
});
