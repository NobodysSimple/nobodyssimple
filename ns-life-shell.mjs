// Character-first navigation. Existing activities remain canonical; no AI or mental-health scoring.
import {DOMAINS,profileRecords,selfMapRight,saveProfile,connectOriginal,domainIcon} from './ns-self-map.mjs';
import {readWorkspace,live,saveRecord} from './ns-field-guide-workspace-data.mjs';
import {readLearnProgress} from './ns-learn-progress-v2.mjs';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const routeName=hash=>(String(hash||'#home').replace(/^#/,'').split('/')[0]||'home');
const top=[['blog','Community'],['learn','Learn'],['triumphs','Triumphs'],['home','Character']];
const arrow=dir=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+({left:'m15 4-8 8 8 8',right:'m9 4 8 8-8 8',down:'m4 9 8 8 8-8',up:'m4 15 8-8 8 8'}[dir])+'"/></svg>';
const link=(href,label,cls='')=>'<a class="'+cls+'" href="'+href+'">'+e(label)+'</a>';
const read=storage=>{const r=readWorkspace(storage,{importLegacy:false});if(!r.ok)throw Error(r.error);return r.data;};
const safeData=(storage,account)=>{if(account.locked)return null;try{return read(storage);}catch{return null;}};
export function directionBetween(from,to){
 const a=routeName(from),b=routeName(to);if(a===b)return '';
 const pos={blog:-3,discussion:-3,learn:-2,triumphs:-1,home:0,guide:-1,lifestyle:1};
 if(b==='grounding')return 'down';if(a==='grounding'&&b==='home')return 'up';
 if(a==='guide'&&b==='home')return 'right';if(a==='lifestyle'&&b==='home')return 'left';
 if(a==='home'&&b==='guide')return 'left';if(a==='home'&&b==='lifestyle')return 'right';
 if(a in pos&&b in pos&&pos[a]!==pos[b])return pos[b]<pos[a]?'left':'right';
 return '';
}
export function bannerMarkup(account={},hash='#home'){
 const n=routeName(hash),active=['discussion','writing','post','community','watch'].includes(n)?'blog':n;
 return '<a class="life-brand" href="#account" aria-label="Your account"><img src="logo.png" alt="" width="44" height="44"><span><strong>'+e(account.nickname||'Nobody’s Simple')+'</strong><small>YOUR LIFE · YOUR PACE</small></span></a><nav class="life-top-tabs" aria-label="Main destinations">'+top.map(([id,t])=>'<a href="#'+id+'" '+(active===id?'aria-current="page"':'')+'>'+t+'</a>').join('')+'</nav><div class="life-header-actions"><a class="life-support" href="#support">Get help</a><details class="life-more"><summary aria-label="More places">⋯</summary><nav aria-label="Other resources">'+[['#messages','Messages'],['#discussion','Community discussion'],['#guide','Field Guide'],['#lifestyle','Lifestyle'],['#grounding','Grounding'],['#questionnaires','Questionnaires'],['#account/maps','My Maps'],['#classic-home','Original Home & Cultural Atlas'],['#install','Save as an app'],['#community','Feedback']].filter(([href])=>!(n==='home'&&['#guide','#lifestyle','#grounding'].includes(href))).map(([h,t])=>link(h,t)).join('')+'</nav></details></div>';
}
export function characterMarkup(data,locked=false){
 const slot=d=>'<button type="button" class="life-slot" data-life-domain="'+d.id+'" aria-haspopup="dialog">'+domainIcon(d.icon)+'<span>'+e(d.title)+'</span>'+(data&&profileRecords(data,d.id).some(r=>r.body.trim()||Object.values(r.fields).some(Boolean))?'<i aria-label="Saved"></i>':'')+'</button>';
 return '<section class="life-character" aria-label="Character home"><h1 class="life-sr">Your character</h1><div class="life-character-stage"><a class="life-direction life-left" href="#guide">'+arrow('left')+'<span>Field Guide</span></a><div class="life-loadout"><div class="life-column life-column-left"><button type="button" class="life-class" data-life-domain="class" aria-haspopup="dialog"><span class="life-class-emblem">'+domainIcon('class')+'</span><strong>My Class</strong><small>5Ps formulation</small></button><div class="life-slots">'+DOMAINS.slice(0,7).map(slot).join('')+'</div></div><div class="life-person"><div class="life-emblem" aria-hidden="true"><svg viewBox="0 0 320 320"><circle cx="160" cy="160" r="148"/><circle cx="160" cy="160" r="118"/><circle cx="160" cy="160" r="86"/><path d="M160 5v310M5 160h310M50 50l220 220M270 50 50 270"/><path d="M160 35 285 160 160 285 35 160Z"/></svg></div><img src="ns-character-base.webp" alt="Your Nobody character" width="420" height="420"><a href="#navigate" class="life-challenge">Find a challenge <span aria-hidden="true">→</span></a></div><div class="life-column life-column-right"><div class="life-slots">'+DOMAINS.slice(7).map(slot).join('')+'</div></div></div><a class="life-direction life-right" href="#lifestyle">'+arrow('right')+'<span>Lifestyle</span></a></div><div class="life-bottom"><a href="#grounding" class="life-down">'+arrow('down')+'<span>Grounding</span></a><span class="life-private">'+(locked?'Private map locked · unlock in Account':'Your map is private. Nothing is scored.')+'</span></div><dialog class="life-dialog ns-self-map-book" aria-labelledby="life-dialog-title"><div class="life-dialog-top"><span id="life-dialog-title">Your Self-Map</span><button type="button" data-life-close aria-label="Close">×</button></div><div data-life-dialog-content></div></dialog></section>';
}
export function mountCharacter(root,getAccount,storage=localStorage){
 const owner=getAccount().uid||null,ctl=new AbortController(),signal=ctl.signal;
 let data=safeData(storage,getAccount()),selected='',chosen='',dirty=false,trigger=null;
 root.innerHTML=characterMarkup(data,getAccount().locked);
 const dialog=root.querySelector('dialog'),content=dialog.querySelector('[data-life-dialog-content]');
 const check=()=>{const a=getAccount();if(a.locked||(a.uid||null)!==owner)throw Error('Your private workspace is locked or has changed. Open Account to continue.');};
 const refresh=()=>{check();data=read(storage);content.innerHTML=selfMapRight(data,selected,chosen);dirty=false;};
 const close=()=>{if(dirty&&!window.confirm('Close without saving these edits?'))return;dirty=false;dialog.close();};
 const error=err=>{const status=content.querySelector('[role=status]');if(status)status.textContent=err.message;else{content.replaceChildren();const p=document.createElement('p');p.textContent=err.message;content.append(p);const a=document.createElement('a');a.href='#account';a.textContent='Open Account';content.append(a);}};
 root.addEventListener('click',ev=>{
   const b=ev.target.closest('[data-life-domain]');if(b){trigger=b;selected=b.dataset.lifeDomain;chosen='';dirty=false;content.replaceChildren();try{refresh();}catch(err){error(err);}dialog.showModal();dialog.querySelector('[data-life-close]').focus();return;}
   if(ev.target.closest('[data-life-close]')){close();return;}
   if(ev.target.closest('a[href]')&&dirty&&!window.confirm('Leave without saving these edits?'))ev.preventDefault();
 },{signal});
 dialog.addEventListener('cancel',ev=>{ev.preventDefault();close();},{signal});
 dialog.addEventListener('close',()=>{trigger?.focus();},{signal});
 content.addEventListener('input',ev=>{if(ev.target.closest('[data-sm-form]'))dirty=true;},{signal});
 content.addEventListener('change',ev=>{if(!ev.target.matches('[data-sm-version]'))return;if(dirty&&!window.confirm('Switch version without saving?')){ev.target.value=chosen||content.querySelector('[data-sm-form]').dataset.record;return;}chosen=ev.target.value;try{refresh();}catch(err){error(err);}},{signal});
 content.addEventListener('submit',ev=>{const f=ev.target;if(!f.matches('[data-sm-form],[data-sm-connect]'))return;ev.preventDefault();try{check();const v=Object.fromEntries(new FormData(f));if(f.matches('[data-sm-form]')){const r=saveProfile(storage,selected,v,f.dataset.record,Number(f.dataset.revision));chosen=r.id;refresh();content.querySelector('[data-sm-status]').textContent='Saved to your private Self-Map.';if(trigger?.classList.contains('life-slot')&&!trigger.querySelector('i')){const mark=document.createElement('i');mark.setAttribute('aria-label','Saved');trigger.append(mark);}}else{if(dirty)throw Error('Save your map edits before connecting an entry.');connectOriginal(storage,v.entry,selected);refresh();const st=content.querySelector('[data-sm-connect-status]');if(st)st.textContent='Entry connected.';}}catch(err){error(err);}},{signal});
 return ()=>{ctl.abort();if(dialog.open)dialog.close();};
}
const KINDS=[['achievement','Achievement'],['gratitude','Gratitude'],['reassurance','A reminder for difficult days']];
export const triumphRecords=data=>live(data).filter(r=>r.sources.some(s=>s.app==='life-triumph'&&KINDS.some(([id])=>id===s.id))).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
export function saveTriumph(storage,kind,title,body){
 if(!KINDS.some(([id])=>id===kind))throw Error('Choose a kind of reflection.');
 if(!String(title||'').trim()&&!String(body||'').trim())throw Error('Write something you would like to remember.');
 return saveRecord(storage,'note',{title:String(title||'').trim().slice(0,140),body:String(body||'').trim().slice(0,3000),capture:'remember',sources:[{app:'life-triumph',id:kind,title:KINDS.find(k=>k[0]===kind)[1],href:'#triumphs'}]});
}
export function savedMilestones(storage){
 const learning=Object.values(readLearnProgress(storage)).filter(x=>x?.type==='learn-completion'&&typeof x.courseId==='string'&&typeof x.lessonId==='string');
 const unique=new Set(learning.map(x=>JSON.stringify([x.courseId,x.lessonId])));
 let practice=0;try{const x=JSON.parse(storage.getItem('ns-lifestyle-practice-v1')||'{}');practice=Array.isArray(x.history)?x.history.filter(h=>h&&typeof h.taskId==='string'&&typeof h.completedAt==='string').length:0;}catch{}
 return {lessons:unique.size,practices:practice};
}
export function triumphMarkup(data,locked=false,milestones={lessons:0,practices:0}){
 if(locked)return '<section class="life-content"><h1>Triumphs</h1><p>Your private records are locked.</p>'+link('#account','Unlock in Account','life-action')+'</section>';
 const records=data?triumphRecords(data):[];
 return '<section class="life-content life-triumphs"><header><p class="life-kicker">YOUR OWN MILESTONES</p><h1>Triumphs</h1><p>Keep the things you want to remember — not just the things you achieved.</p></header><section class="life-milestones" aria-label="Recorded activities"><div class="life-paper"><strong>'+Number(milestones.lessons||0)+'</strong><span>Recorded lesson completions</span></div><div class="life-paper"><strong>'+Number(milestones.practices||0)+'</strong><span>Recorded everyday practices</span></div></section><div class="life-triumph-grid"><form data-life-triumph class="life-paper"><h2>Record a moment</h2><label>What kind?<select name="kind">'+KINDS.map(([id,t])=>'<option value="'+id+'">'+t+'</option>').join('')+'</select></label><label>Title (optional)<input name="title" maxlength="140"></label><label>What would you like to remember?<textarea name="body" rows="5" maxlength="3000"></textarea></label><button class="life-action" type="submit">Keep this moment</button><p role="status" data-life-status></p></form><section class="life-paper"><h2>Your collection</h2><div data-life-records>'+records.map(r=>'<article class="life-record"><small>'+e(KINDS.find(k=>r.sources.some(s=>s.app==='life-triumph'&&s.id===k[0]))?.[1])+' · '+e(r.updatedAt.slice(0,10))+'</small><a href="#guide/workspace/record/'+encodeURIComponent(r.id)+'"><strong>'+e(r.title)+'</strong></a><p>'+e(r.body)+'</p></article>').join('')+(records.length?'':'<p>Nothing recorded yet. Ordinary things count, too.</p>')+'</div></section></div><section class="life-paper life-triumph-tools"><h2>Things to return to</h2>'+link('#tool/gratitude','Gratitude practice')+link('#tool/positive-memory','Remember a good moment')+link('#wisbody','A little reassurance')+'</section></section>';
}
export function mountTriumphs(root,getAccount,storage=localStorage){
 const owner=getAccount().uid||null,ctl=new AbortController();
 const paint=()=>{const a=getAccount();root.innerHTML=triumphMarkup(safeData(storage,a),a.locked,a.locked?undefined:savedMilestones(storage));};
 paint();root.addEventListener('submit',ev=>{const f=ev.target;if(!f.matches('[data-life-triumph]'))return;ev.preventDefault();try{const a=getAccount();if(a.locked||(a.uid||null)!==owner)throw Error('Your workspace has changed. Open Account.');const v=Object.fromEntries(new FormData(f));saveTriumph(storage,v.kind,v.title,v.body);paint();root.querySelector('[data-life-status]').textContent='Moment saved privately.';}catch(err){f.querySelector('[data-life-status]').textContent=err.message;}},{signal:ctl.signal});return ()=>ctl.abort();
}
export function groundingMarkup(){
 return '<section class="life-grounding"><div class="life-grounding-scene"><p class="life-kicker">A PLACE TO RETURN TO</p><h1>Your Sanctuary</h1><p>Nothing needs to be achieved here.</p><img src="ns-character-meditate.webp" alt="" width="210" height="210"><div class="life-grounding-note"><h2>Take a moment</h2><p>Find a comfortable position. You can look around, notice what supports you, or simply sit. There is no right way to feel.</p><button type="button" class="life-action" data-life-quiet>Start a quiet minute</button><p data-life-quiet-status role="status"></p></div></div><div class="life-grounding-links">'+[['#tool/grounding','Grounding','Notice your surroundings at your own pace.'],['#lifestyle/focus','SimplyFocus','Make a calmer space with sound and focus tools.'],['#stim-space','Stim Space','Explore sensory activities.'],['#wisbody','Wisbody','A gentle reflection for today.']].map(([href,title,desc])=>'<a href="'+href+'" class="life-paper"><strong>'+title+'</strong><span>'+desc+'</span></a>').join('')+'</div></section>';
}
export function mountGrounding(root){
 root.innerHTML=groundingMarkup();const ctl=new AbortController();let timer=null,until=0;const b=root.querySelector('[data-life-quiet]'),status=root.querySelector('[data-life-quiet-status]');
 const stop=(message='')=>{if(timer!==null)clearInterval(timer);timer=null;b.textContent='Start a quiet minute';status.textContent=message;};
 b.addEventListener('click',()=>{if(timer!==null){stop('You can return whenever you like.');return;}until=Date.now()+60000;b.textContent='End quiet minute';status.textContent='A quiet minute has begun. No need to watch the clock.';timer=setInterval(()=>{if(Date.now()>=until)stop('Your quiet minute is complete. Stay as long as you wish.');},250);},{signal:ctl.signal});
 return ()=>{ctl.abort();if(timer!==null)clearInterval(timer);};
}
export function updateLifeBanner(account,hash){const banner=document.querySelector('.life-banner');if(banner)banner.innerHTML=bannerMarkup(account,hash);}
