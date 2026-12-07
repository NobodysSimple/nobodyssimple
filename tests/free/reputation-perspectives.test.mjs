import test from 'node:test';
import assert from 'node:assert/strict';
import {depthReadingMarkup} from '../../ns-learn-depth.mjs';
import {actor,receiver,receiverModels,sources} from '../../learn-content/reputation-repair-perspectives.mjs';
test('two distinct perspectives have equally weighted, referenced clinical and coaching tools',()=>{
 for(const side of [actor,receiver]){
  assert.equal(side.clinical.length,4);assert.equal(side.coaching.length,2);
  for(const t of [...side.clinical,...side.coaching]){
   assert(t.why&&t.when&&t.evidence&&t.example);assert(t.steps.length>=4);assert(t.refs.every(r=>sources[r]?.url.startsWith('https://')));
  }
  assert.equal(side.homework.prompts.length,6);
 }
 assert.equal(receiverModels.length,4);assert.notEqual(actor.headline,receiver.headline);
});
test('only the intended lesson contains both complete views, with unique worksheet IDs',()=>{
 const render=id=>depthReadingMarkup({atlasRecord:{id}},{},()=>''),html=render('01-022');
 assert.match(html,/data-reputation-view="actor" hidden/);assert.match(html,/data-reputation-view="receiver">/);
 assert.equal((html.match(/class="ns-perspective-tool"/g)||[]).length,12);
 assert.equal((html.match(/6\. What to do: clinical tools/g)||[]).length,2);
 assert.equal((html.match(/7\. Put it into practice: coaching tools/g)||[]).length,2);
 const ids=[...html.matchAll(/id="(ns-hw-[^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,12);assert.equal(new Set(ids).size,12);
 assert.doesNotMatch(render('01-001'),/data-reputation-view/);
});
