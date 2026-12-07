import test from 'node:test';
import assert from 'node:assert/strict';
import {SCENES,cleanSanctuary,readSanctuary,saveSanctuary,sceneMarkup,sanctuaryMarkup} from '../../ns-sanctuary.mjs';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
test('all six environments have adjustable objects and actual artwork',()=>{
 assert.equal(SCENES.length,6);
 for(const s of SCENES){const state=cleanSanctuary({selected:s.id});assert.ok(s.props.length>=4);const html=sceneMarkup(state);assert.ok(html.includes(s.name));assert.match(html,/<svg/);for(const p of s.props)assert.ok(html.includes('data-san-layer="'+p.id+'"'));state.scenes[s.id].props[s.props[0].id]=false;assert.ok(!sceneMarkup(state).includes('data-san-layer="'+s.props[0].id+'"'));}
});
test('scene choices persist independently and accounts are isolated',()=>{
 const s=storage(),a=cleanSanctuary({selected:'forest'});a.scenes.forest.light='night';a.scenes.forest.props.fireflies=false;a.scenes.sensory.character=false;saveSanctuary(s,'one',a);const b=readSanctuary(s,'one');assert.equal(b.selected,'forest');assert.equal(b.scenes.forest.light,'night');assert.equal(b.scenes.forest.props.fireflies,false);assert.equal(b.scenes.sensory.character,false);assert.equal(b.scenes.beach.light,'day');assert.equal(readSanctuary(s,'two').selected,'countryside');assert.equal(readSanctuary(s,null).scenes.forest.props.fireflies,true);
});
test('bad values are rejected and original routes are retained',()=>{
 const s=cleanSanctuary({selected:'<script>',scenes:{forest:{light:'invalid',character:'yes',props:{fireflies:0}}}});assert.equal(s.selected,'countryside');assert.equal(s.scenes.forest.light,'day');assert.equal(s.scenes.forest.character,true);assert.equal(s.scenes.forest.props.fireflies,true);const html=sanctuaryMarkup(s);assert.doesNotMatch(html,/<script|autoplay/);assert.match(html,/data-life-quiet/);for(const r of ['#tool/grounding','#lifestyle/focus','#stim-space','#wisbody'])assert.ok(html.includes('href="'+r+'"'));assert.equal((html.match(/name="sanctuary-place"/g)||[]).length,6);
});