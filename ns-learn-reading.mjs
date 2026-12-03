import {interpersonalReadings} from './learn-content/reading-interpersonal.mjs';
import {interpersonalDraft,practicalOptions} from './learn-content/interpersonal-adaptations.mjs';
import {additionalReadings} from './learn-content/reading-additional.mjs';
import {openingReadings} from './learn-content/reading-openings.mjs';
// Read-only lessons: the editorial source remains intact; no quiz state or scoring.
const clean=x=>String(x??'').trim();
const esc=x=>clean(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sentence=x=>{const s=clean(x);return s&&!/[.!?]$/.test(s)?s+'.':s;};
const lower=x=>{const s=clean(x);return s.charAt(0).toLowerCase()+s.slice(1);};
const turn=(speaker,text)=>({speaker,text:clean(text)});
const block=(title,...paragraphs)=>({title,paragraphs:paragraphs.map(clean).filter(Boolean)});
const near=r=>clean(r.nearMiss).replace(/^A comparable surface behaviour may instead be\s*/i,'').replace(/\s*The learner should check[\s\S]*$/i,'');
const authored={
 '06-028':null,
 '05-001':{context:'Maya and Sam are discussing a recurring change of plans.',turns:[['Maya','You never think about anyone else.'],['Sam','What? I told you I might be late.'],['Maya','Sorry. What I mean is, when the plan changes without a message, I end up waiting and I feel frustrated.'],['Sam','I didn’t realise you were waiting for me.'],['Maya','Could you send me a quick text if you’re going to be late?'],['Sam','Yeah. That seems fair.']],essay:[['Why the second message changes things','Maya begins with a judgement about Sam’s character. The conversation immediately becomes about whether Sam is selfish. When she describes the changed plan, the waiting and her frustration, she gives Sam something much more specific to respond to. An I-statement is useful here because it separates a person’s experience from an inference about somebody else’s intentions.'],['A request rather than an accusation','The final request matters just as much as the change in wording. It gives the other person a way of responding rather than leaving them to guess how to make things right. Sam can agree, explain a difficulty or propose another arrangement.'],['Where this has limits','An I-statement is not a guarantee of cooperation. A person may understand the impact and still refuse to change. In a coercive or unsafe relationship, finding the perfect wording is not the responsibility of the person being harmed.']]},
 '04-001':{context:'An internal conversation after sending an application.',turns:[['Worried mind','What if I never hear back?'],['Reflective mind','Then we could ask for an update next week.'],['Worried mind','But what if that annoys them? What if they tell everyone I’m desperate?'],['Reflective mind','We’ve gone from waiting for an email to imagining a whole chain of events.'],['Worried mind','I just want to be prepared.'],['Reflective mind','We have a plan for the email. I don’t think we can prepare for every possible reaction tonight.']],essay:[['The chain of possibilities','The first concern is quite ordinary. Waiting for a response leaves some uncertainty, and arranging a sensible follow-up can be useful. The difficulty begins when each answer generates another hypothetical problem. Thinking no longer ends when a workable response is available.'],['Why worry can feel productive','Imagining future problems may create a temporary sense of preparedness. That feeling can make it tempting to continue, even when another round of thinking produces no new information. The person is trying to solve a possibility rather than a present obstacle.'],['A distinction worth keeping','Some problems genuinely need additional planning. The useful distinction is whether the next round of thought could produce a decision, a new fact or a practical action. When it cannot, continuing to think may simply prolong the uncertainty it was meant to resolve.']]},
 '09-001':{context:'Two friends messaging about an unfinished assignment.',turns:[['Leah','I’ve spent an hour making a study timetable. Still haven’t started.'],['Jo','What’s the assignment?'],['Leah','A report. There’s loads to do.'],['Jo','Could you open the document and put the question at the top? Just that.'],['Leah','That feels almost too small to count.'],['Jo','It doesn’t have to count as finishing. It only has to count as starting.'],['Leah','Okay. Document’s open. I can see what I need to look up now.']],essay:[['The problem with a very large first step','Leah’s goal is clear, but the action required to begin it is not. A report contains many decisions and demands, and thinking about them together can make starting feel costly. The timetable is not necessarily useless; it simply has not helped her cross that first threshold.'],['Reducing the cost of beginning','Opening the document and writing the question makes the task concrete. A small initial action can reduce the amount of planning, uncertainty and effort required before any progress becomes possible. Once the document is open, the next action may become easier to identify.'],['When a small step is not enough','Task initiation can also be affected by exhaustion, missing instructions, inaccessible materials or executive-function difficulties. A tiny first step is an experiment in making an action accessible, not proof that a person could have done the whole task if they had tried harder.']]},
 '07-002':{context:'A message exchange after a difficult relationship ends.',turns:[['Alex','I’m actually relieved it’s over.'],['Rae','That makes sense. It’s been a hard few months.'],['Alex','Then I cried when I found their old mug. I don’t understand.'],['Rae','What did you miss in that moment?'],['Alex','The Sunday mornings. Not the arguments.'],['Rae','Maybe those feelings are about different parts of the relationship.']],essay:[['Different feelings can have different objects','Relief may reflect the end of something difficult, while sadness can reflect the loss of something valuable. There is no requirement for one feeling to cancel the other. Alex is responding to different aspects of the same relationship.'],['What emotional differentiation makes possible','If the crying is interpreted as proof that ending the relationship was wrong, a familiar memory becomes a verdict about the whole decision. Naming grief and relief separately makes room to consider what each feeling might be responding to.'],['The limits of interpretation','No particular combination of feelings establishes whether a relationship should resume. Emotional information matters alongside safety, values, practical circumstances and the other person’s behaviour.']]},
 '08-001':{context:'An internal conversation after receiving a lower grade than expected.',turns:[['Critical voice','Sixty-two. Everyone thought we’d do better.'],['Reflective voice','We wanted a higher mark. What did the feedback say?'],['Critical voice','It doesn’t matter. We’re obviously not good enough.'],['Reflective voice','Not good enough at this assignment, or not good enough as a person?'],['Critical voice','It feels like both.'],['Reflective voice','I think that’s the part we need to understand. We can work on the assignment without settling our value as a person.']],essay:[['When a result becomes a verdict','A disappointing grade can have meaningful consequences. It may affect opportunities, confidence or a person’s plans. Contingent self-worth describes an additional process: the result becomes evidence about whether the person is acceptable or worthwhile.'],['The function of the private rule','An expectation such as “I have to excel to be good enough” can motivate preparation, but it may also make feedback threatening. If a mistake endangers identity, hiding the mistake or seeking reassurance can feel more urgent than learning from it.'],['Keeping the goal without the verdict','The alternative is not indifference to achievement. It involves evaluating the particular work, recognising its consequences and choosing a useful response without treating that evaluation as a complete account of the person.']]},
 '21-001':{context:'A disagreement about an earlier arrangement.',turns:[['Ari','You said I could use the car on Saturday.'],['Lee','That never happened. You invent things.'],['Ari','I have the message from Tuesday. Here.'],['Lee','You always take things out of context. Honestly, I don’t know how you remember anything properly.'],['Ari','We can disagree about what the message means. I don’t think that means my memory is unreliable.']],essay:[['A disagreement can become a credibility problem','The original question is whether a particular arrangement was made. Lee’s replies move the conversation away from the arrangement and towards Ari’s supposed inability to remember things. Even the introduction of a checkable record does not lead to a discussion of its contents.'],['Why repetition and power matter','Gaslighting describes a pattern of undermining another person’s confidence in their perception or judgement. A single denial, mistaken recollection or heated remark is insufficient to establish such a pattern. Repeated discrediting, resistance to correction and the consequences for the other person’s autonomy are more informative.'],['Keeping hold of the original question','Ari’s final message separates the disputed interpretation from a global attack on credibility. That may be useful in ordinary disagreement. Where there is intimidation or coercive control, independent support and safety may matter more than trying to win an argument.']]}
};
function directDraft(r,guide){
 const a=guide||'Alex',b=a==='Sam'?'Jo':'Sam',cue=sentence(r.cue),response=sentence(r.response);
 // These first-pass messages use the source's actual observable cue, not an
 // invented allegation or a supposedly diagnostic example.
 if(r.example)return {context:'A fictional exchange about '+lower(r.title)+'.',turns:[turn(a,'Can we talk about what happened earlier?'),turn(b,r.example),turn(a,'I want to separate what we can actually establish from what we’re assuming.'),turn(b,'What do you mean?'),turn(a,'The particular behaviour matters. I don’t think we can settle everything about each other from one conversation.')]};
 const setting=r.setting?'The conversation concerns '+sentence(r.setting):'Two people are discussing an everyday difficulty.';
 return {context:setting,turns:[turn(a,'I’ve been trying to work out what’s happening here.'),turn(b,'What have you noticed?'),turn(a,cue),turn(b,'That’s worth looking at. What would be useful to do about it?'),turn(a,response),turn(b,'We can start there without assuming we know the whole explanation.')]};
}
function atlasReading(lesson,guide){
 const r=lesson.atlasRecord, previous=additionalReadings[r.id]||openingReadings[r.id]||authored[r.id], bespoke=interpersonalReadings[r.id]||previous,feature=lesson.featuredCase;
 const chat=bespoke?{context:bespoke.context,turns:bespoke.turns.map(t=>turn(...t))}:interpersonalDraft(r);
 let essay;
 if(bespoke)essay=bespoke.essay.map(([title,...p])=>block(title,...p));
 else {
  const rawDistinction=near(r),contrast=r.contrast;
  const distinction=/\b(?:workplace|work|worker|school|college|university|student|teacher|lecturer|manager|employer|employee|shift|project|client|classroom|academic|legal|deadline|caseload|staff|office|professional)\b/i.test(rawDistinction)?'':rawDistinction;
  const readingLens={
   PROCESS:'The observation identifies a possible process, not a full explanation. To understand how it develops, notice what precedes the response and what changes immediately afterwards. If an action brings short-term relief or reward, it may become more likely to recur. That account requires evidence of the sequence; repetition alone is insufficient.',
   OBSERVE:'An observed action is a better starting point than an assumption about motive. Ask what the other person can now do, what options remain open to them and whether the speaker responds to a reasonable correction. A repeated action with a consistent effect provides different evidence from one disputed exchange.',
   DISCERN:'The same behaviour may fit different explanations. The useful question is what observation would distinguish them. If the available information fits both, uncertainty is a reasonable conclusion rather than a failure of understanding.',
   REASON:'Separate the claim from the reasons offered for it. Consider whether those reasons would remain persuasive if the claim were made by somebody you disagreed with. The issue is the relationship between evidence and conclusion; an unsound argument is not in itself proof of dishonesty.',
   PRACTISE:'Consider which difficulty the suggested technique would address. A response may help by making a request clearer, changing a demand or creating new information. Its usefulness should be judged by what happens in the actual situation rather than by whether the wording resembles a technique.',
   CARE:'A clinical method addresses a proposed maintaining process. Its suitability depends on assessment and the person’s circumstances. Learning the rationale is different from selecting a treatment for a particular individual.',
   EXTENSION:'The setting matters here because similar outward behaviour can have different functions. The contrast below identifies an alternative account to consider before choosing a response.'
  };
  const limits=distinction?'A different explanation worth considering is '+lower(sentence(distinction)):contrast?'Compare this with '+contrast.title+': '+sentence(contrast.cue)+' These descriptions concern different observations. In practice, we would need to establish which, if either, applies.':'The example is illustrative. A single exchange cannot establish someone’s motives, history or diagnosis.';
  const example=chat.example?'The example phrase, “'+clean(chat.example)+'”, is a cue to examine in its context. What came before it and how the person responds to clarification would affect the interpretation.':'';
  essay=[block('What to look for',sentence(r.cue),example),
   block('Understanding the process',readingLens[r.kind]||readingLens.DISCERN),
   block('A distinction that matters',limits),
   block('Considering a response',sentence(r.response),r.kind==='CARE'?'This is educational material about a family of clinical methods, not an individual treatment plan.':r.kind==='REASON'?'A sound response addresses the claim and its evidence.':'Consider whether the proposed response fits the actual circumstances, including what is safe and feasible.')];
 }
 return {context:chat.context,threads:[{mode:bespoke?.mode||undefined,turns:chat.turns}],essay,editorial:bespoke?'authored':'draft',sources:bespoke?.sources||previous?.sources||[],options:bespoke?.options||practicalOptions(r)};
}
const cast=/^(Nina|Asha|Maya|Ishan|Friend|Leah|Sister|Malik|Jonah|Amir|Oliver|Person A|Person B|Therapist|Coach|Partner|Parent|Student|Colleague|One thinks|The other thinks):\s*(.+)$/i;
const production=/^(?:On screen|Conversation|Explanation|Reveal|Feedback|Follow-up|Email card|Answer choices|Interaction(?: note)?|Button|Correct answer|Best(?:-supported)? answer|Best(?:-supported)? response|No question yet|Question|Learner|Screen|Teaching purpose|Correct order|Optional activity|Self-check|Answer:)(?:\s*:.*|$)/i;
function proseLine(p){const s=clean(p);return s&&!production.test(s)&&!/^[A-E]\.\s/.test(s)&&!cast.test(s)&&!/^Subject:/.test(s);}
const cswFallback={
 'csw-lesson-6':[['Nina','The revised application still needs work. I thought I had sorted it.'],['Reflective voice','What exactly needs changing?'],['Nina','The costs aren’t clear enough.'],['Reflective voice','That is a problem with the proposal we can investigate. It doesn’t settle whether we’re capable of doing this.']],
 'csw-review-2':[['Alex','I did everything I could and they still chose someone else.'],['Jo','What does that tell you about the decision?'],['Alex','I’m worried it means I’m not good enough.'],['Jo','Perhaps there is a difference between what happened and what you’re afraid it says about you.']],
 'csw-review-3':[['Reflective voice','What happens when the result becomes a test of our worth?'],['Critical voice','Every mistake feels like something we have to hide or undo.'],['Reflective voice','Can we care about the result without making it a verdict on everything we are?']],
 'csw-introduction':[['Critical voice','One mistake and suddenly the whole day feels different.'],['Reflective voice','Is it the mistake itself, or what we think it says about us?'],['Critical voice','Maybe both.'],['Reflective voice','That distinction is what we’re going to explore.']]
};
function authoredReading(lesson){
 const threads=[],essay=[];
 for(const s of lesson.screens||[]){
  let turns=[],last='';const flush=()=>{if(turns.length>=2)threads.push({title:s.heading,turns});turns=[];last='';};
  for(const p of s.paragraphs||[]){const m=clean(p).match(cast);if(m){const speaker=m[1];if(turns.length&&speaker!==last&&new Set(turns.map(x=>x.speaker)).size>=2&&!turns.some(x=>x.speaker===speaker))flush();turns.push(turn(speaker,m[2]));last=speaker;}else if(turns.length&&clean(p)&&!/^Asha starts typing/.test(p))flush();}flush();
  const prose=(s.paragraphs||[]).filter(proseLine).filter(p=>!/\b(?:tap|learner selects|choose the best|answer choices|correct answer|continue to lesson)\b/i.test(p));
  if(prose.length)essay.push(block(s.heading,...prose));
 }
 if(!threads.length){const fallback=cswFallback[lesson.id]||cswFallback['csw-introduction'];threads.push({mode:['csw-lesson-6','csw-review-3','csw-introduction'].includes(lesson.id)?'thoughts':'messages',turns:fallback.map(t=>turn(...t))});}
 return {context:'A fictional conversation from the contingent self-worth unit.',threads,essay,editorial:'adapted',sources:[]};
}
function legacyReading(lesson){
 const nodes=lesson.nodes||[],threads=nodes.filter(n=>n.type==='dialogue'&&Array.isArray(n.turns)).map(n=>({title:n.title,turns:n.turns.map(t=>turn(t.speaker||t.name,t.text||t.body)).filter(t=>t.text)})).filter(t=>t.turns.length);
 const essays=nodes.filter(n=>n.type==='read'||n.explanation).map(n=>block(n.title,n.type==='read'?n.body:n.explanation,n.counterexample));
 const sources=[...new Set(nodes.map(n=>n.sources).filter(x=>typeof x==='string'&&x.trim()))];
 if(!threads.length)threads.push({turns:[turn('Alex','I’m trying to understand '+lower(lesson.title)+'.'),turn('Jo',lesson.teach||lesson.objective||'We can look at the specific situation.'),turn('Alex','What matters about that distinction?'),turn('Jo',lesson.takeaway||nodes.find(n=>n.explanation)?.explanation||'Consider what the available evidence supports.') ]});
 return {context:'An illustrative conversation about this lesson.',threads,essay:essays.length?essays:[block('Understanding the idea',lesson.teach,lesson.takeaway)],editorial:'adapted',sources};
}
const cswSources={
 'csw-introduction':['Crocker & Wolfe (2001), Contingencies of self-worth.'],
 'csw-lesson-1':['Crocker & Wolfe (2001), Contingencies of self-worth.'],
 'csw-lesson-2':['Crocker et al. (2003), Contingencies of self-worth in college students: Theory and measurement.'],
 'csw-lesson-3':['Crocker & Park (2004), The costly pursuit of self-esteem.'],
 'csw-lesson-4':['Assor, Roth & Deci (2004), The emotional costs of parents’ conditional regard.'],
 'csw-lesson-5':['Crocker & Park (2004), The costly pursuit of self-esteem.'],
 'csw-lesson-6':['Breines & Chen (2012), Self-compassion increases self-improvement motivation.'],
 'csw-lesson-7':['Crocker & Canevello (2008), Creating and undermining social support in communal relationships.']
};
export function readingForLesson(lesson,guide){
 if(lesson.atlasRecord)return atlasReading(lesson,guide);
 const edition=interpersonalReadings[lesson.id];
 if(edition)return {context:edition.context,threads:[{mode:edition.mode,turns:edition.turns.map(t=>turn(...t))}],essay:edition.essay.map(([title,...p])=>block(title,...p)),editorial:'authored',sources:cswSources[lesson.id]||[],options:edition.options};
 const reading=lesson.authoringType==='contingent-self-worth'?authoredReading(lesson):legacyReading(lesson);
 return {...reading,options:practicalOptions(null)};
}
// Explicit mode wins; infer only from the actual thread, never the course subject.
export function inferThreadMode(thread,context=''){
 if(['thoughts','messages'].includes(thread?.mode))return thread.mode;
 const speakers=(thread?.turns||[]).map(t=>clean(t.speaker));
 const inner=/^(?:(?:critical|reflective|worried|anxious|protective|compassionate|inner|wise|calm|fearful|younger|older|judging|observing|practical|doubting|hopeful|curious)\s+(?:voice|mind|part|self|thought)|inner critic|part of me|me|myself|one thinks|the other thinks)$/i;
 if(speakers.length&&speakers.every(s=>inner.test(s)))return 'thoughts';
 if(/\b(?:internal (?:conversation|dialogue|monologue)|inner (?:conversation|dialogue|monologue)|parts of (?:the |my )?(?:mind|self))\b/i.test((thread?.title||'')+' '+context))return 'thoughts';
 return 'messages';
}
// The focal person is not always the first person to speak.
const FOCAL_SPEAKERS=Object.freeze({
 '02-X002':'Ellie','13-001':'Alex','13-002':'Alex','15-002':'Tavi',
 'csw-lesson-3':'Nina','csw-lesson-4':'Nina','csw-lesson-7':'Nina'
});
const INNER_NAMES=Object.freeze({'10-003':'Iris','csw-introduction':'Nina','csw-lesson-6':'Nina'});
const regexEscape=s=>s.replace(/[.*+?^$(){}|[\]\\]/g,'\\export function readingMarkup(lesson,guide){');
export function personaliseReading(reading,lesson,guide){
 const name=clean(typeof guide==='string'?guide:guide?.companionName);
 if(!name)return reading;
 const id=lesson.atlasRecord?.id||lesson.id;
 const modes=reading.threads.map(t=>inferThreadMode(t,reading.context));
 const focal=FOCAL_SPEAKERS[id]||reading.threads.find((t,i)=>modes[i]==='messages')?.turns[0]?.speaker||INNER_NAMES[id]||'';
 const others=[...new Set(reading.threads.flatMap((t,i)=>modes[i]==='messages'?t.turns.map(x=>x.speaker).filter(x=>x!==focal):[]))];
 // Preserve supporting names unless they collide with the course companion.
 const renames=new Map();
 if(focal&&focal!==name)renames.set(focal,name);
 for(const other of others)if(other===name)renames.set(other,'Friend');
 const keys=[...renames.keys()].filter(Boolean).sort((a,b)=>b.length-a.length);
 const pattern=keys.length?new RegExp('\\b(?:'+keys.map(regexEscape).join('|')+')\\b','g'):null;
 const rename=s=>pattern?String(s??'').replace(pattern,x=>renames.get(x)):String(s??'');
 const threads=reading.threads.map((t,i)=>({...t,mode:modes[i],title:rename(t.title),turns:t.turns.map(x=>{
  const inner=modes[i]==='thoughts',main=inner||x.speaker===focal;
  return {...x,role:main?'companion':'other',speaker:inner?name+' · '+x.speaker:main?name:rename(x.speaker),text:rename(x.text)};
 })}));
 return {...reading,companionName:name,context:rename(reading.context),threads,essay:reading.essay.map(b=>({...b,title:rename(b.title),paragraphs:b.paragraphs.map(rename)})),options:reading.options.map(rename)};
}
const genericHead='<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false"><path d="M7 29v-2c0-4 4-6 9-6s9 2 9 6v2" fill="#e9e4d7" stroke="#5b6d59" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="16" cy="13" rx="8.5" ry="9.5" fill="#fff8e9" stroke="#5b6d59" stroke-width="1.4"/><circle cx="13" cy="13" r="1" fill="#405743"/><circle cx="19" cy="13" r="1" fill="#405743"/></svg>';
export function readingAvatar(role,guide){
 if(role!=='companion'||!guide||typeof guide!=='object')return '<span class="ns-reading-avatar ns-reading-avatar--other" aria-hidden="true">'+genericHead+'</span>';
 if(guide.companionPortrait&&guide.mascot==='learn-art/course-guides/neurodiversity-companion.webp')return '<span class="ns-reading-avatar ns-reading-avatar--companion" aria-hidden="true"><img src="'+esc(guide.mascot)+'" alt="" loading="lazy"></span>';
 const x=Number(guide.companionX),y=Number(guide.companionY);
 if(Number.isFinite(x)&&x>=0&&x<=100&&Number.isFinite(y)&&y>=0&&y<=100)return '<span class="ns-reading-avatar ns-reading-avatar--companion" aria-hidden="true"><span class="ns-reading-avatar-sprite" style="--cast-x:'+x+'%;--cast-y:'+y+'%"></span></span>';
 return '<span class="ns-reading-avatar ns-reading-avatar--other" aria-hidden="true">'+genericHead+'</span>';
}
export function readingMarkup(lesson,guide){
 const r=personaliseReading(readingForLesson(lesson,guide),lesson,guide);
 const modes=r.threads.map(t=>inferThreadMode(t,r.context));
 const threads=r.threads.map((t,i)=>{const mode=modes[i];return '<div class="ns-reading-exchange">'+(t.title?'<h3>'+esc(t.title)+'</h3>':'')+'<ol class="ns-reading-thread ns-reading-thread--'+mode+'" aria-label="'+(mode==='thoughts'?'Internal dialogue':'Text message conversation')+'">'+t.turns.map(x=>'<li class="ns-reading-bubble'+(mode==='messages'&&(x.role?x.role==='other':x.speaker!==t.turns[0].speaker)?' is-other':'')+'"><div class="ns-reading-speaker-meta">'+readingAvatar(x.role,guide)+'<span class="ns-reading-speaker">'+esc(x.speaker)+'</span></div><p>'+esc(x.text)+'</p></li>').join('')+'</ol></div>';}).join('');
 const heading=modes.every(m=>m==='thoughts')?(r.companionName?'Inside '+r.companionName+'’s mind':'Inside someone’s mind'):(r.companionName?'A moment in '+r.companionName+'’s life':'A moment in someone’s life');
 const label=modes.every(m=>m==='thoughts')?'THE INNER DIALOGUE':'THE CONVERSATION';
 const options='<section class="ns-reading-options"><p class="ns-courses-kicker">YOUR OPTIONS</p><h2>What could you do in this situation?</h2><p>Choose what fits your circumstances. You can also decide not to act immediately.</p><ul>'+r.options.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section>';
 return '<section class="ns-reading-conversation"><p class="ns-courses-kicker">'+label+'</p><h2>'+esc(heading)+'</h2><p class="ns-reading-context">'+esc(r.context)+'</p>'+threads+'<p class="ns-reading-small">Illustrative fictional dialogue.'+(r.editorial==='draft'?' First-pass adaptation of the course notes; not yet individually edited.':'')+'</p></section><article class="ns-reading-essay"><p class="ns-courses-kicker">THE PSYCHOLOGY BEHIND IT</p><h2>Understanding '+esc(lower(lesson.title))+'</h2>'+r.essay.map(b=>'<section><h3>'+esc(b.title)+'</h3>'+b.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+'</section>').join('') +options+(r.sources.length?'<details><summary>Reading and sources</summary>'+r.sources.map(s=>'<p>'+esc(s)+'</p>').join('')+'</details>':'')+'</article>';
}
