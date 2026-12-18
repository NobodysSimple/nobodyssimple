// Character-first navigation. Existing activities remain canonical; no AI or mental-health scoring.
import {DOMAINS,profileRecords,selfMapRight,saveProfile,connectOriginal,domainIcon} from './ns-self-map.mjs';
import {focusMarkup,bindFocus} from './ns-character-focus.mjs';
import {mountCharacterLoadout} from './ns-character-loadout.mjs';
import {previewHomeMarkup} from './ns-character-preview.mjs';
import {readWorkspace,live,saveRecord} from './ns-field-guide-workspace-data.mjs';
import {readLearnProgress} from './ns-learn-progress-v2.mjs';
import {completedCampaignSteps} from './ns-profile-missions.mjs';
import {DEFAULT_APPEARANCE,cleanAppearance,readAppearance,saveAppearance,appearanceFields,avatarMarkup,portraitMarkup,spritePickerMarkup,spritePackReady} from './ns-life-appearance.mjs';
import {hydrateCharacterImages,loadCharacterLibrary,compatibleGear,hiddenGear,GEAR_KEYS,GEAR_DEFAULTS,poseId} from './ns-life-layered-avatar.mjs';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const routeName=hash=>(String(hash||'#home').replace(/^#/,'').split('/')[0]||'home');
const top=[['home','Character'],['learn','Learn'],['triumphs','Triumphs'],['blog','Community'],['messages','DMs']];
const glyphs={home:'M12 3 3 10v10h6v-6h6v6h6V10Z',guide:'M5 3h14v18H5ZM8 7h8M8 11h8M8 15h5',learn:'M3 5q5-2 9 1q4-3 9-1v14q-5-2-9 1q-4-3-9-1ZM12 6v14',triumphs:'M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z',blog:'M21 11a8 8 0 0 1-8 8H5l1.5-3A8 8 0 1 1 21 11ZM8 11h.01M12 11h.01M16 11h.01',messages:'M3 5h18v14H3ZM3 6l9 7 9-7',settings:'M10 3h4l.6 3 2 .9 2.6-1.6 2.8 2.8-1.6 2.6.9 2 3 .6v4l-3 .6-.9 2 1.6 2.6-2.8 2.8-2.6-1.6-2 .9-.6 3h-4l-.6-3-2-.9-2.6 1.6L2 22l1.6-2.6-.9-2-3-.6v-4l3-.6.9-2L2 7.6l2.8-2.8 2.6 1.6 2-.9ZM12 12a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z'};
const navIcon=id=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+glyphs[id]+'"/></svg>';
const settingsIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="m10 2-.5 3-2 .8L5 4.1 2.9 6.2l1.7 2.5-.8 2-3 .5v3l3 .5.8 2L2.9 19 5 21.1l2.5-1.7 2 .8.5 3h3l.5-3 2-.8 2.5 1.7 2.1-2.1-1.7-2.5.8-2 3-.5v-3l-3-.5-.8-2 1.7-2.5L18 4.1l-2.5 1.7-2-.8L13 2Z" transform="translate(1 0) scale(.91)"/><circle cx="12" cy="12" r="3.3"/></svg>';
const arrow=dir=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+({left:'m15 4-8 8 8 8',right:'m9 4 8 8-8 8',down:'m4 9 8 8 8-8',up:'m4 15 8-8 8 8'}[dir])+'"/></svg>';
const link=(href,label,cls='')=>'<a class="'+cls+'" href="'+href+'">'+e(label)+'</a>';
const read=storage=>{const r=readWorkspace(storage,{importLegacy:false});if(!r.ok)throw Error(r.error);return r.data;};
const safeData=(storage,account)=>{if(account.locked)return null;try{return read(storage);}catch{return null;}};
export function directionBetween(from,to){
 const a=routeName(from),b=routeName(to);if(a===b)return '';
 const pos={blog:-3,blogs:-3,discussion:-3,writing:-3,post:-3,learn:-2,triumphs:-1,home:0,guide:-1,lifestyle:1,simplyfocus:1};
 if(b==='grounding')return 'down';if(a==='grounding'&&b==='home')return 'up';
 if(a==='guide'&&b==='home')return 'right';if(a==='lifestyle'&&b==='home')return 'left';
 if(a==='home'&&b==='guide')return 'left';if(a==='home'&&b==='lifestyle')return 'right';
 if(b==='home')return 'right';if(a==='home'&&!(b in pos))return 'left';
 if(a in pos&&b in pos&&pos[a]!==pos[b])return pos[b]<pos[a]?'left':'right';
 return '';
}
export function bannerIdentityMarkup(account={},appearance=DEFAULT_APPEARANCE,milestones={}){
 const safe=account.locked?DEFAULT_APPEARANCE:appearance;
 const level=account.locked?'Locked':String(levelFromMilestones(milestones).level);
 return '<span class="life-brand-portrait" data-life-banner-portrait aria-hidden="true">'+portraitMarkup(safe)+'</span><span class="life-brand-copy"><strong data-life-banner-name>'+e(account.nickname||(account.signedIn?'Nobody':'Guest'))+'</strong><small class="life-brand-power" data-life-banner-level title="Power level counts recorded activities, not wellbeing or personal worth."><span aria-hidden="true">✧</span> Power level '+level+'</small></span>';
}
export function bannerMarkup(account={},hash='#home',appearance=DEFAULT_APPEARANCE,milestones={}){
 const n=routeName(hash),active=['discussion','discussion-moderation','writing','blogs','post','community','watch','profile'].includes(n)?'blog':n;
 const settings=[['#account','Account overview'],['#account/appearance','Appearance & accessibility'],...(account.signedIn?[['#account/profile','Edit profile'],['#account/security','Login & security'],['#account/notifications','Notifications'],['#account/privacy','Privacy & data'],['#account/community','Community & blocked accounts'],['#account/learning','Learning preferences'],['#account/saved','Saved items']]:[])];
 return '<a class="life-brand" href="#account" aria-label="Your account">'+bannerIdentityMarkup(account,appearance,milestones)+'</a><nav class="life-top-tabs" aria-label="Main destinations">'+top.map(([id,t])=>'<a href="#'+id+'" '+(active===id?'aria-current="page"':'')+'>'+navIcon(id)+'<span>'+t+'</span></a>').join('')+'</nav><div class="life-header-actions"><a class="life-support" href="#support">Get help</a><button type="button" class="life-updates-button" data-ns-updates-toggle aria-label="Developer updates" title="Developer updates"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z"/><path d="M10 21h4"/></svg><span class="ns-updates-dot" aria-hidden="true"></span></button><details class="life-settings life-header-menu"><summary aria-label="Settings" title="Settings">'+settingsIcon+'</summary><nav aria-label="Settings menu"><strong class="life-menu-heading">Settings</strong>'+settings.map(([h,t])=>link(h,t)).join('')+'</nav></details><details class="life-more life-header-menu"><summary aria-label="More places" title="More places">⋯</summary><nav aria-label="Other resources"><strong class="life-menu-heading">More places</strong>'+[['#lifestyle','Work'],['#grounding','Sanctuary'],['#team','Meet the team'],['#install','Save as an app'],['#community','Feedback']].map(([h,t])=>link(h,t)).join('')+'<a href="https://ko-fi.com/nobodyssimple" target="_blank" rel="noopener noreferrer">Tip our project ↗</a></nav></details></div>';
}
export function applyBannerAppearance(appearance=DEFAULT_APPEARANCE){
 const safe=cleanAppearance(appearance),banner=document.querySelector('.life-banner');
 if(!banner)return;
 banner.dataset.lifeBanner=safe.banner;
 const portrait=banner.querySelector('[data-life-banner-portrait]');
 if(portrait){portrait.innerHTML=portraitMarkup(safe);hydrateCharacterImages(portrait);}
}
export function refreshLifeIdentity(account={},storage=localStorage){
 const banner=document.querySelector('.life-banner');if(!banner)return;
 const appearance=account.locked?DEFAULT_APPEARANCE:readAppearance(storage,account.uid);
 const milestones=account.locked?{}:savedMilestones(storage);
 const brand=banner.querySelector('.life-brand');
 if(brand){brand.innerHTML=bannerIdentityMarkup(account,appearance,milestones);hydrateCharacterImages(brand);}
 banner.dataset.lifeBanner=appearance.banner;
}
export function levelFromMilestones(m={}){const lessons=Math.max(0,Math.floor(Number(m.lessons)||0)),practices=Math.max(0,Math.floor(Number(m.practices)||0)),xp=lessons+practices;return {level:1+Math.floor(xp/5),progress:xp%5,total:xp};}
export function levelMarkup(m,locked=false){if(locked)return '<div class="life-level"><small>POWER LEVEL</small><span>Locked</span></div>';const v=levelFromMilestones(m);return '<div class="life-level" title="One activity point per recorded lesson or everyday practice. Five points per level. This does not measure wellbeing or personal worth."><small>POWER LEVEL</small><strong>'+v.level+'</strong><progress max="5" value="'+v.progress+'" aria-label="Activities towards next level"></progress><span>'+v.progress+' / 5 to next level</span></div>';}
export function returnMarkup(hash){const n=routeName(hash);if(n==='home')return '';const dir=n==='grounding'?'up':(['lifestyle','simplyfocus'].includes(n)?'left':'right');return '<a class="life-return life-return-'+dir+'" href="#home" aria-label="Return to Character" title="Return to Character">'+arrow(dir)+'<span>Character</span></a>';}
export function communityMarkup(hash){const n=routeName(hash);if(n==='post'||n==='discussion-moderation'||(n==='discussion'&&String(hash).split('/').filter(Boolean).length>1))return '<a class="life-community-back" href="#blog">← Community</a>';return '';}
const everydayHelp = '<nav class="life-home-actions" aria-label="Help for right now">'+
 '<a href="#navigate"><strong>Find help with a problem</strong><span aria-hidden="true">→</span></a></nav>';
export function characterMarkup(data,locked=false,appearance=DEFAULT_APPEARANCE,milestones={},compassPreview=false){
 const slot=d=>'<button type="button" class="life-slot" data-life-domain="'+d.id+'" aria-haspopup="dialog">'+domainIcon(d.icon)+'<span>'+e(d.title)+'</span>'+(data&&profileRecords(data,d.id).some(r=>r.body.trim()||Object.values(r.fields).some(Boolean))?'<i aria-label="Saved"></i>':'')+'</button>';
 return '<section class="life-character" aria-label="Character home"><h1 class="life-sr">Your character</h1>'+everydayHelp+(compassPreview?previewHomeMarkup(data,locked):'')+'<div class="life-character-stage"><a class="life-direction life-left" href="#guide">'+arrow('left')+'<span>Notepad</span></a><div class="life-loadout"><div class="life-column life-column-left"><div data-life-profile-left><button type="button" class="life-class" data-life-domain="class" aria-haspopup="dialog"><span class="life-class-emblem">'+domainIcon('class')+'</span><strong>My Profile</strong><small>5Ps formulation</small></button>'+levelMarkup(milestones,locked)+'</div><button type="button" class="life-customise" data-life-customise aria-pressed="false" '+(locked?'disabled':'')+'><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m8 3-6 4 3 5 3-2v11h8V10l3 2 3-5-6-4c-1 3-7 3-8 0Z"/></svg><span>Customise</span></button><div data-life-gear-left hidden><p class="life-gear-status" data-life-gear-status role="status"></p>'+appearanceFields(['hat','scarf','outfit','pack'],appearance)+'</div></div><div class="life-person"><div class="life-emblem" aria-hidden="true"><svg viewBox="0 0 320 320"><circle cx="160" cy="160" r="148"/><circle cx="160" cy="160" r="118"/><circle cx="160" cy="160" r="86"/><path d="M160 5v310M5 160h310M50 50l220 220M270 50 50 270"/><path d="M160 35 285 160 160 285 35 160Z"/></svg></div><div class="life-avatar-wrap" data-life-avatar>'+avatarMarkup(appearance)+'</div><button type="button" class="life-character-checkin" data-ns-open-checkin><span aria-hidden="true">✧</span> Daily check-in</button><a class="life-down" href="#grounding" aria-label="Sanctuary – take a quiet minute">'+arrow('down')+'<span>Sanctuary</span></a><div data-life-sprite-host hidden></div><div class="life-appearance-actions" hidden><button type="button" data-life-appearance-save>Save appearance</button><button type="button" data-life-appearance-cancel>Cancel</button><p role="status" data-life-appearance-status></p></div></div><div class="life-column life-column-right"><div data-life-profile-right><div data-character-loadout></div></div><div data-life-gear-right hidden>'+appearanceFields(['shoes','accessory','scene','banner'],appearance)+'</div></div></div><a class="life-direction life-right" href="#lifestyle">'+arrow('right')+'<span>Work</span></a></div><div data-life-focus-host>'+focusMarkup(data,locked)+'</div><details class="life-character-domains"><summary>Life domains and self-map</summary><div class="life-slots">'+DOMAINS.map(slot).join('')+'</div></details><div class="life-bottom"><span class="life-private">'+(locked?'Private map locked · unlock in Account':'Your map is private. Activity levels are not wellbeing scores.')+'</span></div><dialog class="life-dialog ns-self-map-book" aria-labelledby="life-dialog-title"><div class="life-dialog-top"><span id="life-dialog-title">Your Self-Map</span><button type="button" data-life-close aria-label="Close">×</button></div><div data-life-dialog-content></div></dialog></section>';
}
export function mountCharacter(root,getAccount,storage=localStorage,{compassPreview=false}={}){
 const owner=getAccount().uid||null,ctl=new AbortController(),signal=ctl.signal;
 let data=safeData(storage,getAccount()),selected='',chosen='',dirty=false,trigger=null;
 let appearance=getAccount().locked?{...DEFAULT_APPEARANCE}:readAppearance(storage,owner),draft={...appearance},editing=false;
 const applyScene=scene=>{document.body.dataset.lifeScene=scene;};
 root.innerHTML=characterMarkup(data,getAccount().locked,appearance,getAccount().locked?{}:savedMilestones(storage),compassPreview);applyScene(appearance.scene);applyBannerAppearance(appearance);hydrateCharacterImages(root);
 mountCharacterLoadout(root.querySelector('[data-character-loadout]'),{storage,getAccount,signal});
 bindFocus(root.querySelector('[data-life-focus-host]'),{storage,getAccount,owner,signal});
 const preview=()=>{root.querySelector('[data-life-avatar]').innerHTML=avatarMarkup(draft);applyScene(draft.scene);applyBannerAppearance(draft);hydrateCharacterImages(root.querySelector('[data-life-avatar]'));};
 let library=null,libraryLoaded=false;let packReady=true;const spriteHost=root.querySelector('[data-life-sprite-host]');const drawSprites=()=>{const scroll=spriteHost.querySelector('.life-sprite-grid')?.scrollTop||0;spriteHost.innerHTML=spritePickerMarkup(draft,packReady);spriteHost.querySelector('.life-sprite-grid').scrollTop=scroll;hydrateCharacterImages(spriteHost);};
 const syncGear=()=>{
  const hidden=hiddenGear(library,draft);
  for(const el of root.querySelectorAll('[data-life-gear]')){
   const k=el.dataset.lifeGear;
   if(GEAR_KEYS.includes(k)){
    for(const opt of el.options){
     const available=compatibleGear(library,draft,k,opt.value);
     if(!opt.dataset.originalLabel)opt.dataset.originalLabel=opt.textContent;
     opt.disabled=!available&&opt.value!==draft[k];
     opt.textContent=opt.dataset.originalLabel+(!available?(opt.value===draft[k]?' (saved · hidden)':' (not fitted)'):'');
    }
    el.value=draft[k];el.disabled=!Array.from(el.options).some(o=>o.value!==GEAR_DEFAULTS[k]&&compatibleGear(library,draft,k,o.value))&&draft[k]===GEAR_DEFAULTS[k];
    el.closest('.life-gear-slot')?.classList.toggle('life-gear-hidden',hidden.includes(k));
   }else el.value=draft[k];
  }
  const msg=root.querySelector('[data-life-gear-status]');
  if(msg)msg.textContent=!libraryLoaded?'Loading fitted clothing…':!library?'Preparing your wardrobe.':hidden.length?'Your saved '+hidden.map(k=>({hat:'headwear',pack:'backpack',shoes:'footwear'}[k]||k)).join(', ')+' cannot appear in this pose. They return automatically on a compatible pose.':(library.poses?.[poseId(draft)]?.fallback||library.fallback||poseId(draft)?.startsWith('classic-')?'Built-in fitted wardrobe is available. The optional illustrated atlas pack provides more detailed clothing.':'Clothing follows this illustration’s pose. Existing props stay in front, and occupied hands use fitted accessory charms where possible.');
 };
 void loadCharacterLibrary().then(m=>{if(signal.aborted)return;library=m;libraryLoaded=true;if(editing)syncGear();});
 void spritePackReady().then(ready=>{if(signal.aborted)return;packReady=ready;if(editing)drawSprites();});
 const mode=value=>{editing=value;spriteHost.hidden=!value;root.querySelector('.life-character').classList.toggle('life-editing',value);for(const name of ['left','right']){root.querySelector('[data-life-profile-'+name+']').hidden=value;root.querySelector('[data-life-gear-'+name+']').hidden=!value;}root.querySelector('.life-character-checkin').hidden=value;root.querySelector('.life-appearance-actions').hidden=!value;const b=root.querySelector('[data-life-customise]');b.setAttribute('aria-pressed',String(value));b.querySelector('span').textContent=value?'Back to Self-Map':'Customise';if(value){draft={...appearance};drawSprites();syncGear();root.querySelector('[data-life-appearance-status]').textContent='';}else{draft={...appearance};}preview();};

 const dialog=root.querySelector('.ns-self-map-book'),content=dialog.querySelector('[data-life-dialog-content]');
 const check=()=>{const a=getAccount();if(a.locked||(a.uid||null)!==owner)throw Error('Your private workspace is locked or has changed. Open Account to continue.');};
 const refresh=()=>{check();data=read(storage);dialog.classList.toggle('life-profile-dialog',selected==='class');dialog.querySelector('#life-dialog-title').textContent=selected==='class'?'My Profile':'Your Self-Map';content.innerHTML=selfMapRight(data,selected,chosen);dirty=false;};
 const close=()=>{if(dirty&&!window.confirm('Close without saving these edits?'))return;dirty=false;dialog.close();};
 const error=err=>{const status=content.querySelector('[role=status]');if(status)status.textContent=err.message;else{content.replaceChildren();const p=document.createElement('p');p.textContent=err.message;content.append(p);const a=document.createElement('a');a.href='#account';a.textContent='Open Account';content.append(a);}};
 root.addEventListener('change',ev=>{const select=ev.target.closest('[data-life-gear]');if(!editing||!select)return;const k=select.dataset.lifeGear;if(GEAR_KEYS.includes(k)&&!compatibleGear(library,draft,k,select.value)){syncGear();return;}draft=cleanAppearance({...draft,[k]:select.value});/* Keep saved wardrobe values even when the new pose occludes an item. */syncGear();drawSprites();preview();},{signal});
 root.addEventListener('click',ev=>{
   const tone=ev.target.closest('[data-life-tone]');if(editing&&tone){draft=cleanAppearance({...draft,skin:tone.dataset.lifeTone});drawSprites();preview();root.querySelector('[data-life-tone="'+draft.skin+'"]')?.focus({preventScroll:true});return;}
   const sprite=ev.target.closest('[data-life-sprite]');if(editing&&sprite){draft=cleanAppearance({...draft,sprite:sprite.dataset.lifeSprite});/* Preserve equipped items; only the rendered layers change with pose. */syncGear();drawSprites();preview();root.querySelector('[data-life-sprite="'+draft.sprite+'"]')?.focus({preventScroll:true});return;}
   if(ev.target.closest('[data-life-customise]')){if(!editing){try{check();mode(true);}catch(err){window.alert(err.message);}}else if(JSON.stringify(draft)===JSON.stringify(appearance)||window.confirm('Discard unsaved appearance changes?'))mode(false);return;}
   if(ev.target.closest('[data-life-appearance-cancel]')){mode(false);return;}
   if(ev.target.closest('[data-life-appearance-save]')){try{check();appearance=saveAppearance(storage,owner,draft);mode(false);if(owner){const detail={uid:owner,appearance:{...appearance}};window.dispatchEvent(new CustomEvent('ns:character-saved',{detail}));detail.promise?.catch(()=>{if(root.isConnected)window.dispatchEvent(new CustomEvent('ns:character-sync-error'));});}}catch(err){root.querySelector('[data-life-appearance-status]').textContent=err.message;}return;}
   if(editing&&ev.target.closest('a[href]')&&JSON.stringify(draft)!==JSON.stringify(appearance)&&!window.confirm('Leave without saving your appearance?')){ev.preventDefault();return;}
   const b=ev.target.closest('[data-life-domain]');if(b){trigger=b;selected=b.dataset.lifeDomain;chosen='';dirty=false;content.replaceChildren();try{refresh();}catch(err){error(err);}dialog.showModal();dialog.querySelector('[data-life-close]').focus();return;}
   if(ev.target.closest('[data-life-close]')){close();return;}
   if(ev.target.closest('a[href]')&&dirty&&!window.confirm('Leave without saving these edits?'))ev.preventDefault();
 },{signal});
 dialog.addEventListener('cancel',ev=>{ev.preventDefault();close();},{signal});
 dialog.addEventListener('close',()=>{trigger?.focus();},{signal});
 content.addEventListener('input',ev=>{if(ev.target.closest('[data-sm-form]'))dirty=true;},{signal});
 content.addEventListener('change',ev=>{if(!ev.target.matches('[data-sm-version]'))return;if(dirty&&!window.confirm('Switch version without saving?')){ev.target.value=chosen||content.querySelector('[data-sm-form]').dataset.record;return;}chosen=ev.target.value;try{refresh();}catch(err){error(err);}},{signal});
 content.addEventListener('submit',ev=>{const f=ev.target;if(!f.matches('[data-sm-form],[data-sm-connect]'))return;ev.preventDefault();try{check();const v=Object.fromEntries(new FormData(f));if(f.matches('[data-sm-form]')){const creedSaved=ev.submitter?.classList.contains('sm-creed-save');const r=saveProfile(storage,selected,v,f.dataset.record,Number(f.dataset.revision));chosen=r.id;refresh();content.querySelector('[data-sm-status]').textContent=creedSaved?'Your private creed is saved.':'Saved to your private Self-Map.';if(creedSaved)content.querySelector('.sm-creed')?.scrollIntoView({block:'center',behavior:'auto'});if(trigger?.classList.contains('life-slot')&&!trigger.querySelector('i')){const mark=document.createElement('i');mark.setAttribute('aria-label','Saved');trigger.append(mark);}}else{if(dirty)throw Error('Save your map edits before connecting an entry.');connectOriginal(storage,v.entry,selected);refresh();const st=content.querySelector('[data-sm-connect-status]');if(st)st.textContent='Entry connected.';}}catch(err){error(err);}},{signal});
 return ()=>{ctl.abort();if(dialog.open)dialog.close();applyScene(appearance.scene);applyBannerAppearance(appearance);};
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
 try{practice+=completedCampaignSteps(read(storage));}catch{}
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
export {sanctuaryMarkup as groundingMarkup, mountSanctuary as mountGrounding} from './ns-sanctuary.mjs';
export function updateLifeBanner(account,hash){const banner=document.querySelector('.life-banner');if(banner){const appearance=account.locked?DEFAULT_APPEARANCE:readAppearance(localStorage,account.uid);banner.innerHTML=bannerMarkup(account,hash,appearance,account.locked?{}:savedMilestones(localStorage));banner.dataset.lifeBanner=appearance.banner;hydrateCharacterImages(banner);}let back=document.querySelector('[data-life-return]');if(!back){back=document.createElement('nav');back.dataset.lifeReturn='';back.setAttribute('aria-label','Directional navigation');}if(back.parentElement!==document.body)document.body.append(back);back.innerHTML=returnMarkup(hash);back.hidden=routeName(hash)==='home';const community=document.querySelector('[data-life-community]');if(community){community.innerHTML=communityMarkup(hash);community.hidden=!community.innerHTML;}document.body.dataset.lifeScene=account.locked?'countryside':readAppearance(localStorage,account.uid).scene;}
