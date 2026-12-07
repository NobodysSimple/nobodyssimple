import test from 'node:test';
import assert from 'node:assert/strict';
import {validateGraph,personalTree,skillStatus,recordSkill,reviewedRecommendations,chapterStates} from '../../explorer-journey.mjs';
import {blankExplorer} from '../../explorer-store.mjs';
import {cleanGear,avatarSVG,discoveriesFor,normaliseConnections} from '../../explorer-profile.mjs';
import {suggestPaths} from '../../explorer-rules.mjs';
test('graph retains prerequisites and rejects cycles',()=>{assert.equal(validateGraph(),true);assert.ok(personalTree('connection','boundary').some(x=>x.id==='preferences'));assert.throws(()=>validateGraph([{id:'a',prerequisites:['a']} ]));});
test('understanding, practice and application are distinct',()=>{let s=blankExplorer();s=recordSkill(s,'observation','understood');assert.equal(skillStatus(s,'observation'),'Understood');assert.throws(()=>recordSkill(s,'observation','applied'));s.history.push({path:'observation',event:'attempt'});assert.equal(skillStatus(s,'observation'),'Practised');s=recordSkill(s,'observation','applied');assert.equal(skillStatus(s,'observation'),'Applied (self-reported)');});
test('draft recommendations excluded by review gate',()=>assert.deepEqual(reviewedRecommendations([{id:'x',reviewStatus:'draft'}],new Set(['x'])),[]));
test('different mechanisms and unsafe context',()=>{assert.equal(suggestPaths({goal:'action',factors:['imperfection']}).paths[0].id,'imperfection');assert.equal(suggestPaths({goal:'action',factors:['load']}).paths[0].id,'first-step');assert.equal(suggestPaths({goal:'action',safety:true}).support,true);});
test('gear whitelisted and discoveries read without writes',()=>{assert.equal(cleanGear({hat:'<script>'}).hat,'trail');assert.doesNotMatch(avatarSVG({hat:'<script>'}),/<script>/);let writes=0;assert.deepEqual(discoveriesFor({getItem:()=>null,setItem:()=>writes++},'heart'),[]);assert.equal(writes,0);});
test('skip is not practice',()=>{const s=blankExplorer();s.history.push({path:'observation',event:'skip'});assert.equal(chapterStates(s,'observation')[3],false);});

test('formulation links remain user-defined and invalid self-links are rejected',()=>{assert.equal(normaliseConnections([{from:'presenting',to:'protective',kind:'possible',context:'Context'},{from:'presenting',to:'presenting',kind:'observed'}]).length,1);});

test('recorded stages require their own events, not inferred completion',()=>{const s=blankExplorer();s.formulation.path='observation';s.missions.observation='reviewed';s.history.push({path:'observation',event:'skip'},{path:'observation',event:'review'});assert.deepEqual(chapterStates(s,'observation'),[true,false,false,false,false]);s.history.push({path:'observation',event:'prepare'},{path:'observation',event:'attempt'});assert.deepEqual(chapterStates(s,'observation'),[true,false,true,true,false]);});
