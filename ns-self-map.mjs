// A user-authored psychological portrait, inspired by equipment-slot navigation,
// not astrology, diagnosis, personality scoring or automated clinical formulation.
import {readWorkspace,live,saveRecord,amendRecord} from './ns-field-guide-workspace-data.mjs';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const DOMAINS=Object.freeze([
 ['identity','Identity','Core identity and sense of self','fingerprint','What feels most like me? Which roles, identities and beliefs matter to me?','values'],
 ['emotions','Emotions','Feelings, instincts and emotional needs','heart','What emotions arise, what signals do I notice, and what helps me respond?','needs'],
 ['thinking','Thinking','How I think, interpret and make decisions','brain','How do I make sense of uncertainty, solve problems or interpret events?','present'],
 ['communication','Communication','Expression, listening and learning','message','How do I express myself, understand others and learn best?','present'],
 ['love','Love & values','Love, attraction, care and personal values','heart','What matters to me in love, attraction and the ways I give or receive care?','values'],
 ['motivation','Motivation','Drive, anger, ambition and energy','flame','What energises me? What do frustration or anger tell me about my needs or goals?','present'],
 ['growth','Growth & change','Meaning, faith, curiosity and opportunity','sprout','What helps me grow, change my mind or find meaning? What opportunities matter to me?','future'],
 ['discipline','Discipline & fears','Responsibility, limits, fears and habits','shield','How do I relate to obligations, structure, uncertainty and limits?','boundaries'],
 ['strengths','Strengths & challenges','Capabilities, difficulties and supports','star','What comes naturally, what takes effort, and what accommodations or support make a difference?','strengths'],
 ['money','Money & security','Resources, spending and financial security','coin','What does financial security mean to me? How do resources, habits and circumstances shape my choices?','contexts'],
 ['career','Work & public life','Career, contribution and public image','flag','What do I want from work or study? How do I relate to achievement, recognition and public expectations?','future'],
 ['relationships','Relationships','Friendship, trust, boundaries and connection','people','How do I connect with others? What helps me feel safe, respected and understood?','needs'],
 ['home','Home & family','Home, upbringing, belonging and family','home','What has home or family meant to me? What environment and relationships would I like to build?','past']
].map(([id,title,subtitle,icon,prompt,group])=>Object.freeze({id,title,subtitle,icon,prompt,group})));
const BY_ID=new Map(DOMAINS.map(d=>[d.id,d]));
export const FIVE_PS=[
 ['presenting','Presenting','What is happening now? What difficulties or goals would I like to understand?','cloud'],
 ['predisposing','Predisposing','What earlier experiences, dispositions or circumstances may have made this more likely?','sprout'],
 ['precipitating','Precipitating','What recent events, changes or demands may have brought this on?','flame'],
 ['perpetuating','Perpetuating','What thoughts, actions, relationships, unmet needs or environmental barriers may be keeping it going?','cycle'],
 ['protective','Protective','What strengths, resources, relationships and accommodations help me?','shield']
];
const paths={
 fingerprint:'<path d="M4 12a8 8 0 0 1 16 0M7 17v-5a5 5 0 0 1 10 0v5M10 21v-9a2 2 0 0 1 4 0v8M4 16v2m16-2v2"/>',
 heart:'<path d="M12 21 3.5 12.5C-2 6 6 0 12 7c6-7 14-1 8.5 5.5Z"/>',
 brain:'<path d="M12 5c-5-6-11 1-8 5-5 4 0 10 4 8 0 5 4 4 4 1V5Zm0 0c5-6 11 1 8 5 5 4 0 10-4 8 0 5-4 4-4 1M4 10l4 2m12-2-4 2"/>',
 message:'<path d="M21 11a8 8 0 0 1-8 8H7l-5 3 2-7A8 8 0 1 1 21 11Z"/><path d="M7 11h10m-10 3h6"/>',
 flame:'<path d="M13 2c2 6-2 7 1 10 2-1 3-3 4-4 6 8 1 14-6 14S1 15 6 9c0 3 2 4 3 4-1-6 3-7 4-11Z"/>',
 sprout:'<path d="M12 22V11M12 15C3 15 2 9 3 5c6 0 9 3 9 10ZM12 12c0-7 4-10 10-10 0 6-3 10-10 10Z"/>',
 shield:'<path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6Z"/><path d="m8 12 3 3 5-6"/>',
 star:'<path d="m12 2 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z"/>',
 coin:'<circle cx="12" cy="12" r="9"/><path d="M15 7h-3a3 3 0 0 0 0 6 3 3 0 0 1 0 6H9m3-14v16"/>',
 flag:'<path d="M5 22V3q4-4 8 0t8 0v11q-4 4-8 0t-8 0"/>',
 people:'<circle cx="8" cy="7" r="3"/><circle cx="17" cy="8" r="3"/><path d="M1 21v-3a7 7 0 0 1 14 0v3M15 13a6 6 0 0 1 8 6v2"/>',
 home:'<path d="m2 11 10-9 10 9M5 10v12h14V10M10 22v-7h4v7"/>',
 cloud:'<path d="M6 16h12a4 4 0 0 0 0-8 6 6 0 0 0-11-2 5 5 0 0 0-1 10Zm2 3-1 3m6-3-1 3m6-3-1 3"/>',
 cycle:'<path d="M20 10a8 8 0 0 0-14-5L3 8m0-6v6h6M4 14a8 8 0 0 0 14 5l3-3m0 6v-6h-6"/>',
 class:'<path d="m12 2 10 10-10 10L2 12Z"/><path d="M12 6v12M6 12h12"/>'
};
export const domainIcon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+paths[id]+'</svg>';
const icon=domainIcon;
const route=id=>'#guide/workspace/self/'+encodeURIComponent(id);
const profileSource=id=>({app:'self-map-profile',id,title:id==='class'?'My Profile · 5Ps':BY_ID.get(id).title,href:route(id)});
const linkedSource=id=>({app:'self-map-domain',id,title:BY_ID.get(id).title,href:route(id)});
const has=(r,app,id)=>r.sources.some(s=>s.app===app&&(id===undefined||s.id===id));
export const profileRecords=(data,id)=>live(data).filter(r=>r.type==='self'&&has(r,'self-map-profile',id)).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
export const linkedRecords=(data,id)=>live(data).filter(r=>r.type==='self'&&has(r,'self-map-domain',id));
export const originalRecords=data=>live(data).filter(r=>r.type==='self'&&!has(r,'self-map-profile'));
const read=storage=>{const x=readWorkspace(storage,{importLegacy:false});if(!x.ok)throw Error(x.error);return x.data;};
export function saveProfile(storage,id,values,expectedId='',expectedRevision=0){
 if(id!=='class'&&!BY_ID.has(id))throw Error('Unknown domain.');
 const data=read(storage),records=profileRecords(data,id),old=records.find(r=>r.id===expectedId);
 if((expectedId&&(!old||old.revision!==expectedRevision))||(!expectedId&&records.length))throw Error('This page has changed. Reopen it before saving; your text has not been overwritten.');
 const allowed=id==='class'?[...FIVE_PS.map(p=>p[0]),'goal','connections']:['past','present','future','contradictions','strengths','challenges'];
 const fields=Object.fromEntries(allowed.map(k=>[k,String(values[k]||'').trim().slice(0,1800)]));
 if(id==='class'&&Object.prototype.hasOwnProperty.call(values,'creed'))fields.creed=String(values.creed||'').replace(/\r\n?/g,'\n').trim().slice(0,6000);
 const body=String(values.body||'').trim().slice(0,1800);
 if(!body&&!Object.values(fields).some(Boolean)&&!old)throw Error('Write something you would like to keep first.');
 if(old){const merged={...old.fields,...fields};if(old.body===body&&JSON.stringify(old.fields)===JSON.stringify(merged))return old;return amendRecord(storage,old.id,{title:profileSource(id).title,body,fields:merged});}
 return saveRecord(storage,'self',{title:profileSource(id).title,body,fields,selfGroup:id==='class'?'present':BY_ID.get(id).group,sources:[profileSource(id)]});
}
export function connectOriginal(storage,recordId,id){
 if(!BY_ID.has(id))throw Error('Choose a domain.');
 const r=originalRecords(read(storage)).find(x=>x.id===recordId);
 if(!r)throw Error('That earlier entry is unavailable.');
 if(has(r,'self-map-domain',id))return r;
 if(r.sources.length>=40)throw Error('This entry has reached its link limit.');
 return amendRecord(storage,r.id,{sources:[...r.sources,linkedSource(id)]});
}
const slot=(d,selected,data)=>'<button type="button" class="sm-slot" data-sm-select="'+d.id+'" aria-pressed="'+String(d.id===selected)+'" aria-controls="sm-detail">'+icon(d.icon)+'<span>'+e(d.title)+'</span>'+(profileRecords(data,d.id).some(r=>r.body.trim()||Object.values(r.fields).some(Boolean))?'<span class="sm-mark" aria-label="Saved">•</span>':'')+'</button>';
export function selfMapLeft(data,selected='identity'){
 return '<section class="sm-left"><p class="ns-guide6-kicker">YOUR PERSONAL FIELD GUIDE</p><h1>My Self-Map</h1><p>Explore the different parts of yourself. Select a domain to map it on the facing page.</p><button type="button" class="sm-class" data-sm-select="class" aria-pressed="'+String(selected==='class')+'" aria-controls="sm-detail">'+icon('class')+'<span><strong>My Profile</strong><small>My 5Ps formulation</small></span><span aria-hidden="true">›</span></button><div class="sm-loadout"><div class="sm-slots">'+DOMAINS.slice(0,7).map(d=>slot(d,selected,data)).join('')+'</div><div class="sm-character"><span class="sm-orbit" aria-hidden="true"></span><img src="ns-character-base.webp" alt="Your Nobody character" width="240" height="240"><small>YOUR SELF-PORTRAIT</small></div><div class="sm-slots">'+DOMAINS.slice(7).map(d=>slot(d,selected,data)).join('')+'</div></div><p class="sm-caption">These are areas to explore, not scores or fixed personality types. There is no need to complete every area.</p></section>';
}
const area=(name,title,prompt,value='')=>'<section class="sm-entry"><details class="sm-entry-editor" '+(!value&&['body','presenting'].includes(name)?'open':'')+'><summary><strong>'+e(title)+'</strong><span>'+ (value?'Edit':'Write')+' →</span></summary>'+(value?'<p class="sm-saved-writing">'+e(value)+'</p>':'')+'<label class="sm-field"><span class="sm-prompt">'+e(prompt||title)+'</span><textarea aria-label="'+e(title)+'" name="'+e(name)+'" rows="3" maxlength="1800">'+e(value)+'</textarea></label></details>'+(value?'<p class="sm-entry-preview">'+e(value)+'</p>':'<p class="sm-entry-preview sm-empty-prompt">'+e(prompt||title)+'</p>')+'</section>';
/** The creed is part of the existing private formulation record, not a public profile field. */
export function creedMarkup(value=''){
 const saved=String(value||''),lines=saved.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 return '<section class="sm-creed" aria-labelledby="sm-creed-title"><div class="sm-creed-ornament" aria-hidden="true"><svg viewBox="0 0 180 36" fill="none"><path d="M2 18h65m46 0h65M90 4l10 14-10 14-10-14Z" stroke="currentColor" stroke-width="1.2"/><path d="M76 18c-16 0-21-12-31-12 2 9 9 12 20 12-11 0-18 3-20 12 10 0 15-12 31-12m28 0c16 0 21-12 31-12-2 9-9 12-20 12 11 0 18 3 20 12-10 0-15-12-31-12" stroke="currentColor" stroke-width="1.2"/></svg></div><p class="sm-creed-kicker">WORDS TO LIVE BY</p><h3 id="sm-creed-title">My Creed</h3><p class="sm-creed-intro">Your own words to return to when you forget what matters, doubt yourself, or need a reminder of who you want to be.</p><div class="sm-creed-display">'+(lines.length?lines.map(line=>'<p>'+e(line)+'</p>').join(''):'<p class="sm-creed-empty">This space is yours to fill.</p>')+'</div><details class="sm-creed-editor"><summary>'+ (lines.length?'Edit my creed':'Write my creed')+' <span aria-hidden="true">✎</span></summary><label class="sm-field"><span>Write anything you need to remember. Use a new line for each affirmation, or write a personal statement in your own words.</span><textarea name="creed" aria-label="My personal creed" maxlength="6000" rows="7" placeholder="I can take my time.\nI do not need to earn rest.\nI can be afraid and still choose what matters.">'+e(saved)+'</textarea></label><p class="sm-creed-hint">These are only examples. Choose words that feel meaningful and believable to you. Your creed is private.</p><button type="submit" class="ns-guide6-primary sm-creed-save">Save my creed</button></details><div class="sm-creed-bottom" aria-hidden="true">✧</div></section>';
}
const recordLink=r=>'<a class="sm-record" href="#guide/workspace/record/'+encodeURIComponent(r.id)+'">'+e(r.title)+'</a>';
export function selfMapRight(data,id='identity',recordId=''){
 const d=BY_ID.get(id),isClass=id==='class';if(!d&&!isClass)return selfMapRight(data,'identity');
 const records=profileRecords(data,id),r=records.find(x=>x.id===recordId)||records[0],f=r?.fields||{};
 const fields=isClass?FIVE_PS.map(([k,title,prompt])=>area(k,title,prompt,f[k])).join('')+area('connections','How might these connect?','Consider possible links, alternative explanations and evidence that does not fit. These are working hypotheses.',f.connections)+area('goal','What would I like to change?','Choose a personally meaningful direction.',f.goal):
 area('body','My understanding of myself',d.prompt,r?.body)+area('present','How this shows up now','Notice patterns, needs and examples from everyday life.',f.present)+area('past','What may have shaped this','Earlier experiences and circumstances, if relevant.',f.past)+area('strengths','What helps me / my strengths','Include resources, relationships and conditions that help.',f.strengths)+area('challenges','My challenges','Include barriers outside yourself as well as personal difficulties.',f.challenges)+area('contradictions','When it is different','Notice exceptions, context and apparent contradictions.',f.contradictions)+area('future','How I would like to grow','What would you like to keep, change or explore?',f.future);
 const original=originalRecords(data),linked=isClass?[]:linkedRecords(data,id),choices=original.filter(x=>!linked.some(l=>l.id===x.id));
 return '<section class="sm-detail" id="sm-detail"><header class="sm-detail-heading">'+icon(isClass?'class':d.icon)+'<div><p class="ns-guide6-kicker">'+(isClass?'YOUR WORKING FORMULATION':'AREA OF SELF')+'</p><h2 tabindex="-1">'+e(isClass?'My Profile':d.title)+'</h2><p>'+e(isClass?'The five Ps help you organise what may be contributing to your current difficulties and what supports you. This is not a diagnosis.':d.subtitle)+'</p></div></header>'+
 (records.length>1?'<label class="sm-field"><span>Saved versions from different devices</span><select data-sm-version>'+records.map(x=>'<option value="'+e(x.id)+'" '+(x.id===r.id?'selected':'')+'>'+e(x.updatedAt.slice(0,16).replace('T',' '))+'</option>').join('')+'</select></label>':'')+
 '<form data-sm-form data-record="'+e(r?.id||'')+'" data-revision="'+(r?.revision||0)+'">'+fields+(isClass?creedMarkup(f.creed):'')+'<button type="submit" class="ns-guide6-primary">Save '+(isClass?'my profile':'this part of my map')+' →</button><p class="sm-caption">All fields are optional. Save explicitly before leaving this page.</p><p data-sm-status role="status"></p></form>'+
 (r?'<p class="sm-last-saved">Last saved '+e(r.updatedAt.slice(0,10))+' · '+(r.history.length)+' earlier revision(s)</p><details class="sm-earlier"><summary>Saved record and revision history</summary>'+recordLink({...r,title:isClass?'My Profile · 5Ps':r.title})+'</details>':'')+
 (!isClass?'<details class="sm-earlier" '+(linked.length?'open':'')+'><summary>Earlier Self-Map entries'+(linked.length?' ('+linked.length+')':'')+'</summary><p>Connect your existing Self-Map pages to this domain. Their original wording and history remain unchanged.</p>'+linked.map(recordLink).join('')+(choices.length?'<form data-sm-connect><label class="sm-field"><span>Choose an earlier entry</span><select name="entry" required><option value="">Choose…</option>'+choices.map(x=>'<option value="'+e(x.id)+'">'+e(x.title)+'</option>').join('')+'</select></label><button type="submit" class="ns-fw-button">Connect to '+e(d.title)+'</button><p data-sm-connect-status role="status"></p></form>':'<p class="sm-caption">No other earlier entries to connect.</p>')+'</details>':'')+
 '<details class="sm-earlier"><summary>All earlier Self-Map pages</summary>'+(original.length?original.map(recordLink).join(''):'<p>No earlier pages saved.</p>')+'<a href="#guide/workspace/compose/self" class="ns-fw-link">Write a separate Self-Map entry</a></details></section>';
}
export function mountSelfMap(root,{initial='identity',storage=localStorage,getAccount=()=>({})}={}){
 let selected=initial==='class'||BY_ID.has(initial)?initial:'identity',chosen='',dirty=false;
 const owner=getAccount().uid||null,controller=new AbortController(),signal=controller.signal;
 const check=()=>{const a=getAccount();if(a.locked||(a.uid||null)!==owner)throw Error('Your private workspace has changed. Reopen the Field Guide.');};
 const update=(focus=false)=>{check();const data=read(storage);root.querySelector('.ns-guide6-journal__page--left').innerHTML=selfMapLeft(data,selected);root.querySelector('.ns-guide6-journal__page--right').innerHTML=selfMapRight(data,selected,chosen);dirty=false;if(focus){const h=root.querySelector('#sm-detail h2');h?.focus({preventScroll:true});if(matchMedia('(max-width:1100px)').matches)h?.scrollIntoView({block:'start'});}};
 const canLeave=()=>!dirty||window.confirm('Leave this part of your map without saving your edits?');
 root.addEventListener('input',ev=>{if(ev.target.closest('[data-sm-form]'))dirty=true;},{signal});
 root.addEventListener('click',ev=>{const b=ev.target.closest('[data-sm-select]');if(!b)return;const id=b.dataset.smSelect;if(id===selected||!canLeave())return;try{check();selected=id;chosen='';update(true);history.replaceState(history.state,'',route(id));}catch(err){root.querySelector('[data-sm-status]').textContent=err.message;}},{signal});
 root.addEventListener('change',ev=>{if(!ev.target.matches('[data-sm-version]'))return;if(!canLeave()){ev.target.value=chosen||root.querySelector('[data-sm-form]').dataset.record;return;}try{chosen=ev.target.value;update();}catch(err){root.querySelector('[data-sm-status]').textContent=err.message;}},{signal});
 root.addEventListener('submit',ev=>{const form=ev.target;if(!form.matches('[data-sm-form],[data-sm-connect]'))return;ev.preventDefault();const status=form.querySelector('[role="status"]');try{check();const values=Object.fromEntries(new FormData(form));if(form.matches('[data-sm-form]')){const creedSaved=ev.submitter?.classList.contains('sm-creed-save');const r=saveProfile(storage,selected,values,form.dataset.record,Number(form.dataset.revision));chosen=r.id;update();root.querySelector('[data-sm-status]').textContent=creedSaved?'Your private creed is saved.':'Saved to your private Self-Map.';if(creedSaved)root.querySelector('.sm-creed')?.scrollIntoView({block:'center',behavior:'auto'});}else{if(dirty){status.textContent='Save your map edits before connecting an entry.';return;}connectOriginal(storage,values.entry,selected);update();root.querySelector('[data-sm-connect-status]')?.append('Entry connected.');}}catch(err){status.textContent=err.message;}},{signal});
 root.addEventListener('click',ev=>{const a=ev.target.closest('a[href]');if(a&&dirty&&!canLeave())ev.preventDefault();},{signal});
 return ()=>controller.abort();
}
