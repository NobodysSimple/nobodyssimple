import test from 'node:test';
import assert from 'node:assert/strict';
import {createFocus,selectFocus,reviewFocus,setDailyIntention,activeFocuses,availablePractices,focusMarkup} from '../../ns-character-focus.mjs';
import {readWorkspace,saveRecord,live} from '../../ns-field-guide-workspace-data.mjs';
import {saveProfile} from '../../ns-self-map.mjs';
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const data=s=>readWorkspace(s,{importLegacy:false}).data;
test('focus is a single private practice linked to an existing map without copying it',()=>{
 const s=store(),map=saveProfile(s,'thinking',{body:'My own understanding'});
 const r=createFocus(s,{action:'Ask one question',cue:'When uncertain',domainId:'thinking'});
 assert.equal(r.type,'practice');assert.equal(r.visibility,'private');assert.deepEqual(r.links,[map.id]);
 assert.equal(activeFocuses(data(s)).length,1);assert.throws(()=>createFocus(s,{action:'another'}));
 assert.match(focusMarkup(data(s)),/Ask one question/);assert.doesNotMatch(focusMarkup(data(s),true),/Ask one question/);
});
test('review, put aside and resume reuse the same record and retain reflections',()=>{
 const s=store(),r=createFocus(s,{action:'Try a smaller step'});
 const x=reviewFocus(s,r.id,r.revision,{result:'noOpportunity'});
 assert.equal(x.events.length,1);assert.equal(x.events[0].done,false);
 assert.throws(()=>reviewFocus(s,r.id,r.revision,{result:'tried'}));
 const y=reviewFocus(s,x.id,x.revision,{decision:'remove'});
 assert.equal(activeFocuses(data(s)).length,0);assert.equal(availablePractices(data(s)).length,1);
 const z=selectFocus(s,y.id,y.revision);assert.equal(z.id,r.id);assert.equal(z.events.length,1);
 const end=reviewFocus(s,z.id,z.revision,{decision:'finish'});assert.equal(end.status,'done');
 assert.equal(activeFocuses(data(s)).length,0);assert.equal(live(data(s)).length,1);
});
test('invalid input and locked rendering never create or expose private content',()=>{
 const s=store();assert.throws(()=>createFocus(s,{action:' '}));assert.throws(()=>createFocus(s,{action:'X',domainId:'unknown'}));
 assert.equal(live(data(s)).length,0);
 const r=saveRecord(s,'practice',{title:'<script>secret</script>'});
 selectFocus(s,r.id,r.revision);assert.match(focusMarkup(data(s)),/&lt;script&gt;secret/);
 assert.doesNotMatch(focusMarkup(data(s),true),/secret/);assert.doesNotMatch(focusMarkup(null),/data-focus-create/);
});
test('checking off an intention can be undone without completing the underlying practice',()=>{
 const s=store(),r=createFocus(s,{action:'Ask for a pause'});
 const checked=setDailyIntention(s,r.id,r.revision,true);
 assert.equal(checked.status,'active');
 assert.match(focusMarkup(data(s)),/aria-label="Complete Ask for a pause" checked/);
 const undone=setDailyIntention(s,r.id,checked.revision,false);
 assert.equal(undone.status,'active');
 assert.doesNotMatch(focusMarkup(data(s)),/aria-label="Complete Ask for a pause" checked/);
});
