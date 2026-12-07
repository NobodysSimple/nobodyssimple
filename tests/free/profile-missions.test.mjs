import test from 'node:test';
import assert from 'node:assert/strict';
import {CAMPAIGNS,startCampaign,completeCampaignStep,completedCampaignSteps,missionMarkup,suggestedCampaigns} from '../../ns-profile-missions.mjs';
import {readWorkspace} from '../../ns-field-guide-workspace-data.mjs';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
test('ten campaigns have three specific branches and three authored missions each',()=>{assert.equal(CAMPAIGNS.length,10);for(const c of CAMPAIGNS){assert.equal(c.branches.length,3);for(const b of c.branches)assert.equal(b.steps.length,3);}assert.equal(new Set(CAMPAIGNS.flatMap(c=>c.branches.flatMap(b=>b.steps))).size,90);});
test('campaign selection and completed steps persist privately; stale or repeated completion rejected',()=>{const s=storage(),r=startCampaign(s,'anxiety','judgement','perpetuating','A safe conversation');assert.equal(r.visibility,'private');assert.equal(completedCampaignSteps(readWorkspace(s).data),0);const next=completeCampaignStep(s,'anxiety','judgement',r.revision,'Observed one pause');assert.equal(completedCampaignSteps(readWorkspace(s).data),1);assert.throws(()=>completeCampaignStep(s,'anxiety','judgement',r.revision));assert.match(missionMarkup(readWorkspace(s).data,'anxiety','judgement'),/Observed one pause/);assert.equal(next.fields.factor,'perpetuating');});

test('formulation suggestions are transparent, optional and never infer from private text',()=>{assert.deepEqual(suggestedCampaigns('perpetuating'),['anxiety','boundaries','motivation']);assert.deepEqual(suggestedCampaigns('unknown'),[]);});
