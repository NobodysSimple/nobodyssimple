// Explicit opt-in Living Compass preview; uses canonical private records only.
import {readWorkspace,WORKSPACE_KEY,uid} from './ns-field-guide-workspace-data.mjs';
import {DOMAINS} from './ns-self-map.mjs';
import {SITUATIONS,getMeta,listReferences,listDueReviews,saveReference,setReferenceTags,archiveReference,recordReferenceUse,setReviewDate} from './ns-character-model.mjs';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const href=r=>'#guide/workspace/record/'+encodeURIComponent(r.id);
const attrs=r=>' data-id="'+e(r.id)+'" data-revision="'+e(r.revision)+'"';
const locked='<section class="lc-page"><h1>Your private workspace is locked</h1><p>Open Account to continue.</p><a href="#account">Open Account</a></section>';
const unavailable='<section class="lc-page"><h1>Your saved workspace could not be opened</h1><p>Nothing has been changed.</p><a href="#account">Open Account</a></section>';
const status='<p class="lc-status" role="status"></p>';
const checks=(items,name,selected=[])=>'<div class="lc-checks">'+items.map(x=>'<label><input type="checkbox" name="'+name+'" value="'+e(x.id)+'"'+(selected.includes(x.id)?' checked':'')+'> '+e(x.label||x.title)+'</label>').join('')+'</div>';
const tagEditor=(m={})=>'<fieldset><legend>Situations (up to five)</legend>'+checks(SITUATIONS,'situationIds',m.situationIds||[])+'</fieldset><fieldset><legend>Life domains (up to three)</legend>'+checks(DOMAINS,'domainIds',m.domainIds||[])+'</fieldset>';
const types={practice:'Practice',chapter:'Chapter',self:'Self-Map',reference:'Saved reminder'};
function dueRow(r,edit=true){return '<article class="lc-item"><p class="lc-kicker">'+e(types[r.type]||r.type)+'</p><h3>'+e(r.title)+'</h3><p>You chose to revisit '+e(r.dueAt)+'.</p><a class="lc-button" href="'+e(href(r))+'">Review</a>'+(edit?'<details><summary>Later or clear date</summary><form data-lc-date'+attrs(r)+'><label>Choose another date <input type="date" name="dueAt" value="'+e(r.dueAt)+'"></label><div class="lc-actions"><button type="submit" value="later">Save date</button><button type="submit" value="clear">Clear date</button></div>'+status+'</form></details>':'')+'</article>';}
export function previewHomeMarkup(data,isLocked=false){
 if(isLocked||!data)return '';
 const due=listDueReviews(data).due;
 return '<section class="lc-home"><p class="lc-kicker">LIVING COMPASS · PREVIEW</p><h2>Your next step starts with what matters to you.</h2><div class="lc-quick"><a href="#navigate">Understand a situation</a><a href="#home/remember">Remember what helps</a><a href="#learn">Explore learning</a></div>'+(due.length?'<section><h3>Review when useful</h3>'+due.slice(0,2).map(r=>dueRow(r,false)).join('')+'<a href="#home/reviews">See all review dates →</a></section>':'<a href="#home/reviews">Review dates</a>')+'<p class="lc-muted">Preview · <a href="#home">Return to regular Character</a></p></section>';
}
function card(r,tagId){
 const x=getMeta(r);
 if(!x.ok)return '<article class="lc-item"><h3>'+e(r.title)+'</h3><p>This item uses a format this preview cannot edit.</p><a href="'+e(href(r))+'">Open original in Notepad</a></article>';
 const m=x.meta,body=String(r.body||r.fields.strategy||r.usefulWhen||''),labels=SITUATIONS.filter(t=>(m.situationIds||[]).includes(t.id)).map(t=>t.label);
 return '<article class="lc-item"><p class="lc-kicker">'+e(r.type==='note'?'From your Notepad':'In your words')+(r.pinned?' · Pinned':'')+'</p><h3>'+e(r.title)+'</h3><p class="lc-text">'+e(body.slice(0,240))+(body.length>240?'…':'')+'</p>'+(r.fields.limits?'<p><b>When this may not fit:</b> '+e(r.fields.limits)+'</p>':'')+(labels.length?'<p class="lc-muted">'+e(labels.join(' · '))+'</p>':'')+
 '<details><summary>Open</summary><p class="lc-text">'+e(body)+'</p>'+(r.usefulWhen?'<p><b>Useful when:</b> '+e(r.usefulWhen)+'</p>':'')+'<a href="'+e(href(r))+'">Open or edit original in Notepad</a></details>'+
 '<details><summary>I used this</summary><form data-lc-use'+attrs(r)+' data-tag="'+e(tagId)+'"><label>Did this fit this situation? <select name="outcome" required><option value="">Choose an outcome</option><option value="helped">It helped here</option><option value="notUseful">Not useful here</option><option value="unsure">Not sure</option><option value="used">I used this without judging it</option></select></label><label>Optional observation <textarea name="note" maxlength="300" rows="2"></textarea></label><div class="lc-actions"><button type="submit">Keep reflection</button><button type="button" data-lc-cancel>Skip</button></div>'+status+'</form></details>'+
 '<details><summary>Tags and options</summary><form data-lc-tags'+attrs(r)+'>'+tagEditor(m)+'<label class="lc-inline"><input type="checkbox" name="pinned"'+(r.pinned?' checked':'')+'> Pin for later</label><button type="submit">Save tags</button>'+status+'</form>'+(r.type==='reference'?'<form data-lc-archive'+attrs(r)+'><button class="lc-secondary" type="submit">Archive reminder</button>'+status+'</form>':'')+'</details></article>';
}
function keepEditor(tagId){return '<details><summary>Keep a reminder</summary><form data-lc-keep><label>Short title <input name="title" required maxlength="140"></label><label>Something useful to remember <textarea name="body" required maxlength="1200" rows="3"></textarea></label><details><summary>Add context (optional)</summary><label>Useful when… <input name="usefulWhen" maxlength="800"></label><label>When this may not fit <textarea name="limits" rows="2" maxlength="800"></textarea></label>'+tagEditor({situationIds:tagId?[tagId]:[]})+'<label class="lc-inline"><input type="checkbox" name="pinned"> Pin for later</label></details><div class="lc-actions"><button type="submit">Keep</button><button type="button" data-lc-cancel>Cancel</button></div>'+status+'</form></details>';}
export function rememberMarkup(data,{tagId='',query='',limit=3}={}){
 if(!data)return unavailable;
 const all=listReferences(data,{tagId,query}),label=SITUATIONS.find(t=>t.id===tagId)?.label;
 const button=t=>'<button type="button" data-lc-tag="'+e(t.id)+'" aria-pressed="'+String(tagId===t.id)+'">'+e(t.label)+'</button>';
 const fallback=['overwhelmed','low-energy','emotion'].includes(tagId)?'<a href="#grounding">Visit Sanctuary</a>':tagId==='money'?'<a href="#guide/workspace/self/money">Explore Money &amp; security</a>':tagId==='home'?'<a href="#guide/workspace/self/home">Explore Home &amp; family</a>':'<a href="#navigate">Explore an existing guided tool</a>';
 return '<section class="lc-page"><nav><a href="#home/preview">← Character preview</a></nav><p class="lc-kicker">REMEMBER WHAT HELPS · PREVIEW</p><h1>What would be useful right now?</h1><p>Choose a situation, or search for something you kept. Your selection is not saved.</p><div class="lc-quick">'+SITUATIONS.slice(0,6).map(button).join('')+'</div><details'+(SITUATIONS.slice(6).some(t=>t.id===tagId)?' open':'')+'><summary>More situations</summary><div class="lc-quick">'+SITUATIONS.slice(6).map(button).join('')+'</div></details><form data-lc-search><label>Search things you kept <input type="search" name="query" value="'+e(query)+'" maxlength="140"></label><div class="lc-actions"><button type="submit">Search</button><button type="button" data-lc-reset>See everything I’ve kept</button></div></form><section aria-labelledby="lc-results"><h2 id="lc-results" tabindex="-1">'+(label?e(label):'Things you’ve kept')+'</h2><p role="status" aria-live="polite">'+all.length+' saved '+(all.length===1?'item':'items')+'</p>'+(all.length?all.slice(0,limit).map(r=>card(r,tagId)).join('')+(all.length>limit?'<button type="button" data-lc-more>Show more ('+e(all.length-limit)+' remaining)</button>':''):'<p>'+(query?'No saved items match this search.':'You haven’t kept anything'+(tagId?' for this situation':' yet')+'.')+'</p>')+keepEditor(tagId)+'</section><aside class="lc-item"><p class="lc-kicker">IDEAS FROM NOBODY’S SIMPLE · NOT PERSONALISED</p><p>Explore an existing resource if you want to. You can also leave this for now.</p>'+fallback+' · <a href="#learn">Browse Learn</a></aside><p class="lc-muted">Private workspace · <a href="#support">Get help</a></p></section>';
}
export function reviewsMarkup(data){
 if(!data)return unavailable;const {due,upcoming}=listDueReviews(data);
 return '<section class="lc-page"><nav><a href="#home/preview">← Character preview</a></nav><p class="lc-kicker">REVIEW WHEN USEFUL · PREVIEW</p><h1>Review dates</h1><p>Only dates you chose appear here. Opening an item does not change its date.</p><h2>Ready to revisit</h2>'+(due.length?due.map(r=>dueRow(r)).join(''):'<p>Nothing scheduled to revisit today.</p>')+'<h2>Upcoming</h2>'+(upcoming.length?upcoming.map(r=>dueRow(r)).join(''):'<p>No upcoming dates. You can revisit anything whenever you want.</p>')+'<a href="#guide/workspace/practice">Open Practice Desk</a></section>';
}
export function mountCompassPreview(root,getAccount,view,storage=localStorage){
 const ctl=new AbortController(),signal=ctl.signal,owner=getAccount().uid||null;
 let tagId='',query='',limit=3,dirtyForm=null,blocked=false;
 const allowed=()=>{const a=getAccount();return !a.locked&&(a.uid||null)===owner;};
 const paint=(focus=false,message='')=>{
  if(!allowed()){blocked=true;dirtyForm=null;tagId='';query='';root.innerHTML=locked;return;}if(blocked)return;
  const x=readWorkspace(storage,{importLegacy:false});root.innerHTML=x.ok?(view==='remember'?rememberMarkup(x.data,{tagId,query,limit}):reviewsMarkup(x.data)):unavailable;dirtyForm=null;
  if(message){const p=document.createElement('p');p.className='lc-status';p.setAttribute('role','status');p.textContent=message;root.querySelector('.lc-page')?.prepend(p);}
  if(focus){const h=root.querySelector('#lc-results')||root.querySelector('h1');h?.setAttribute('tabindex','-1');h?.focus();}
 };
 const canLeave=()=>!dirtyForm||window.confirm('Discard your unsaved changes?');
 const refresh=()=>{if(!allowed()){paint();return;}if(!dirtyForm)paint();else if(!root.querySelector('[data-lc-stale]')){const p=document.createElement('p');p.dataset.lcStale='';p.setAttribute('role','status');p.textContent='A newer version may be available. Saving checks the original revision; your writing has not been changed.';root.querySelector('.lc-page')?.prepend(p);}};
 const changed=ev=>{const f=ev.target.closest('form:not([data-lc-search])');if(f)dirtyForm=f;};
 root.addEventListener('input',changed,{signal});root.addEventListener('change',changed,{signal});
 root.addEventListener('click',ev=>{
  if(!allowed()){ev.preventDefault();paint();return;}
  const t=ev.target.closest('[data-lc-tag],[data-lc-reset],[data-lc-more],[data-lc-cancel]');
  if(t){if(!canLeave())return;if(t.hasAttribute('data-lc-tag')){tagId=t.dataset.lcTag;query='';limit=3;}else if(t.hasAttribute('data-lc-reset')){tagId='';query='';limit=20;}else if(t.hasAttribute('data-lc-more'))limit+=20;paint(true);return;}
  if(ev.target.closest('a[href]')&&!canLeave())ev.preventDefault();
 },{signal});
 root.addEventListener('submit',ev=>{
  const f=ev.target;if(!f.matches('[data-lc-search],[data-lc-keep],[data-lc-tags],[data-lc-use],[data-lc-archive],[data-lc-date]'))return;
  ev.preventDefault();if(!allowed()){paint();return;}
  if(dirtyForm&&dirtyForm!==f&&!canLeave())return;
  const fd=new FormData(f),v=Object.fromEntries(fd),r={id:f.dataset.id,expectedRevision:Number(f.dataset.revision)},tags={situationIds:fd.getAll('situationIds'),domainIds:fd.getAll('domainIds'),pinned:fd.has('pinned')};
  try{
   if(f.matches('[data-lc-search]')){query=String(v.query||'').trim();limit=20;paint(true);return;}
   if(f.matches('[data-lc-keep]'))saveReference(storage,{...v,...tags});
   else if(f.matches('[data-lc-tags]'))setReferenceTags(storage,{...r,...tags});
   else if(f.matches('[data-lc-use]')){f.dataset.opId||=uid();recordReferenceUse(storage,{...r,outcome:v.outcome,note:v.note,situationId:f.dataset.tag||'',opId:f.dataset.opId});}
   else if(f.matches('[data-lc-archive]')){if(!window.confirm('Archive this reminder? Your original and history stay in Notepad.'))return;archiveReference(storage,r.id,r.expectedRevision);}
   else setReviewDate(storage,{...r,dueAt:ev.submitter?.value==='clear'?'':v.dueAt});
   paint(true,'Saved to your private Notepad.');
  }catch(err){const out=f.querySelector('[role=status]');if(out)out.textContent=err.message;}
 },{signal});
 window.addEventListener('storage',ev=>{if(ev.key===WORKSPACE_KEY||!allowed())refresh();},{signal});
 window.addEventListener('focus',()=>{if(!allowed())paint();},{signal});
 window.addEventListener('ns:account-profile-change',()=>{if(!allowed())paint();},{signal});
 document.addEventListener('visibilitychange',()=>{if(!allowed())paint();},{signal});
 paint();return ()=>{ctl.abort();root.replaceChildren();};
}
