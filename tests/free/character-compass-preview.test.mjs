import test from 'node:test';
import assert from 'node:assert/strict';
import {readWorkspace,saveRecord,deleteRecord,live} from '../../ns-field-guide-workspace-data.mjs';
import {createFocus,selectFocus,reviewFocus,activeFocuses} from '../../ns-character-focus.mjs';
import {META,getMeta,listReferences,saveReference,setReferenceTags,recordReferenceUse,listDueReviews,setReviewDate,readCharacterProjection,validReviewDate} from '../../ns-character-model.mjs';
import {rememberMarkup,reviewsMarkup,previewHomeMarkup} from '../../ns-character-preview.mjs';
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const data=s=>readWorkspace(s,{importLegacy:false}).data;
test('existing useful-when notes and references appear without copying or tagging automatically',()=>{
 const s=store(),r=saveRecord(s,'note',{title:'A helpful note',body:'My words',usefulWhen:'At work'});saveRecord(s,'reference',{title:'Existing',body:'Old reference'});
 assert.equal(listReferences(data(s)).length,2);assert.equal(listReferences(data(s),{tagId:'work'}).length,0);
 const x=setReferenceTags(s,{id:r.id,expectedRevision:r.revision,situationIds:['work'],domainIds:['career']});
 assert.equal(x.id,r.id);assert.equal(x.body,r.body);assert.equal(live(data(s)).length,2);assert.equal(listReferences(data(s),{tagId:'work'})[0].id,r.id);
 assert.throws(()=>setReferenceTags(s,{id:r.id,expectedRevision:r.revision,situationIds:[],domainIds:[]}));
 deleteRecord(s,r.id);assert.equal(listReferences(data(s),{tagId:'work'}).length,0);
});
test('authored reminder has validated tags, private record, safe rendering and explicit use',()=>{
 const s=store();assert.throws(()=>saveReference(s,{title:'X',body:'Y',situationIds:['unknown']}));
 const r=saveReference(s,{title:'<script>secret</script>',body:'My wording',situationIds:['overthinking']});assert.equal(r.visibility,'private');
 assert.match(rememberMarkup(data(s),{tagId:'overthinking'}),/&lt;script&gt;secret/);assert.doesNotMatch(rememberMarkup(data(s)),/<script>/);
 assert.equal(r.events.length,0);const used=recordReferenceUse(s,{id:r.id,expectedRevision:r.revision,outcome:'notUseful',situationId:'overthinking',opId:'once'});
 assert.equal(used.events[0].character.outcome,'notUseful');assert.equal(used.events[0].done,false);
 assert.equal(recordReferenceUse(s,{id:r.id,expectedRevision:r.revision,outcome:'notUseful',opId:'once'}).revision,used.revision);
 assert.equal(readCharacterProjection(data(s),{ownerLocked:true}).references.length,0);assert.equal(previewHomeMarkup(data(s),true),'');
});
test('unknown metadata is not overwritten, generic save preserves metadata',()=>{
 const s=store(),r=saveReference(s,{title:'X',body:'Y',domainIds:['thinking']});
 const edit=saveRecord(s,'reference',{title:'Changed',body:'Y',fields:{limits:'Some limit'}},r.id);assert.deepEqual(getMeta(edit).meta.domainIds,['thinking']);
 const incompatible=saveRecord(s,'reference',{title:'Future version',body:'X',fields:{[META]:'{"v":2}'}});
 assert.equal(getMeta(incompatible).ok,false);assert.throws(()=>setReferenceTags(s,{id:incompatible.id,expectedRevision:incompatible.revision,situationIds:[]}));
});
test('review queue respects only explicitly chosen valid local dates, clearing retains record',()=>{
 const s=store(),a=saveRecord(s,'practice',{title:'Today',dueAt:'2026-12-12'}),b=saveRecord(s,'chapter',{title:'Later',dueAt:'2026-12-20'});
 saveRecord(s,'reference',{title:'Finished',dueAt:'2026-12-01',status:'done'});saveRecord(s,'self',{title:'No date'});
 assert.equal(validReviewDate('2026-02-30'),false);assert.deepEqual(listDueReviews(data(s),'2026-12-12').due.map(x=>x.id),[a.id]);assert.deepEqual(listDueReviews(data(s),'2026-12-12').upcoming.map(x=>x.id),[b.id]);
 assert.match(reviewsMarkup(data(s)),/Review dates/);assert.throws(()=>setReviewDate(s,{id:a.id,expectedRevision:a.revision,dueAt:'2026-02-30'}));
 const cleared=setReviewDate(s,{id:a.id,expectedRevision:a.revision,dueAt:''});assert.equal(cleared.id,a.id);assert.equal(listDueReviews(data(s),'2026-12-12').due.length,0);
});
test('focus domain, optional context and review date survive put-aside and resume',()=>{
 const s=store(),r=createFocus(s,{action:'Ask a question',domainId:'communication',why:'Understand',support:'Write it first',dueAt:'2026-12-19'});
 assert.deepEqual(getMeta(r).meta.domainIds,['communication']);assert.equal(r.fields.intention,'Understand');assert.equal(r.dueAt,'2026-12-19');
 const review=reviewFocus(s,r.id,r.revision,{result:'choseNotTo'});assert.equal(review.events[0].character.outcome,'choseNotTo');
 const aside=reviewFocus(s,r.id,review.revision,{decision:'remove'});assert.equal(activeFocuses(data(s)).length,0);
 const again=selectFocus(s,r.id,aside.revision);assert.equal(again.id,r.id);assert.equal(again.sources.find(x=>x.app==='character-focus').id,'communication');assert.equal(again.dueAt,r.dueAt);assert.equal(again.events.length,1);
});
