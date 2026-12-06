import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sanctuaryMarkup} from '../../explorer-sanctuary.mjs';
test('Sanctuary uses real reference art and five resident links, not a flattened UI',()=>{
 const html=sanctuaryMarkup();
 assert.match(html,/sanctuary-reference-scene\.webp/);
 assert.equal((html.match(/class="san-hotspot san-hotspot-/g)||[]).length,5);
 assert.match(html,/href="#world\/atlas" aria-label="Explore the noticeboard"/);
 for(const route of ['#navigate','#search','#support','#wisbody','#learn','#guide','#inventory/tools','#account'])assert.ok(html.includes('href="'+route+'"'),route);
 assert.match(html,/data-ns-open-checkin/);
 assert.ok(readFileSync(new URL('../../explorer-art/sanctuary-reference-scene.webp',import.meta.url)).length>50000);
});
test('guest, returning user and locked account do not display invented progress',()=>{
 assert.doesNotMatch(sanctuaryMarkup(),/<progress/);
 assert.match(sanctuaryMarkup({resume:{title:'My goal',href:'#journey/mission/observation',completed:2}}),/value="2"/);
 assert.match(sanctuaryMarkup({locked:true}),/Unlock my journey/);
 assert.doesNotMatch(sanctuaryMarkup({locked:true}),/<progress/);
});
