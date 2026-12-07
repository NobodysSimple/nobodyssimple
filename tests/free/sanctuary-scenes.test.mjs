import test from 'node:test';
import assert from 'node:assert/strict';
import {SCENES,cleanSanctuary,readSanctuary,saveSanctuary,sceneMarkup,sanctuaryMarkup,sceneSlots,inventoryOptions,inventoryMarkup,localLighting} from '../../ns-sanctuary.mjs';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
test('six full-page scenes with interactive object inventories and illustrated alternatives',()=>{
 assert.equal(SCENES.length,6);
 for(const s of SCENES){const state=cleanSanctuary({selected:s.id});const html=sceneMarkup(state);assert.match(html,/sanctuary-illustration/);assert.equal(sceneSlots(s.id).length,s.props.length+1);for(const slot of sceneSlots(s.id)){const options=inventoryOptions(s.id,slot.id);assert.equal(options.length,4);assert.equal(new Set(options.map(o=>o.id)).size,4);assert.ok(html.includes('data-san-slot="'+slot.id+'"'));assert.ok(inventoryMarkup(state,slot.id).includes('Currently equipped'));state.scenes[s.id].equipped[slot.id]=options[1].id;assert.ok(sceneMarkup(state).includes('data-san-equipped="'+options[1].id+'"'));}}
});
test('lighting is automatic using device-local hours; boundaries are explicit',()=>{
 for(const [h,expected] of [[0,'night'],[4,'night'],[5,'dawn'],[7,'day'],[16,'day'],[17,'golden'],[19,'dusk'],[21,'night'],[23,'night']]){const d=new Date(2026,11,7,h,0);assert.equal(localLighting(d),expected);assert.ok(sceneMarkup(null,d).includes('data-san-light="'+expected+'"'));}
});
test('old checkbox preferences migrate; saved equipment is independent by scene and account',()=>{
 const s=storage(),a=cleanSanctuary({selected:'forest',scenes:{forest:{props:{fireflies:false},light:'night'},sensory:{character:false}}});assert.equal(a.scenes.forest.equipped.fireflies,'none');assert.equal(a.scenes.sensory.equipped.character,'none');a.scenes.forest.equipped.lantern='candle';saveSanctuary(s,'one',a);const b=readSanctuary(s,'one');assert.equal(b.selected,'forest');assert.equal(b.scenes.forest.equipped.lantern,'candle');assert.equal(b.scenes.countryside.equipped.lantern,'lantern');assert.equal(readSanctuary(s,'two').selected,'countryside');assert.equal(readSanctuary(s,null).scenes.forest.equipped.fireflies,'fireflies');
});
test('bad values are rejected, original routes retained, and no manual lighting or object panel',()=>{
 const state=cleanSanctuary({selected:'<script>',scenes:{forest:{equipped:{lantern:'<script>'}}}});assert.equal(state.selected,'countryside');assert.equal(state.scenes.forest.equipped.lantern,'forest-lantern');const html=sanctuaryMarkup(state);assert.doesNotMatch(html,/<script|autoplay|Make this space yours|data-san-light-choice/);assert.match(html,/data-life-quiet/);for(const r of ['#tool/grounding','#lifestyle/focus','#stim-space','#wisbody'])assert.ok(html.includes('href="'+r+'"'));
});