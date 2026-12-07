import test from 'node:test';
import assert from 'node:assert/strict';
import {reputationTheoryMarkup,depthReadingMarkup} from '../../ns-learn-depth.mjs';
import {reputationRepairModels} from '../../learn-content/reputation-repair-models.mjs';
test('reputation repair theory has applied models, linked evidence and two competing routes',()=>{
 const html=reputationTheoryMarkup();assert.equal(reputationRepairModels.models.length,4);
 assert.match(html,/10\.1016\/j\.jesp\.2014\.04\.013/);
 assert.match(html,/10\.1177\/1745691619873350/);
 assert.match(html,/negative reinforcement/);assert.match(html,/Reputation protection/);
 assert.match(html,/educational hypothesis/);assert.equal((html.match(/class="ns-theory-diagram"/g)||[]).length,5);
});
test('only the opening reputation lesson receives the new theory section',()=>{
 const avatar=()=>'',opening=depthReadingMarkup({atlasRecord:{id:'01-022'}},{},avatar),other=depthReadingMarkup({atlasRecord:{id:'01-001'}},{},avatar);
 assert.match(opening,/4\. Theoretical models of this process/);assert.doesNotMatch(opening,/4\. What does the scientific literature tell us/);
 assert.match(other,/4\. What does the scientific literature tell us/);assert.doesNotMatch(other,/ns-theory-integrated/);
 assert.match(opening,/Something to practise/);
});
