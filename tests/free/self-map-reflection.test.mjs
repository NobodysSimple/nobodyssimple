import test from 'node:test';
import assert from 'node:assert/strict';
import {DOMAINS,DOMAIN_REFLECTIONS,FIVE_PS,selfMapRight,saveProfile,profileRecords} from '../../ns-self-map.mjs';
import {readWorkspace} from '../../ns-field-guide-workspace-data.mjs';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const keys=['body','present','past','strengths','challenges','contradictions','future'];
test('all thirteen domains have seven distinct prompts and optional evidence links',()=>{
 const d=readWorkspace(storage()).data,all=[];
 assert.equal(DOMAINS.length,13);
 for(const domain of DOMAINS){
  const r=DOMAIN_REFLECTIONS[domain.id],html=selfMapRight(d,domain.id);
  assert.deepEqual(Object.keys(r.prompts),keys);
  assert.equal(domain.prompt,r.prompts.body);
  assert.ok(r.sources.length>=2);
  assert.match(html,/What informs these questions/);
  assert.match(html,/not validated assessment items/);
  assert.match(html,/Start with one question/);
  for(const k of keys){assert.ok(r.prompts[k].length>60);assert.ok(html.includes('name="'+k+'"'));all.push(r.prompts[k]);}
 }
 assert.equal(new Set(all).size,91);
});
test('5Ps include uncertainty, linking, a practical action and evidence notes',()=>{
 const html=selfMapRight(readWorkspace(storage()).data,'class');
 assert.equal(FIVE_PS.length,5);
 assert.match(html,/not proven causes/);assert.match(html,/what does not fit/);assert.match(html,/when to review or revise/);
 assert.match(html,/My Creed/);assert.match(html,/What informs these questions/);
});
test('existing domain records retain their field names and values',()=>{
 const s=storage(),r=saveProfile(s,'identity',{body:'My own words',past:'Earlier notes',future:'My aim'});
 const d=readWorkspace(s).data;
 assert.equal(profileRecords(d,'identity')[0].fields.past,'Earlier notes');
 assert.match(selfMapRight(d,'identity'),/My own words/);
 assert.match(selfMapRight(d,'identity'),/Earlier notes/);
 assert.equal(saveProfile(s,'identity',{body:'My own words',past:'Earlier notes',future:'My aim'},r.id,r.revision).revision,r.revision);
});
