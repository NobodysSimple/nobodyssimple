// Character home is a view of existing private Practice Desk records, not another tracker.
import {readWorkspace,live,saveRecord,amendRecord,uid} from './ns-field-guide-workspace-data.mjs';
import {DOMAINS,profileRecords} from './ns-self-map.mjs';
import {getMeta,metadataFields,validReviewDate} from './ns-character-model.mjs';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const domain=id=>DOMAINS.find(d=>d.id===id);
const marker='character-focus';
const tagged=r=>r.sources.some(s=>s.app===marker);
const eligible=r=>r.type==='practice'&&!['done','completed','archived'].includes(r.status);
const read=storage=>{const x=readWorkspace(storage,{importLegacy:false});if(!x.ok)throw Error(x.error);return x.data;};
const sort=(a,b)=>b.updatedAt.localeCompare(a.updatedAt)||a.id.localeCompare(b.id);
export const activeFocuses=data=>live(data).filter(r=>eligible(r)&&tagged(r)).sort(sort);
export const availablePractices=data=>live(data).filter(r=>eligible(r)&&!tagged(r)).sort(sort);
const source=id=>({app:marker,id:id||'general',title:id?domain(id).title+' · Character focus':'Character focus',href:id?'#guide/workspace/self/'+encodeURIComponent(id):'#home'});
const clean=(v,max)=>String(v??'').trim().slice(0,max);
function checkDomain(id){if(id&&!domain(id))throw Error('Choose an existing life domain or leave it general.');}
function ensureSpace(data){if(activeFocuses(data).length)throw Error('You already have a current focus. Put it aside or finish it before choosing another.');}
export function createFocus(storage,{action,cue,domainId,why='',support='',dueAt=''}={}){
 const data=read(storage);ensureSpace(data);const id=clean(domainId,40);checkDomain(id);
 const title=clean(action,140);if(!title)throw Error('Choose one small action or support to try.');
 const linked=id?profileRecords(data,id)[0]:null;
 if(!validReviewDate(dueAt))throw Error('Choose a valid review date or leave it blank.');
 const fields=metadataFields({fields:{intention:clean(why,400),obstacles:clean(support,400)}},{domainIds:id?[id]:[]});
 return saveRecord(storage,'practice',{title,context:clean(cue,300),practiceType:'plan',status:'active',stage:'try',dueAt,fields,sources:[source(id)],links:linked?[linked.id]:[]});
}
export function selectFocus(storage,recordId,revision){
 const data=read(storage);ensureSpace(data);const r=availablePractices(data).find(x=>x.id===recordId);
 if(!r||r.revision!==Number(revision))throw Error('That practice changed. Reopen the Character page to choose it.');
 if(r.sources.length>=40)throw Error('This practice has reached its source link limit.');
 const m=getMeta(r);if(!m.ok)throw Error(m.error);
 const ids=m.meta.domainIds||[],id=ids.length===1?ids[0]:'';
 return amendRecord(storage,r.id,{sources:[...r.sources,source(id)]});
}
const results={tried:'I tried it',noOpportunity:'No suitable opportunity',barrier:'Something got in the way',changed:'I changed the plan',choseNotTo:'I chose not to try it'};
export function reviewFocus(storage,id,revision,{decision='review',result='',note=''}={}){
 const r=activeFocuses(read(storage)).find(x=>x.id===id);
 if(!r||r.revision!==Number(revision))throw Error('This focus changed. Reopen the Character page to continue.');
 if(decision==='remove'){
  const oldDomain=r.sources.find(s=>s.app===marker)?.id,m=getMeta(r);
  if(!m.ok)throw Error(m.error);
  const fields=domain(oldDomain)&&!(m.meta.domainIds||[]).length?metadataFields(r,{domainIds:[oldDomain]}):r.fields;
  return amendRecord(storage,id,{fields,sources:r.sources.filter(s=>s.app!==marker)});
 }
 if(decision!=='review'&&decision!=='finish')throw Error('Unknown focus action.');
 const detail=clean(note,700);
 if(result&&!Object.prototype.hasOwnProperty.call(results,result))throw Error('Choose a reflection outcome.');
 if(decision==='review'&&!result&&!detail)throw Error('Choose what happened or add a short observation.');
 const summary=[results[result]||'',detail,decision==='finish'?'I chose to finish this practice.':''].filter(Boolean).join(' — ');
 const event={id:uid(),at:new Date().toISOString(),kind:'reflection',text:summary,done:decision==='finish',character:{v:1,subtype:'focus-review',outcome:result||'none'}};
 return amendRecord(storage,id,{events:[...r.events,event],...(decision==='finish'?{status:'done',stage:'review'}:{})});
}
const recordHref=r=>'#guide/workspace/record/'+encodeURIComponent(r.id);
const attr=r=>' data-id="'+e(r.id)+'" data-revision="'+r.revision+'"';
const domains=()=>'<option value="">General / not sure yet</option>'+DOMAINS.map(d=>'<option value="'+e(d.id)+'">'+e(d.title)+'</option>').join('');
const status='<p class="life-focus-status" role="status" data-focus-status></p>';
const actionRow=r=>{
 const id=r.sources.find(s=>s.app===marker)?.id,d=domain(id),last=r.events[r.events.length-1];
 return '<article class="life-focus-card"><div class="life-focus-label">'+e(d?.title||'Your chosen practice')+'</div><h3>'+e(r.title)+'</h3>'+
 (r.context?'<p class="life-focus-cue"><b>When / where:</b> '+e(r.context)+'</p>':'')+(r.dueAt?'<p class="life-focus-cue">Review on '+e(r.dueAt)+'</p>':'')+
 (last?.text?'<p class="life-focus-last"><b>Last reflection:</b> '+e(last.text.slice(0,180))+(last.text.length>180?'…':'')+'</p>':'')+
 '<div class="life-focus-links"><a href="'+e(recordHref(r))+'">Open or edit practice →</a>'+(d?'<button type="button" data-life-domain="'+e(d.id)+'" aria-haspopup="dialog">Open life domain</button>':'')+'</div>'+
 '<details class="life-focus-review"><summary>Review what happened</summary><form data-focus-review'+attr(r)+'><label><span>What happened? (optional)</span><select name="result"><option value="">Choose, or write below</option>'+Object.entries(results).map(([k,v])=>'<option value="'+k+'">'+e(v)+'</option>').join('')+'</select></label><label><span>What did you notice? What might you change? (optional)</span><textarea name="note" rows="2" maxlength="700" placeholder="A small observation is enough."></textarea></label><div class="life-focus-actions"><button type="submit" name="decision" value="review">Keep reflection</button><button type="submit" name="decision" value="finish">Finish practice</button></div>'+status+'</form></details>'+
 '<form data-focus-remove'+attr(r)+'><button type="submit" class="life-focus-quiet">Put aside · keep in Notepad</button>'+status+'</form></article>';
};
export function focusMarkup(data,locked=false){
 if(locked)return '<section class="life-focus" aria-label="Current focus"><h2>Current focus</h2><p>Your private workspace is locked. <a href="#account">Open Account</a> to continue.</p></section>';
 if(!data)return '<section class="life-focus" aria-label="Current focus"><h2>Current focus</h2><p>Your saved workspace is unavailable. <a href="#account">Open Account</a> before editing.</p></section>';
 const active=activeFocuses(data),available=availablePractices(data);
 return '<section class="life-focus" aria-labelledby="life-focus-title"><header><div><p class="life-focus-label">YOUR NEXT STEP</p><h2 id="life-focus-title">Current focus</h2></div><span>Optional · no streaks</span></header>'+
 (active.length?(active.length>1?'<p>More than one focus is saved, possibly from another device. Put aside any you do not need; nothing will be removed automatically.</p>':'<p>Return when it is useful. A difficult day or a changed plan is information, not failure.</p>')+active.map(actionRow).join(''):
 '<p>Choose one small thing to try in real life. Keep it here until you have learned enough, or put it aside at any time.</p><details><summary>Choose a focus</summary><form data-focus-create><label><span>What will you try?</span><input name="action" required maxlength="140" placeholder="e.g. Ask one clarifying question"></label><label><span>When or where? (optional)</span><input name="cue" maxlength="300" placeholder="e.g. When a message feels unclear"></label><details><summary>Add context (optional)</summary><label><span>Connect to a life domain</span><select name="domainId">'+domains()+'</select></label><label><span>Why does this matter to you?</span><textarea name="why" maxlength="400" rows="2"></textarea></label><label><span>What could make this easier?</span><textarea name="support" maxlength="400" rows="2"></textarea></label><label><span>Review on (only if you choose)</span><input type="date" name="dueAt"></label></details><p>A small action, asking for support, changing your environment or choosing to rest all count.</p><button type="submit">Keep on Character page</button>'+status+'</form>'+
 (available.length?'<form data-focus-select><label><span>Or bring an existing practice here</span><select name="record" required><option value="">Choose a saved practice</option>'+available.map(r=>'<option value="'+e(r.id)+'" data-revision="'+r.revision+'">'+e(r.title)+'</option>').join('')+'</select></label><button type="submit">Bring practice into focus</button>'+status+'</form>':'')+'</details>')+
 '<footer><a href="#guide/workspace/practice">All practices in Notepad →</a></footer></section>';
}
export function bindFocus(host,{storage,getAccount,owner,signal}){
 host.addEventListener('submit',ev=>{
  const f=ev.target;if(!f.matches('[data-focus-create],[data-focus-select],[data-focus-review],[data-focus-remove]'))return;
  ev.preventDefault();const out=f.querySelector('[data-focus-status]');
  try{
   const account=getAccount();if(account.locked||(account.uid||null)!==owner)throw Error('Your private workspace is locked or has changed. Open Account.');
   const values=Object.fromEntries(new FormData(f));
   if(f.matches('[data-focus-create]'))createFocus(storage,values);
   else if(f.matches('[data-focus-select]'))selectFocus(storage,values.record,f.querySelector('select').selectedOptions[0]?.dataset.revision);
   else {const decision=f.matches('[data-focus-remove]')?'remove':ev.submitter?.value||'review';if(decision==='finish'&&!window.confirm('Finish this practice? You can still read it in Notepad.'))return;reviewFocus(storage,f.dataset.id,f.dataset.revision,{...values,decision});}
   host.innerHTML=focusMarkup(read(storage));const h=host.querySelector('h2');h?.setAttribute('tabindex','-1');h?.focus({preventScroll:true});
   const confirmation=document.createElement('p');confirmation.className='life-focus-status';confirmation.setAttribute('role','status');confirmation.textContent='Saved to your private Practice Desk.';host.querySelector('.life-focus').append(confirmation);
  }catch(err){out.textContent=err.message;}
 },{signal});
}
