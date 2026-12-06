import {escapeHTML as esc} from './core.mjs';
import {renderCultureAtlas} from './ns-cultural-atlas.mjs';
import {offerFieldGuideDraft} from './ns-field-guide-workspace-ui.mjs';
import {DOMAINS,RESIDENTS,inventoryItems,searchableItems,findItems} from './explorer-catalog.mjs';
import {readExplorer,saveExplorer} from './explorer-store.mjs';
import {GEAR,DEFAULT_GEAR,cleanGear,avatarSVG,discoveriesFor,normaliseConnections} from './explorer-profile.mjs';
import {CAMPAIGNS,SKILLS,BY_ID,LESSONS,personalTree,skillStatus,recordSkill,chapterStates} from './explorer-journey.mjs';
import {GOALS,FACTORS,PATHS,suggestPaths,missionTransition,RULE_VERSION} from './explorer-rules.mjs';
export {explorerAlias,explorerOwner} from './explorer-routes.mjs';
const e=v=>esc(String(v??''));
const link=(href,label,cls='ex-link')=>'<a class="'+cls+'" href="'+e(href)+'">'+e(label)+'</a>';
const img=(pose,cls='')=>'<img class="'+cls+'" src="ns-character-'+e(pose)+'.webp" alt="" width="96" height="96">';
const card=(html)=>'<section class="ex-card">'+html+'</section>';
const head=(title,sub,back='')=>'<header class="ex-head">'+(back?link(back,'← Back'):'')+'<h1>'+e(title)+'</h1>'+(sub?'<p>'+e(sub)+'</p>':'')+'</header>';
const tabs=(rows,selected)=>'<nav class="ex-tabs" aria-label="Section navigation">'+rows.map(([id,label,href])=>'<a href="'+href+'" '+(selected===id?'aria-current="page"':'')+'>'+e(label)+'</a>').join('')+'</nav>';
const journeyTabs=(id)=>tabs([['path','My path','#journey'],['today','Today','#lifestyle'],['learn','Learn','#learn']],id);
const worldTabs=(id)=>tabs([['atlas','Atlas','#world/atlas'],['articles','Articles','#world/articles'],['community','Community','#discussion']],id);
const invTabs=(id)=>tabs([['equipped','Equipped','#inventory'],['tools','All tools','#inventory/tools'],['guide','Field Guide','#guide']],id);
const rows=(items)=>items.map(x=>'<a class="ex-item" href="'+e(x.href)+'"><span><strong>'+e(x.title)+'</strong><small>'+e(x.description||x.type||'')+'</small></span><span aria-hidden="true">›</span></a>').join('');
const button=(action,label)=>'<button type="button" class="ex-primary" data-ex-action="'+e(action)+'">'+e(label)+'</button>';
const goalLabel=id=>GOALS.find(g=>g.id===id)?.label||'Choose your direction';
const pathBy=id=>PATHS.find(p=>p.id===id);
const campaignTitle=id=>CAMPAIGNS.find(c=>c[0]===id)?.[1]||goalLabel(id);
const avatar=s=>s.gear?avatarSVG(s.gear):img(appearances.some(a=>a[0]===s.appearance)?s.appearance:'base');
const locked=()=>card('<h2>Your private work is locked</h2><p>Unlock it in Account, or explore public resources.</p>'+link('#account','Open Account','ex-primary'));
const fallback=()=>card('<h2>No matching results</h2><p>Try a different word or browse the categories.</p>');
const factors=[['presenting','What is happening?','Presenting'],['predisposing','What may have shaped this?','Predisposing'],['precipitating','What brings it on?','Precipitating'],['perpetuating','What may keep it going?','Perpetuating'],['protective','What helps?','Protective']];
const appearances=[['base','Classic'],['hiking','Explorer'],['reading','Reader'],['plant','Gardener'],['thinking','Thinker']];
export function renderExplorerScreen(root,name,parts,ctx){
 const controller=new AbortController(),signal=controller.signal;let atlasCleanup=()=>{};
 const account=()=>ctx.accountState();
 const owner=account().uid||null;
 const checkPrivate=()=>{if(account().locked||(account().uid||null)!==owner)throw Error('Private workspace changed');};
 const privateRead=()=>{checkPrivate();return readExplorer(localStorage);};
 const privateWrite=x=>{checkPrivate();return saveExplorer(localStorage,x);};
 const frame=(html)=>{root.innerHTML='<div class="ex-page ex-screen-'+e(name)+'">'+html+'</div>';};
 const on=(selector,event,fn)=>root.querySelector(selector)?.addEventListener(event,fn,{signal});
 const status=(text)=>{const el=root.querySelector('[data-ex-status]');if(el)el.textContent=text;};
 const safe=(fn)=>{try{fn();}catch(err){status('Could not save or open your private work. Nothing was overwritten. Check Account.');}};
 function home(){
  let resume='';
  if(!account().locked)try{const s=privateRead(),p=pathBy(s.formulation.path);if(p&&!s.formulation.safety)resume=card('<div class="ex-row">'+img('hiking')+'<div><small>YOUR JOURNEY</small><h2>'+e(campaignTitle(s.formulation.goal))+'</h2><p>'+e(p.title)+'</p></div></div>'+link('#journey/mission/'+p.id,'Continue my journey','ex-primary'));}catch{}
  frame(head('Sanctuary','There is more to discover.')+card('<h2>What would help today?</h2>'+link('#navigate','Find my next step →','ex-primary')+'<div class="ex-actions"><button type="button" class="ex-secondary" data-ns-open-checkin>Daily check-in</button>'+(!resume?link('#journey','Start exploring','ex-secondary'):'')+'</div>')+
   '<section class="ex-scene" aria-label="Sanctuary residents"><div class="ex-village-grid">'+RESIDENTS.slice(0,5).map(r=>'<a href="#explorer/resident/'+r[0]+'" class="ex-hotspot ex-resident-'+r[0]+'">'+img(r[3])+'<strong>'+e(r[1])+'</strong><small>'+e(r[2])+'</small></a>').join('')+'<a href="#world/atlas" class="ex-hotspot ex-board"><span aria-hidden="true">▤</span><strong>Noticeboard</strong><small>World & blogs</small></a></div></section>'+
   resume+card('<details><summary><strong>All places</strong></summary><div class="ex-place-grid">'+RESIDENTS.map(r=>link(r[0]==='noticeboard'?'#world/atlas':'#explorer/resident/'+r[0],r[2],'ex-secondary')).join('')+'</div></details>')+
   card('<h2>Quick access</h2><div data-ns-quick-tools-home></div><div class="ex-actions">'+link('#inventory/tools','All tools')+link('#guide','Field Guide')+link('#account','Account')+'</div>')+
   '<p class="ex-foot">'+link('#classic-home','Previous Home layout & project updates')+'</p>');
  ctx.mountQuickToolsHome(root,ctx.accountState,{maxPins:4,collapseRecents:true});ctx.updateDailyCheckinButtons();
 }
 function explorer(){
  const mode=parts[0]||'';
  if(mode==='resident'){
   const r=RESIDENTS.find(r=>r[0]===parts[1]);
   if(!r){frame(head('Resident not found','','#home')+link('#home','Return to Sanctuary'));return;}
   frame(head(r[1],r[2],'#home')+card('<div class="ex-row">'+img(r[3])+'<div><h2>'+e(r[2])+'</h2><p>'+e(r[5])+'</p></div></div>'+link(r[4],'Explore '+r[2],'ex-primary')+(r[0]==='hearthkeeper'?'<div class="ex-actions">'+link('#stim-space','Stim Space')+link('#inventory/tools','Regulation tools')+'</div>':'')));
   return;
  }
  if(mode==='domain'){
   const d=DOMAINS.find(d=>d[0]===parts[1]);
   if(!d){frame(head('Domain not found','','#explorer')+link('#explorer','Return to Explorer'));return;}
   const item=inventoryItems.find(t=>t.id===d[3]);
   let discoveries='';if(!account().locked)try{checkPrivate();const entries=discoveriesFor(localStorage,d[0]);discoveries=card('<h2>Your discoveries</h2>'+(entries.length?entries.map(x=>'<a class="ex-item" href="#guide/workspace/record/'+encodeURIComponent(x.id)+'"><span><strong>'+e(x.title)+'</strong><small>'+e(x.body.slice(0,200))+'</small></span><span aria-hidden="true">›</span></a>').join(''):'<p>Not explored yet. Try an activity or add your own observation.</p>'));}catch{discoveries=card('<p>Saved discoveries could not be read. Nothing was changed.</p>');}
   frame(head(d[1],d[2],'#explorer')+card('<div class="ex-row">'+img(d[4])+'<div><h2>Explore this part of yourself</h2><p>Try an activity, then choose what you want to keep in your Field Guide. These domains are symbolic, not diagnostic.</p></div></div>'+(item?link(item.href,item.title,'ex-primary'):link('#navigate','Find a relevant activity','ex-primary'))+'<div class="ex-actions">'+link('#questionnaires','Questionnaires')+link('#guide','My discoveries')+'</div>') +discoveries+(account().locked?locked():card('<h2>Record a discovery</h2><label class="ex-label">What kind of discovery?<select data-ex-kind><option>Observation</option><option>Possible explanation</option><option>Something that helped before</option></select></label><label class="ex-label">Something I noticed<textarea maxlength="1500" rows="3" data-ex-discovery></textarea></label><label class="ex-label">Context (optional)<input maxlength="300" data-ex-context></label>'+button('discovery','Prepare Field Guide entry')+'<p data-ex-status role="status"></p>')));
   on('[data-ex-action="discovery"]','click',()=>safe(()=>{checkPrivate();const text=root.querySelector('[data-ex-discovery]').value.trim();if(!text){status('Write something you want to keep first.');return;}offerFieldGuideDraft({type:'note',title:d[1]+' · '+root.querySelector('[data-ex-kind]').value,body:text,context:root.querySelector('[data-ex-context]').value,capture:'notice',sources:[{app:'explorer',id:d[0],title:d[1],href:'#explorer/domain/'+d[0]}]});location.hash='#guide/workspace/compose/note';}));
   return;
  }
  if(account().locked){frame(head('Your Explorer','Your personal profile')+locked()+card(rows([{title:'Questionnaires',href:'#questionnaires'},{title:'Find my next step',href:'#navigate'}])));return;}
  let s;try{s=privateRead();}catch{frame(head('Your Explorer')+card('<p>Your saved record needs review. Nothing has been overwritten.</p>'+link('#account/saved','Saved work')));return;}
  if(mode==='class'){classScreen(s);return;}
  if(mode==='appearance'){
   const gear=cleanGear(s.gear);
   const picker=Object.entries(GEAR).map(([k,items])=>'<label class="ex-label">'+e(k[0].toUpperCase()+k.slice(1))+'<select name="'+k+'">'+items.map(([id,label])=>'<option value="'+id+'" '+(gear[k]===id?'selected':'')+'>'+e(label)+'</option>').join('')+'</select></label>').join('');
   frame(head('Appearance','Make your Explorer your own.','#explorer')+card('<div class="ex-avatar-preview">'+avatarSVG(gear)+'</div><form data-ex-appearance><div class="ex-gear-grid">'+picker+'</div><button class="ex-primary" type="submit">Save appearance</button><div class="ex-actions"><button type="button" class="ex-secondary" data-ex-reset>Reset preview</button><button type="button" class="ex-secondary" data-ex-undo>Undo preview</button>'+link('#explorer','Cancel')+'</div></form><p data-ex-status role="status"></p><p class="ex-foot">Equipment is cosmetic. Nothing is earned by reporting distress.</p>'));
   const form=root.querySelector('[data-ex-appearance]'),preview=()=>{const v=cleanGear(Object.fromEntries(new FormData(form)));root.querySelector('.ex-avatar-preview').innerHTML=avatarSVG(v);return v;};
   const apply=v=>{Object.entries(v).forEach(([k,id])=>form.elements[k].value=id);preview();};
   form.addEventListener('change',preview,{signal});on('[data-ex-reset]','click',()=>apply(DEFAULT_GEAR));on('[data-ex-undo]','click',()=>apply(gear));
   form.addEventListener('submit',ev=>{ev.preventDefault();safe(()=>{privateWrite({...privateRead(),gear:preview()});location.hash='#explorer';});},{signal});return;
  }
  frame(head('Your Explorer','A personal portrait, not a personality verdict.')+card('<small>YOUR CURRENT BUILD</small><h2>'+e(campaignTitle(s.formulation.goal))+'</h2>'+link('#explorer/class',s.formulation.goal?'View or edit My Class':'Create My Class','ex-primary'))+
   '<section class="ex-profile-scene"><div class="ex-avatar">'+avatar(s)+'</div><div class="ex-domain-grid">'+DOMAINS.map((d,i)=>'<a href="#explorer/domain/'+d[0]+'" class="ex-domain ex-domain-'+d[0]+'"><span class="ex-domain-icon" aria-hidden="true">'+['✧','◉','☏','◇','♡','▤','≈','✿','⚑','⊙'][i]+'</span><strong>'+e(d[1])+'</strong></a>').join('')+'</div></section>'+
   card('<h2>Explore yourself</h2>'+rows([{title:'Personality and questionnaires',description:'Big Five, systems and existing assessments',href:'#questionnaires'},{title:'Customise appearance',href:'#explorer/appearance'},{title:'Field Guide and saved discoveries',href:'#guide'},{title:'My Maps',href:'#account/maps'}])));
 }
 function classScreen(s){
  const f=s.formulation;
  let connections=normaliseConnections(f.connections);
  const factorOptions=factors.map(([id,label])=>'<option value="'+id+'">'+e(label)+'</option>').join('');
  frame(head('My Class','An editable working explanation, not a diagnosis.','#explorer')+card('<form data-ex-class><label class="ex-label">What would you like to work towards?<select name="goal"><option value="">Not sure yet</option>'+GOALS.map(g=>'<option value="'+g.id+'" '+(g.id===f.goal?'selected':'')+'>'+e(g.label)+'</option>').join('')+'</select></label>'+
   factors.map(([id,label,term])=>'<details class="ex-factor"><summary>'+e(label)+' <small>'+e(term)+'</small></summary><label class="ex-label">Optional private notes<textarea name="'+id+'" maxlength="1000" rows="3">'+e(f.notes?.[id]||'')+'</textarea></label></details>').join('')+
   '<fieldset><legend>Which possibilities fit your experience?</legend><p>You can select several or none. These are possibilities, not explanations the app has established.</p>'+FACTORS.map(x=>'<label class="ex-choice"><input type="checkbox" name="factor" value="'+x.id+'" '+(f.factors?.includes(x.id)?'checked':'')+'>'+e(x.label)+'</label>').join('')+'</fieldset>'+
   '<details class="ex-factor"><summary>How these connect</summary><p>Describe links you have noticed or possibilities you want to consider. They are not established causes.</p><div data-ex-connections></div><div class="ex-gear-grid"><label class="ex-label">From<select data-ex-from>'+factorOptions+'</select></label><label class="ex-label">To<select data-ex-to>'+factorOptions+'</select></label></div><label class="ex-label">Connection type<select data-ex-connection-kind><option value="possible">Possible explanation</option><option value="observed">Observed together</option></select></label><label class="ex-label">Context or counterexample<input data-ex-connection-context maxlength="500"></label><button type="button" class="ex-secondary" data-ex-add-connection>Add connection</button></details><label class="ex-choice"><input type="checkbox" name="safety" '+(f.safety?'checked':'')+'>I need help with an unsafe situation or immediate support.</label><button type="button" class="ex-primary" data-ex-preview>Preview possible paths</button><div data-ex-preview-result aria-live="polite"></div><p data-ex-status role="status"></p></form><p class="ex-foot">Saved on this device in your private workspace; cloud sync is not enabled for this pilot. Free text is never analysed.</p>')+card(link('#journey/skills','Explore the skill tree')+' · '+link('#journey','View my Journey')));
  const form=root.querySelector('[data-ex-class]');
  let pending=null;
  const invalidate=()=>{pending=null;root.querySelector('[data-ex-preview-result]').replaceChildren();};
  const paintConnections=()=>{root.querySelector('[data-ex-connections]').innerHTML=connections.length?connections.map((c,i)=>'<div class="ex-connection"><strong>'+e(factors.find(x=>x[0]===c.from)?.[1])+' → '+e(factors.find(x=>x[0]===c.to)?.[1])+'</strong><small>'+e(c.kind==='observed'?'Observed together':'Possible link')+' · '+e(c.context)+'</small><button type="button" class="ex-secondary" data-ex-remove="'+i+'">Remove</button></div>').join(''):'<p>No connections recorded yet.</p>';};
  paintConnections();
  on('[data-ex-add-connection]','click',()=>{const from=root.querySelector('[data-ex-from]').value,to=root.querySelector('[data-ex-to]').value;if(from===to){status('Choose two different factor groups.');return;}if(connections.length>=30){status('Remove a connection before adding another.');return;}connections=normaliseConnections([...connections,{id:crypto.randomUUID(),from,to,kind:root.querySelector('[data-ex-connection-kind]').value,context:root.querySelector('[data-ex-connection-context]').value}]);paintConnections();invalidate();status('Connection added to preview. Save when ready.');});
  form.addEventListener('click',ev=>{const b=ev.target.closest('[data-ex-remove]');if(!b)return;connections=connections.filter((_,i)=>i!==Number(b.dataset.exRemove));paintConnections();invalidate();},{signal});
  const collect=()=>{const d=new FormData(form);return {goal:String(d.get('goal')||''),factors:d.getAll('factor'),notes:Object.fromEntries(factors.map(([id])=>[id,String(d.get(id)||'')])),safety:d.has('safety'),connections:normaliseConnections(connections),path:''};};
  const preview=()=>{pending=collect();const r=suggestPaths(pending);const out=root.querySelector('[data-ex-preview-result]');out.innerHTML=r.support?'<p>Ordinary practice is not suggested for an unsafe situation.</p>'+link('#support','Get help','ex-primary')+'<button class="ex-secondary" type="submit">Save my changes without a path</button>':'<fieldset><legend>Choose an optional self-discovery path</legend><p>These are pilot activities, not clinical recommendations.</p>'+r.paths.map(p=>'<label class="ex-choice"><input type="radio" name="path" value="'+p.id+'" '+(p.id===f.path?'checked':'')+'><span><strong>'+e(p.title)+'</strong><small>'+e(p.reason)+'</small></span></label>').join('')+'<label class="ex-choice"><input type="radio" name="path" value="">No path for now</label></fieldset><button class="ex-primary" type="submit">Confirm and save</button>';};
  on('[data-ex-preview]','click',preview);
  form.addEventListener('input',ev=>{if(ev.target.name==='path')return;pending=null;root.querySelector('[data-ex-preview-result]').replaceChildren();},{signal});
  form.addEventListener('submit',ev=>{ev.preventDefault();safe(()=>{if(!pending){status('Preview your changes first.');return;}const d=new FormData(form),path=String(d.get('path')||'');if(path&&!suggestPaths(pending).paths.some(p=>p.id===path))return;const current=privateRead();privateWrite({...current,formulation:{...pending,path:pending.safety?'':path,ruleVersion:RULE_VERSION,revision:(current.formulation.revision||0)+1,confirmedAt:new Date().toISOString(),reason:path?suggestPaths(pending).paths.find(x=>x.id===path)?.reason:''}});location.hash='#journey';});},{signal});
 }
 function journey(){
  if(account().locked){frame(head('My Journey')+journeyTabs('path')+locked());return;}
  let s;try{s=privateRead();}catch{frame(head('My Journey')+card('<p>Your saved record needs review. Nothing has been overwritten.</p>'+link('#account/saved','Saved work')));return;}
  const f=s.formulation,p=pathBy(f.path),mode=parts[0]||'path';
  if(mode==='skills'){skillTree(s);return;}
  if(mode==='skill'){skillDetail(s,parts[1]);return;}
  if(mode==='lesson'){lesson(s,parts[1]);return;}
  if(mode==='mission'){
   const chosen=pathBy(parts[1]);if(!chosen||f.safety||chosen.id!==f.path){frame(head('Mission unavailable','Choose a path first.','#journey')+link('#journey','Return to Journey'));return;}
   const state=s.missions[chosen.id]||'offered';
   const options={offered:[['prepare','Prepare'],['skip','Not for me'],['pause','Not now']],prepared:[['attempt','I tried it'],['skip','I chose not to try it'],['pause','Not now']],attempted:[['review','Finish review']],skipped:[['review','Finish review']],paused:[['prepare','Resume preparation']],reviewed:[]};
   frame(head(chosen.title,'A small, optional real-life discovery.','#journey')+card('<small>'+e(state)+'</small><h2>'+e(chosen.skill)+'</h2><p>'+e(chosen.prompt)+'</p><p>Choose a safe, accessible situation. You can stop or skip at any point. Allow a few minutes, or choose a smaller alternative.</p>'+((state==='attempted'||state==='skipped'||state==='reviewed')?'<h3>Reflect</h3><p>'+e(chosen.review)+'</p><label class="ex-label">Optional note (only saved if you send it to the Field Guide)<textarea data-ex-review maxlength="1500" rows="3"></textarea></label>'+button('guide-note','Prepare Field Guide entry'):'')+'<div class="ex-actions">'+(options[state]||[]).map(([id,label])=>button(id,label)).join('')+'</div><p data-ex-status role="status"></p>')+card(link('#support','Get help')+' · '+link('#journey','Return to Journey')));
   root.querySelectorAll('[data-ex-action]').forEach(b=>b.addEventListener('click',()=>safe(()=>{const current=privateRead();if(current.formulation.safety||current.formulation.path!==chosen.id)return;const event=b.dataset.exAction;if(event==='guide-note'){checkPrivate();const note=root.querySelector('[data-ex-review]').value.trim();if(!note){status('Write a note first.');return;}offerFieldGuideDraft({type:'note',title:chosen.title,body:note,sources:[{app:'explorer',id:chosen.id,title:chosen.title,href:'#journey/mission/'+chosen.id}]});location.hash='#guide/workspace/compose/note';return;}const before=current.missions[chosen.id]||'offered',next=missionTransition(before,event);if(next===before)return;privateWrite({...current,missions:{...current.missions,[chosen.id]:next},history:[...current.history,{path:chosen.id,event,date:new Date().toISOString()}]});journey();}),{signal}));return;
  }
  frame(head('My Journey','Develop useful capabilities, at your own pace.')+journeyTabs('path')+(f.safety?card('<h2>Support comes first</h2><p>You indicated that you may need help with an unsafe situation. No ordinary mission is suggested.</p>'+link('#support','Get help','ex-primary')+link('#explorer/class','Edit My Class')):p?card('<small>CURRENT GOAL</small><h2>'+e(campaignTitle(f.goal))+'</h2><div class="ex-row">'+img('hiking')+'<div><h3>'+e(p.title)+'</h3><p>'+e(p.skill)+'</p><small>Status: '+e(s.missions[p.id]||'offered')+'</small></div></div>'+link('#journey/mission/'+p.id,(s.missions[p.id]||'offered')==='reviewed'?'Review my discovery':'Continue my step','ex-primary')+'<div class="ex-actions">'+link('#explorer/class','Change direction')+link('#journey/lesson/'+p.id,'Short lesson')+' '+link(p.route,'Explore a related tool')+'</div>'):card('<h2>Choose your direction</h2><p>Begin with a goal, or explore freely without a profile.</p>'+link('#explorer/class','Create my journey','ex-primary')))+
   '<section class="ex-path"><h2>Your development path</h2><ol>'+['Orient','Understand','Equip','Explore','Integrate'].map((v,i)=>{const done=p&&!f.safety&&chapterStates(s,p.id)[i];return '<li class="'+(done?'ex-chapter-done':'')+'"><span aria-hidden="true">'+(done?'✓':String(i+1))+'</span>'+v+'<small>'+(done?'Recorded':'To explore')+'</small></li>';}).join('')+'</ol></section>'+
   card('<div class="ex-row">'+img('plant')+'<div><h2>Adaptive skill tree</h2><p>Explore skills connected to your chosen goal. Nothing is locked.</p></div></div>'+link('#journey/skills','Explore skill tree','ex-primary'))+
   card('<h2>Everyday life</h2>'+rows([{title:'Today · tasks, calendar and field missions',href:'#lifestyle'},{title:'Learn · courses and review',href:'#learn'},{title:'Focus and soundscapes',href:'#lifestyle/focus'}])));
 }
 function skillTree(s){
  const all=parts[1]==='all',nodes=all?SKILLS:personalTree(s.formulation.goal,s.formulation.path);
  const depth=n=>n.prerequisites.length?1+Math.max(...n.prerequisites.map(id=>depth(BY_ID.get(id)))):0;
  const levels=[...new Set(nodes.map(depth))].sort((a,b)=>a-b);
  frame(head('Adaptive skill tree','A map of capabilities, not a mental health score.','#journey')+tabs([['mine','My focus','#journey/skills'],['all','All skills','#journey/skills/all']],all?'all':'mine')+
   (nodes.length?'<div class="ex-skill-tree">'+levels.map(l=>'<section class="ex-skill-level" aria-label="Skill branch level '+(l+1)+'">'+nodes.filter(n=>depth(n)===l).map(n=>'<a class="ex-skill-node '+(s.formulation.path===n.id?'ex-skill-current':'')+'" href="#journey/skill/'+n.id+'"><span aria-hidden="true">✿</span><strong>'+e(n.title)+'</strong><small>'+e(skillStatus(s,n.id))+'</small>'+(n.prerequisites.length?'<small>Builds on '+e(n.prerequisites.map(id=>BY_ID.get(id).title).join(', '))+'</small>':'')+'</a>').join('')+'</section>').join('')+'</div>':card('<h2>No chosen direction yet</h2><p>Explore any skill or choose a goal.</p>'+link('#journey/skills/all','Browse all skills','ex-primary')+link('#explorer/class','Choose a goal')))+card('<p>These are draft educational branches. Prerequisites are suggested connections, not gates.</p>'));
 }
 function skillDetail(s,id){
  const n=BY_ID.get(id);if(!n){frame(head('Skill not found','','#journey/skills'));return;}
  frame(head(n.title,'Explore a skill at your own pace.','#journey/skills')+card('<small>'+e(skillStatus(s,id))+'</small>'+(n.prerequisites.length?'<p>Suggested foundation: '+e(n.prerequisites.map(x=>BY_ID.get(x).title).join(', '))+'</p>':'')+(LESSONS[id]?link('#journey/lesson/'+id,'Read the short lesson','ex-primary'):link(n.route,'Explore an activity','ex-primary'))+'<div class="ex-actions">'+link(n.route,'Open related activity')+(s.formulation.path===id&&!s.formulation.safety?link('#journey/mission/'+id,'Open my mission'):'')+'</div>'+((!s.formulation.safety&&skillStatus(s,id)==='Practised')?button('applied','I have used this in everyday life'):'')+'<p data-ex-status role="status"></p>')+card('<p>Reading is not proof of practice. Report real-world use only if it happened.</p>'));
  on('[data-ex-action="applied"]','click',()=>safe(()=>{const current=privateRead();if(current.formulation.safety)return;privateWrite(recordSkill(current,id,'applied'));skillDetail(privateRead(),id);}));
 }
 function lesson(s,id){
  const n=BY_ID.get(id),l=LESSONS[id];if(!n||!l){frame(head('Lesson unavailable','','#journey/skills')+link('#learn','Browse existing courses'));return;}
  const [title,scenario,question,choices,answer,feedback,alternatives]=l;
  frame(head(title,'A short, authored pilot lesson.','#journey/skill/'+id)+card('<small>UNDERSTAND · 2–4 MINUTES</small><h2>A situation to think about</h2><p>'+e(scenario)+'</p><form data-ex-lesson><fieldset><legend>'+e(question)+'</legend>'+choices.map((c,i)=>'<label class="ex-choice"><input type="radio" name="answer" value="'+i+'">'+e(c)+'</label>').join('')+'</fieldset><button class="ex-primary" type="submit">Check my understanding</button></form><div data-ex-feedback aria-live="polite"></div><p data-ex-status role="status"></p>')+card('<h2>Try it in your own way</h2><ul>'+alternatives.map(a=>'<li>'+e(a)+'</li>').join('')+'</ul>'+link(n.route,'Open related activity')+(s.formulation.path===id&&!s.formulation.safety?' · '+link('#journey/mission/'+id,'Open my mission'):'')+'<p class="ex-foot">Educational example; clinical review is pending.</p>'));
  on('[data-ex-lesson]','submit',ev=>{ev.preventDefault();const value=new FormData(ev.currentTarget).get('answer');if(value===null){status('Choose an answer, or return whenever you want.');return;}const correct=Number(value)===answer;root.querySelector('[data-ex-feedback]').innerHTML='<h3>'+(correct?'That fits the example':'Consider another interpretation')+'</h3><p>'+e(feedback)+'</p>'+(correct?button('understood','Record understanding'):'<p>You can try a different answer.</p>');if(correct)on('[data-ex-action="understood"]','click',()=>safe(()=>{privateWrite(recordSkill(privateRead(),id,'understood'));status('Understanding recorded. Real-world practice is separate.');root.querySelector('[data-ex-action="understood"]').disabled=true;}));});
 }
 function world(){
  const mode=parts[0]||'atlas';
  if(mode==='expeditions'){frame(head('Expeditions','Choose a small, outward-looking experience.','#world')+card('<h2>Discover something around you</h2><p>Choose an accessible unfamiliar place, learn about a culture through a source, or try a creative activity at home. No location tracking or proof of completion is needed.</p>'+link('#world/atlas','Explore a culture','ex-primary')+link('#lifestyle','Plan a real-life activity')+' · '+link('#guide','Record a discovery')));return;}
  frame(head('The Noticeboard','Discover the world and different ways of living.')+worldTabs(mode)+(mode==='articles'?card('<label class="ex-label">Search articles and media<input type="search" data-ex-filter placeholder="Search by title or topic"></label><div data-ex-results></div>'):'<section class="ex-board-header">'+img('mapping')+'<div><h2>Explore the real world</h2><p>Select a territory to discover its articles.</p></div></section><div data-ex-atlas></div>'+card('<h2>More to discover</h2>'+link('#world/articles','All published articles and media','ex-secondary')+' '+link('#discussion','Community Campfire','ex-secondary')+' '+link('#world/expeditions','Expeditions','ex-secondary'))));
  if(mode==='articles'){const items=searchableItems(ctx.posts).filter(x=>x.type==='Article / media');const paint=()=>{const found=findItems(items,root.querySelector('[data-ex-filter]').value);root.querySelector('[data-ex-results]').innerHTML=found.length?rows(found):fallback();};on('[data-ex-filter]','input',paint);paint();}
  else atlasCleanup=renderCultureAtlas(root.querySelector('[data-ex-atlas]'))||(()=>{});
 }
 function inventory(){
  const mode=parts[0]||'equipped';
  frame(head('My Inventory','Keep the resources that help you close at hand.')+invTabs(mode)+(mode==='tools'?card('<label class="ex-label">Find a tool by name or purpose<input type="search" data-ex-filter placeholder="e.g. boundaries, focus"></label><label class="ex-label">Category<select data-ex-group><option value="">All categories</option>'+[...new Set(inventoryItems.map(x=>x.group))].map(g=>'<option>'+e(g)+'</option>').join('')+'</select></label><div data-ex-results></div>'):account().locked?locked():card('<h2>Equipped and pinned tools</h2><div data-ns-quick-tools-home></div><p>Pin an activity on its page to keep it here and on Home.</p>')+card('<h2>Previously saved favourites</h2><div data-ex-favourites></div>'))+
   card('<div class="ex-row">'+img('writing')+'<div><h2>Field Guide</h2><p>Your private notebooks, discoveries and useful strategies.</p></div></div>'+link('#guide','Open my Field Guide','ex-primary')+'<div class="ex-actions">'+link('#account/saved','Saved work & drafts')+link('#account/maps','My Maps')+'</div>'));
  if(mode==='tools'){const paint=()=>{const group=root.querySelector('[data-ex-group]').value,found=findItems(inventoryItems.filter(x=>!group||x.group===group),root.querySelector('[data-ex-filter]').value);root.querySelector('[data-ex-results]').innerHTML=found.length?rows(found):fallback();};on('[data-ex-filter]','input',paint);on('[data-ex-group]','change',paint);paint();}
  else if(!account().locked){ctx.mountQuickToolsHome(root,ctx.accountState);let fav=[];try{fav=JSON.parse(localStorage.getItem('ns-tool-favourites-v1')||'[]');}catch{}const found=inventoryItems.filter(x=>Array.isArray(fav)&&fav.includes(x.id));root.querySelector('[data-ex-favourites]').innerHTML=found.length?rows(found):'<p>No older favourites to display.</p>';}
 }
 function search(){
  frame(head('Search','Find tools, places, courses and published articles.')+card('<label class="ex-label">Search the app<input type="search" data-ex-filter placeholder="What are you looking for?"></label><div data-ex-results></div>'));
  const items=searchableItems(ctx.posts);const paint=()=>{const q=root.querySelector('[data-ex-filter]').value;const found=q.trim()?findItems(items,q):[];root.querySelector('[data-ex-results]').innerHTML=q.trim()?(found.length?rows(found.slice(0,80)):fallback()):'<p>Type a word to begin.</p>';};on('[data-ex-filter]','input',paint);paint();
 }
 ({home,explorer,journey,world,inventory,search}[name]||home)();
 return ()=>{controller.abort();atlasCleanup();};
}

/** Keep cross-navigation visible while existing full-feature renderers retain ownership. */
export function mountExplorerLegacyTabs(root,name,id){
 let markup='';
 if(name==='learn'&&(!id||id==='courses'||id==='category'))markup=journeyTabs('learn');
 else if(name==='lifestyle')markup=journeyTabs('today');
 else if(name==='discussion'&&!id)markup=worldTabs('community');
 else if(name==='guide'&&(!id||id==='workspace'))markup=invTabs('guide');
 if(!markup)return;
 const nav=document.createElement('div');nav.className='ex-page ex-legacy-tabs';nav.innerHTML=markup;root.prepend(nav);
}
