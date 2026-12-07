// Authored, optional real-life experiments. No automated reading of private formulation.
import {readWorkspace,live,saveRecord,amendRecord} from './ns-field-guide-workspace-data.mjs';
import {FIVE_PS,profileRecords,domainIcon} from './ns-self-map.mjs';
import {mountLifestylePractice} from './lifestyle-practice-ui.mjs';
import {PRACTICE_KEY,practiceSummary,normalisePractice} from './lifestyle-practice.mjs';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Each branch has a distinct observation, low-stakes action, and review.
const catalog=[
 ['anxiety','Anxiety & uncertainty','cloud',[
 ['judgement','Fear of judgement','Notice one safe situation where you monitor how you appear.','In a low-stakes conversation, allow one ordinary pause without trying to fill it.','Compare what you expected with what actually happened. What else might explain it?'],
 ['worry','Overthinking & worry','Write down a worry and distinguish a solvable issue from an unknown.','If there is a solvable part, take one small action; otherwise choose a short activity without trying to resolve the unknown.','Did your response help you engage with your day? What would you adjust?'],
 ['avoidance','Avoiding things I care about','Name one safe, valued activity that anxiety has made harder.','Choose a very small, reversible version of that activity. You can stop or adapt it.','Notice what was manageable, what was not, and what support could help.']]],
 ['emotions','Emotional regulation','heart',[
 ['overwhelm','Feeling overwhelmed','Notice one early sign that demands are exceeding your capacity.','Reduce one optional demand or change your environment to make it more manageable.','What changed in your capacity? Which demands remain?'],
 ['anger','Anger & frustration','Notice what happened before frustration and what need or limit was involved.','When safe, step away briefly and choose one clear request rather than reacting immediately.','Was a need expressed or a limit protected? What else needs addressing?'],
 ['numbness','Feeling disconnected','Notice when you feel more or less connected to your surroundings.','Try a comfortable sensory or meaningful activity for two minutes, without forcing an emotion.','Record whether it felt helpful, neutral or uncomfortable; choose accordingly.']]],
 ['self','Self-worth & confidence','star',[
 ['criticism','Self-criticism','Catch one harsh self-judgement and write what it was responding to.','Describe the same event in fair, specific language, including what you can learn.','Did the fairer description support accountability or action?'],
 ['approval','Depending on approval','Notice one harmless choice where you seek permission or reassurance.','Make a small reversible preference-based choice without asking someone to decide for you.','Compare your prediction with the outcome; revise your confidence in this particular choice.'],
 ['comparison','Comparing myself with others','Identify one comparison and the information you do not have about the other person.','Choose one action based on your own priorities rather than their apparent progress.','What mattered to you independently of comparison?']]],
 ['connection','Relationships & belonging','people',[
 ['connection','Feeling lonely','Identify a kind of connection you miss and one accessible opportunity.','Send a low-pressure message to someone safe, or explore a group that fits your interests.','Notice whether the contact met your need; consider a different kind of connection if not.'],
 ['communication','Being misunderstood','Notice one recurring misunderstanding and what you wanted to communicate.','In a safe interaction, ask for clarification or express one need using a concrete example.','What was understood? What would you communicate differently?'],
 ['trust','Trust & closeness','Identify signs that someone is reliable, respectful or unsafe.','Choose one small, appropriate disclosure or request with someone who has earned trust.','Notice their response and whether greater closeness is warranted.']]],
 ['boundaries','Boundaries & agency','shield',[
 ['pleasing','People-pleasing','Notice one request you tend to accept before checking your capacity.','For a non-urgent, safe request, say you need time to consider it.','Did having time change your answer? What made the choice easier or harder?'],
 ['limits','Protecting my limits','Identify a repeated demand and a realistic limit you need.','Where safe, communicate one specific limit or arrange practical support for it.','Was the limit respected? If not, consider support rather than escalating alone.'],
 ['needs','Asking for what I need','Choose one unmet need and distinguish what you can change from what requires support.','Make a specific, manageable request to a safe person or service.','Record the response and consider a different source of support if needed.']]],
 ['motivation','Motivation & routines','flag',[
 ['starting','Struggling to get started','Choose one task and identify the first actual barrier: unclear steps, energy, resources or something else.','Try a two-minute start or remove one barrier; stopping is allowed.','What made starting easier? Was rest or accommodation more appropriate?'],
 ['pressure','Pressure & perfectionism','Identify one task where your standard may be higher than the situation requires.','Try a small, low-consequence version that is good enough for its purpose.','Compare the actual outcome with your prediction; keep the standard that fits.'],
 ['routine','Inconsistent routines','Notice which conditions help a useful routine happen.','Attach one tiny chosen action to an existing cue and make it accessible.','What got in the way? Change the cue or environment rather than blaming yourself.']]],
 ['change','Change, loss & setbacks','sprout',[
 ['transition','Life transitions','List what has changed, what has stayed the same and one current need.','Choose one practical support or familiar routine that fits the new circumstances.','What remains uncertain and what support would be useful next?'],
 ['loss','Living with loss','Notice what you miss and what kinds of support feel welcome today.','Make space for one manageable comforting or meaningful activity, without requiring yourself to feel better.','Record what felt supportive and what you would prefer to avoid.'],
 ['setback','Recovering from setbacks','Describe one setback without turning it into a global judgement.','Choose one realistic recovery action: rest, help, repair or a revised plan.','What did this teach you about the conditions you need?']]],
 ['identity','Identity & direction','fingerprint',[
 ['values','Finding what matters','Notice an activity or moment that felt personally meaningful.','Spend a small amount of time on an action that expresses that value.','Did it feel meaningful in practice? Revise your understanding if needed.'],
 ['authenticity','Feeling unable to be myself','Identify a safe context where you feel more or less able to express yourself.','Try one harmless personal preference or expression in a safe setting.','Notice what felt congruent and what environmental constraints matter.'],
 ['decisions','Feeling directionless','Name two possible directions and one small thing you could learn about each.','Take a reversible exploratory step rather than committing to a whole future.','What new information did you gain? What is your next choice?']]],
 ['environment','Energy, demands & surroundings','home',[
 ['sensory','Sensory overload','Notice one sensory demand and one condition that helps you feel comfortable.','Try an accessible adjustment such as quieter surroundings, lighting or a break.','Did the adjustment help? Identify an accommodation worth keeping.'],
 ['load','Too many responsibilities','List current demands and identify one negotiable or optional demand.','Reduce, share or reschedule one manageable demand, where possible.','What changed in your capacity? Which structural barriers need outside support?'],
 ['rest','Difficulty allowing rest','Notice one belief or circumstance that makes rest difficult.','Choose a brief accessible period of rest without making it conditional on finishing everything.','Notice how it felt and what would make recovery easier next time.']]],
 ['security','Security, work & practical life','coin',[
 ['money','Money worries','Separate one practical financial concern from uncertainty about the future.','Choose one small factual step, such as checking a bill or listing a question for a trusted advice service.','Record what became clearer and what needs qualified advice or material support.'],
 ['work','Work or study stress','Identify one specific demand, barrier or unclear expectation.','Choose a manageable clarification, adjustment or support request, if safe.','Did the practical situation change? What else is outside your control?'],
 ['home','Home & family pressures','Identify one environmental pressure and one source of safety or support.','Take one feasible practical step to improve comfort or seek support; avoid unsafe confrontation.','What helped, what remains difficult and who could assist?']]]
];
export const CAMPAIGNS=catalog.map(([id,title,icon,branches])=>({id,title,icon,branches:branches.map(([id,title,...steps])=>({id,title,steps}))}));
const keys=new Set(FIVE_PS.map(p=>p[0]));
const read=s=>{const x=readWorkspace(s,{importLegacy:false});if(!x.ok)throw Error(x.error);return x.data;};
export const campaignRecords=data=>live(data).filter(r=>r.type==='practice'&&r.sources.some(s=>s.app==='profile-campaign'));
const branchKey=(c,b)=>c+'/'+b;
const entry=(data,c,b)=>campaignRecords(data).filter(r=>r.sources.some(s=>s.app==='profile-campaign'&&s.id===branchKey(c,b))).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt))[0];
const find=(c,b)=>{const campaign=CAMPAIGNS.find(x=>x.id===c),branch=campaign?.branches.find(x=>x.id===b);if(!branch)throw Error('Choose an available campaign.');return {campaign,branch};};
export const stepCount=r=>Math.min(3,Math.max(0,Number.parseInt(r?.fields?.step||'0',10)||0));
export function startCampaign(storage,c,b,factor='',context=''){
 const {campaign,branch}=find(c,b);if(factor&&!keys.has(factor))throw Error('Choose a formulation area.');
 const old=entry(read(storage),c,b),fields={...old?.fields,step:String(stepCount(old)),factor,context:String(context).trim().slice(0,1000)};
 if(old)return amendRecord(storage,old.id,{fields});
 return saveRecord(storage,'practice',{title:branch.title,body:'Campaign: '+campaign.title,practiceType:'experiment',fields,sources:[{app:'profile-campaign',id:branchKey(c,b),title:branch.title,href:'#home'}]});
}
export function completeCampaignStep(storage,c,b,expectedRevision,reflection=''){
 find(c,b);const r=entry(read(storage),c,b),n=stepCount(r);
 if(!r||r.revision!==expectedRevision||n>=3)throw Error('This mission has changed. Reopen your profile before recording another step.');
 return amendRecord(storage,r.id,{fields:{...r.fields,step:String(n+1),['reflection'+(n+1)]:String(reflection).trim().slice(0,1800)},status:n===2?'completed':'active'});
}
export function completedCampaignSteps(data){return campaignRecords(data).reduce((sum,r)=>sum+stepCount(r),0);}
const factorName=k=>FIVE_PS.find(p=>p[0]===k)?.[1]||'No formulation link';
const guidance={
 presenting:'Start with the difficulty you want to change. Choose a path that matches how it actually affects your day.',
 predisposing:'Earlier experiences may help explain why something is difficult. Choose a present-day response or support to work with; you do not have to revisit painful memories.',
 precipitating:'Choose a path that helps you respond to a recent change, demand or trigger, including practical changes to your surroundings.',
 perpetuating:'Choose one pattern that may keep the difficulty going. Try a small change and compare what happens; your explanation may need revising.',
 protective:'Choose a path that helps you use or strengthen an existing support, skill or helpful condition.'
};
const suggestions={presenting:[],predisposing:['self','identity','connection'],precipitating:['change','environment','security'],perpetuating:['anxiety','boundaries','motivation'],protective:['connection','environment','self']};
export const suggestedCampaigns=factor=>suggestions[factor]||[];
export function missionMarkup(data,c='',b='',factor='',legacy=0){
 const selected=CAMPAIGNS.find(x=>x.id===c),branch=selected?.branches.find(x=>x.id===b),r=branch?entry(data,c,b):null,n=stepCount(r);
 const profile=profileRecords(data,'class')[0],saved=profile?.fields||{};
 const recent=campaignRecords(data).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
 return '<section class="profile-missions"><header class="pm-heading"><p class="pm-kicker">TAKE IT INTO REAL LIFE</p><h2>Field Missions</h2><p>Choose a direction, then a branch that fits your situation. You decide what is relevant.</p></header>'+
 '<div class="pm-factor"><label for="pm-factor">Which part of my 5Ps am I working with?</label><select id="pm-factor" data-pm-factor><option value="">Choose later / no link</option>'+FIVE_PS.map(([id,t])=>'<option value="'+id+'" '+(id===(r?.fields.factor??factor)?'selected':'')+'>'+e(t)+(saved[id]?' · saved':'')+'</option>').join('')+'</select><p data-pm-excerpt>'+e(saved[r?.fields.factor??factor]||'Link a mission to your own formulation, not an inferred diagnosis.')+'</p></div>'+
 '<p class="pm-guidance" data-pm-guidance>'+e(guidance[r?.fields.factor??factor]||'Choose any campaign that feels useful. Selecting a formulation area can suggest starting points.')+'</p><div class="pm-campaigns" aria-label="Choose one of ten campaigns">'+CAMPAIGNS.map(x=>'<button type="button" data-pm-campaign="'+x.id+'" aria-pressed="'+(c===x.id)+'">'+domainIcon(x.icon)+'<span>'+e(x.title)+'<small class="pm-suggested" '+(suggestedCampaigns(r?.fields.factor??factor).includes(x.id)?'':'hidden')+'>Possible starting point</small></span></button>').join('')+'</div>'+
 (selected?'<div class="pm-tree"><div class="pm-root">'+e(selected.title)+'</div><div class="pm-branches">'+selected.branches.map(x=>{const rr=entry(data,c,x.id);return '<button type="button" data-pm-branch="'+x.id+'" aria-pressed="'+(b===x.id)+'"><strong>'+e(x.title)+'</strong><small>'+(rr?stepCount(rr)+' / 3 recorded':'Explore this path')+'</small></button>';}).join('')+'</div></div>':'<p class="pm-hint">Select a campaign to reveal its three more specific paths.</p>')+
 (branch?'<section class="pm-active"><h3>'+e(branch.title)+'</h3><ol class="pm-steps">'+['Notice','Try','Review'].map((t,i)=>'<li class="'+(i<n?'pm-done':i===n?'pm-current':'')+'">'+e(t)+'</li>').join('')+'</ol>'+
 (!r?'<form data-pm-start><label>My situation (optional)<textarea name="context" rows="2" maxlength="1000" placeholder="What would make this relevant to me?"></textarea></label><button type="submit" class="pm-primary">Begin this campaign</button></form>':n<3?'<p class="pm-linked">'+e(factorName(r.fields.factor))+'</p><p>'+e(r.fields.context||'')+'</p><p class="pm-task">'+e(branch.steps[n])+'</p><form data-pm-complete data-revision="'+r.revision+'"><label>What did I notice? (optional)<textarea name="reflection" maxlength="1800" rows="2"></textarea></label><button type="submit" class="pm-primary">Record this step</button></form><p class="pm-hint">Adapt, pause or choose another path at any time. Only record a step you actually tried.</p>':'<p>All three steps recorded. Revisit your reflections or choose another path.</p>')+
 (r?'<details class="pm-history"><summary>My campaign notes and progress</summary><p>'+e(r.fields.context||'')+'</p>'+branch.steps.slice(0,n).map((step,i)=>'<div><strong>'+e(['Notice','Try','Review'][i])+'</strong><p>'+e(step)+'</p><p>'+e(r.fields['reflection'+(i+1)]||'No reflection added.')+'</p></div>').join('')+'<a href="#guide/workspace/record/'+encodeURIComponent(r.id)+'">Open saved record and history →</a></details>':'')+'</section>':'')+
 '<p role="status" data-pm-status></p>'+
 (recent.length?'<details class="pm-history"><summary>My saved campaigns ('+recent.length+')</summary>'+recent.map(rr=>{const id=rr.sources.find(s=>s.app==='profile-campaign').id,[cc,bb]=id.split('/');return '<button type="button" data-pm-resume="'+e(id)+'">'+e(rr.title)+' · '+stepCount(rr)+'/3</button>';}).join('')+'</details>':'')+
 '<details class="pm-legacy"><summary>Previous daily Field Missions · '+legacy+' recorded</summary><p>Your original practice journey is still here, including existing progress.</p><div data-pm-legacy></div></details><p class="pm-hint">These are optional self-help experiments, not treatment plans. If a situation is unsafe, prioritise safety and <a href="#support">real-world support</a>.</p></section>';
}
export function mountProfileMissions(root,{storage=localStorage,check=()=>{},onProgress=()=>{}}={}){
 const ctl=new AbortController(),signal=ctl.signal;let c='',b='',factor='',dirty=false,legacyCtl=null;
 const legacyCount=()=>{try{return practiceSummary(normalisePractice(JSON.parse(storage.getItem(PRACTICE_KEY)||'null'))).total;}catch{return 0;}};
 const paint=()=>{check();legacyCtl?.abort();root.innerHTML=missionMarkup(read(storage),c,b,factor,legacyCount());dirty=false;};
 const leave=()=>!dirty||window.confirm('Discard this unsaved mission reflection?');
 const status=msg=>{const el=root.querySelector('[data-pm-status]');if(el)el.textContent=msg;};
 const initial=campaignRecords(read(storage)).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt))[0];if(initial){[c,b]=initial.sources.find(s=>s.app==='profile-campaign').id.split('/');factor=initial.fields.factor||'';}
 paint();
 root.addEventListener('input',ev=>{if(ev.target.matches('textarea')&&!ev.target.closest('[data-pm-legacy]'))dirty=true;},{signal});
 root.addEventListener('change',ev=>{if(!ev.target.matches('[data-pm-factor]'))return;try{check();factor=ev.target.value;const r=b?entry(read(storage),c,b):null;if(r){const next=startCampaign(storage,c,b,factor,r.fields.context||'');const form=root.querySelector('[data-pm-complete]');if(form)form.dataset.revision=next.revision;const label=root.querySelector('.pm-linked');if(label)label.textContent=factorName(factor);}const saved=profileRecords(read(storage),'class')[0]?.fields||{};root.querySelector('[data-pm-excerpt]').textContent=saved[factor]||'No saved writing for this area yet.';root.querySelector('[data-pm-guidance]').textContent=guidance[factor]||'Choose any campaign that feels useful.';root.querySelectorAll('[data-pm-campaign]').forEach(btn=>btn.querySelector('.pm-suggested').hidden=!suggestedCampaigns(factor).includes(btn.dataset.pmCampaign));status(r?'Formulation link saved.':'This link will be saved when you begin a campaign.');}catch(err){status(err.message);}},{signal});
 root.addEventListener('click',ev=>{const button=ev.target.closest('button');if(!button)return;const d=button.dataset;if(!('pmCampaign'in d||'pmBranch'in d||'pmResume'in d))return;if(!leave())return;try{check();if(d.pmCampaign){c=d.pmCampaign;b='';}else if(d.pmBranch){b=d.pmBranch;}else{[c,b]=d.pmResume.split('/');}const savedBranch=b?entry(read(storage),c,b):null;if(savedBranch)factor=savedBranch.fields.factor||'';paint();}catch(err){status(err.message);}},{signal});
 root.addEventListener('submit',ev=>{const f=ev.target;if(!f.matches('[data-pm-start],[data-pm-complete]'))return;ev.preventDefault();try{check();const v=Object.fromEntries(new FormData(f));if(f.matches('[data-pm-start]'))startCampaign(storage,c,b,root.querySelector('[data-pm-factor]').value,v.context);else completeCampaignStep(storage,c,b,Number(f.dataset.revision),v.reflection);paint();onProgress();status('Saved to your private Field Guide.');}catch(err){status(err.message);}},{signal});
 root.addEventListener('toggle',ev=>{if(!ev.target.matches('.pm-legacy'))return;if(ev.target.open){try{check();legacyCtl?.abort();legacyCtl=new AbortController();mountLifestylePractice(root.querySelector('[data-pm-legacy]'),{signal:legacyCtl.signal,check,onChange:onProgress});}catch(err){status(err.message);}}else legacyCtl?.abort();},{capture:true,signal});
 return {destroy:()=>{legacyCtl?.abort();ctl.abort();},dirty:()=>dirty,refreshProfile:()=>{const el=root.querySelector('[data-pm-excerpt]');if(el){const saved=profileRecords(read(storage),'class')[0]?.fields||{};el.textContent=saved[root.querySelector('[data-pm-factor]').value]||'No saved writing for this area yet.';}}};
}
