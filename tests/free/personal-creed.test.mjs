import test from 'node:test';
import assert from 'node:assert/strict';
import {creedMarkup,saveProfile,profileRecords,selfMapRight} from '../../ns-self-map.mjs';
import {readWorkspace} from '../../ns-field-guide-workspace-data.mjs';
const storage=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};};
test('creed supports standalone writing, private saved profile and later edits',()=>{
 const s=storage(),r=saveProfile(s,'class',{creed:'I can take my time.\nI can ask for help.'});
 assert.equal(r.fields.creed,'I can take my time.\nI can ask for help.');
 const data=readWorkspace(s,{importLegacy:false}).data;
 assert.equal(profileRecords(data,'class')[0].visibility,'private');
 assert.match(selfMapRight(data,'class'),/My Creed/);
 const next=saveProfile(s,'class',{presenting:'A difficult week',creed:'I can rest.'},r.id,r.revision);
 assert.equal(next.fields.creed,'I can rest.');
});
test('creed output escapes markup and supports multiple affirmations',()=>{const html=creedMarkup('<script>bad</script>\nI can rest.');assert.ok(!html.includes('<script>'));assert.match(html,/&lt;script&gt;/);assert.match(html,/I can rest/);});
