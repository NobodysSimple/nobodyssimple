import test from 'node:test';
import assert from 'node:assert/strict';
import {profileMarkup,journeyMarkup,classHeading,classTreeCard} from '../../explorer-reference.mjs';
import {sanctuaryMarkup} from '../../explorer-sanctuary.mjs';
const count=(s,href)=>s.split('href="'+href+'"').length-1;
test('domain selection and actual opening are distinct; no fabricated discoveries',()=>{const html=profileMarkup();assert.equal((html.match(/data-ref-domain="/g)||[]).length,10);assert.equal(count(html,'#explorer/domain/heart'),1);assert.equal(count(html,'#explorer/class'),1);assert.equal(count(html,'#guide'),1);assert.match(html,/Nothing saved here yet/);assert.doesNotMatch(html,/I feel more at ease/);});
test('class has one skill tree entrance',()=>assert.equal(count(classHeading()+classTreeCard(),'#journey/skills'),1));
test('journey has one mission action with real progress',()=>{const html=journeyMarkup({title:'My goal',mission:{title:'Notice a limit',description:'Practice',href:'#journey/mission/boundary'},completed:[true,false,false,false,false]});assert.equal(count(html,'#journey/mission/boundary'),1);assert.match(html,/value="1"/);assert.doesNotMatch(journeyMarkup(),/<progress/);assert.equal(count(journeyMarkup({safety:true}),'#support'),1);});
test('Home resident routes are not repeated as standalone buttons',()=>{for(const r of ['#wisbody','#world/atlas','#learn','#inventory/tools','#guide','#messages','#navigate'])assert.equal(count(sanctuaryMarkup(),r),1,r);});
