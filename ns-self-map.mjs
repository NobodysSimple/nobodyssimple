// A user-authored psychological portrait, inspired by equipment-slot navigation,
// not astrology, diagnosis, personality scoring or automated clinical formulation.
import {readWorkspace,live,saveRecord,amendRecord} from './ns-field-guide-workspace-data.mjs';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Evidence-informed reflection, not validated questionnaire items or clinical advice.
const REFLECTION_SOURCES=Object.freeze({
  "narrative": [
    "McAdams & McLean (2013) — Narrative identity",
    "https://doi.org/10.1177/0963721413475622"
  ],
  "needs": [
    "Ryan & Deci — Self-determination theory (APA overview)",
    "https://www.apa.org/research-practice/conduct-research/self-determination-theory.html"
  ],
  "act": [
    "Macri & Rogge (2024) — Psychological flexibility mechanisms, systematic review and meta-analysis",
    "https://pubmed.ncbi.nlm.nih.gov/38615492/"
  ],
  "cbt": [
    "NHS — Thought record: examining interpretations against evidence",
    "https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/thought-record/"
  ],
  "flexibility": [
    "Bonanno & Burton (2013) — Regulatory flexibility, theoretical review",
    "https://pubmed.ncbi.nlm.nih.gov/26173226/"
  ],
  "comb": [
    "Michie et al. (2011) — Capability, opportunity and motivation (COM-B)",
    "https://pubmed.ncbi.nlm.nih.gov/21513547/"
  ],
  "habits": [
    "Lally et al. (2010) — Habit formation in everyday settings",
    "https://doi.org/10.1002/ejsp.674"
  ],
  "plans": [
    "Gollwitzer & Sheeran (2006) — If–then planning, meta-analysis",
    "https://doi.org/10.1016/S0065-2601(06)38002-1"
  ],
  "communication": [
    "Crompton et al. (2020) — Autistic peer-to-peer information transfer (specific experimental context)",
    "https://pubmed.ncbi.nlm.nih.gov/32431157/"
  ],
  "adjustments": [
    "NICE CG142 — Communication and environmental accommodations for autistic adults",
    "https://www.nice.org.uk/guidance/cg142/chapter/Recommendations"
  ],
  "responsiveness": [
    "Relationship research — Perceived responsiveness and insensitivity (2021)",
    "https://pubmed.ncbi.nlm.nih.gov/33600200/"
  ],
  "determinants": [
    "Social determinants of mental health and disorder (2024) — Evidence review",
    "https://pubmed.ncbi.nlm.nih.gov/38214615/"
  ],
  "finance": [
    "Financial hardship and mental health (2025) — Longitudinal systematic review",
    "https://doi.org/10.1016/j.ssmmh.2025.100481"
  ],
  "work": [
    "Bakker & Demerouti (2017) — Job demands–resources theory, review",
    "https://pubmed.ncbi.nlm.nih.gov/27732008/"
  ],
  "formulation": [
    "Clinical psychology formulation — Consensus study (2024)",
    "https://pubmed.ncbi.nlm.nih.gov/38235902/"
  ]
});
export const DOMAIN_REFLECTIONS=Object.freeze(Object.fromEntries(Object.entries({
  "identity": {
    "sources": [
      "narrative",
      "needs",
      "act"
    ],
    "prompts": {
      "body": "Which parts of who you are feel chosen, meaningful or imposed? Describe a moment when you felt like yourself, rather than only listing labels or roles.",
      "present": "Where do you express, hide or adapt different sides of yourself? What happens to your sense of belonging, freedom or energy in each setting?",
      "past": "What people, cultures, experiences or expectations helped shape your story about yourself? Which parts still fit, and which are uncertain or outdated?",
      "strengths": "Which roles, communities, activities or personal qualities help you feel grounded and able to be yourself? What real examples show this?",
      "challenges": "When does protecting your identity, fitting in or proving your worth become costly? What pressures or real risks make authenticity harder?",
      "contradictions": "When have you surprised yourself or behaved differently from your usual self-description? What does this suggest about the role of context rather than a fixed identity?",
      "future": "Which value or part of yourself would you like to make more room for? Choose one safe, small act of expression or exploration and notice how it feels, without needing to settle on a label."
    }
  },
  "emotions": {
    "sources": [
      "flexibility",
      "cbt",
      "act"
    ],
    "prompts": {
      "body": "Choose a recent emotional moment. What did you feel in your body, what emotion or mixture of emotions might it have been, and what seemed important at the time? It is fine not to know.",
      "present": "What tends to happen before, during and after this feeling? Note the situation, body state, interpretation, urge, response and what changed immediately or later.",
      "past": "What earlier experiences or messages may have shaped how you notice, express or respond to feelings? Consider temperament, sensory needs, sleep and culture too; do not assume a single cause.",
      "strengths": "Which responses help in which situations: rest, movement, expression, connection, problem-solving or allowing a feeling to pass? What tells you they are helping?",
      "challenges": "Which responses bring relief now but have a cost later? Are there demands, unsafe situations or unmet physical or emotional needs that deserve attention rather than more self-control?",
      "contradictions": "When does a similar situation produce a different emotional response? Compare the context, body state, available support and what you did; what might explain the difference?",
      "future": "Choose one recurring emotional cue. What safe response could you try next time, and what would tell you whether it helped you meet a need or act as you wished?"
    }
  },
  "thinking": {
    "sources": [
      "cbt",
      "act"
    ],
    "prompts": {
      "body": "When your mind tries to solve a difficult situation, what does it tend to do: predict, analyse, seek certainty, imagine alternatives or decide quickly? Use one recent example.",
      "present": "Separate what you observed from what you inferred. What did you predict, how did it affect your choices, and what happened afterwards?",
      "past": "Where might your habits of interpreting events have come from: earlier feedback, useful past experiences, education, culture or repeated demands? Which links are only possibilities?",
      "strengths": "What helps you think clearly enough: writing, time, another perspective, concrete information, quiet or trying something out? Recall an occasion it worked.",
      "challenges": "When does thinking become repetitive, rigid or costly rather than helpful? What relief or sense of control might it provide, and what does it delay?",
      "contradictions": "What evidence fits your usual interpretation, what does not, and what other explanations are possible? When has your prediction been wrong or only partly right?",
      "future": "Pick one assumption worth checking. What safe observation, question or small test could distinguish explanations? What result would make you revise your view?"
    }
  },
  "communication": {
    "sources": [
      "communication",
      "adjustments",
      "needs"
    ],
    "prompts": {
      "body": "How do you best express yourself, understand information and learn: speaking, writing, demonstration, time to process or something else? Describe a successful exchange.",
      "present": "Think of a recent conversation or learning moment. What did each person communicate, what was understood, and how did the format, noise, pace or power difference affect it?",
      "past": "What experiences shaped how you ask questions, disagree, listen or disclose? Consider language, culture, education and how others responded, without assuming a deficit.",
      "strengths": "Who or what helps you communicate and learn well? Consider shared interests, clear language, visual examples, written follow-ups and mutual adjustments.",
      "challenges": "Where does misunderstanding, masking, overload or fear of judgement make communication costly? Which changes are yours to make, and which require others or a different environment?",
      "contradictions": "When do you communicate easily even though you struggle elsewhere? What differs about the people, expectations, topic, format or time available?",
      "future": "Choose a communication or learning adjustment to request or try in a safe setting. What would count as greater mutual understanding, comfort or ability to use what you learned?"
    }
  },
  "love": {
    "sources": [
      "responsiveness",
      "needs",
      "act"
    ],
    "prompts": {
      "body": "What does love, attraction, intimacy or care mean to you in practice? Identify values you choose, needs you have and preferences you enjoy; you need not disclose private details.",
      "present": "In a recent caring interaction, what did you give, receive or ask for? What made you feel understood, free to choose, respected or close? Notice actions as well as intentions.",
      "past": "What experiences, relationships or cultural messages may have influenced your expectations about love, desire and commitment? What do you still endorse freely?",
      "strengths": "What ways of giving and receiving care feel sustainable and reciprocal? What helps you express preferences and respect another person's freedom to say no?",
      "challenges": "Where might your needs, desires, commitments or values conflict? Consider pressure, unequal effort, compatibility and boundaries rather than assuming one person must change.",
      "contradictions": "When have your expectations about closeness or attraction varied across people or situations? What was different about trust, consent, context, energy or your priorities?",
      "future": "Choose one value you want to embody in a caring relationship, or one preference or boundary to clarify safely. What would a respectful, mutual outcome look like?"
    }
  },
  "motivation": {
    "sources": [
      "needs",
      "comb",
      "plans"
    ],
    "prompts": {
      "body": "What do you want to move toward, and what feels driven by pressure, rewards or fear of disappointing someone? Include curiosity, rest and connection as well as ambition.",
      "present": "Compare a recent task you started easily with one you put off. What were the cues, energy, meaning, skills, resources and immediate consequences? How did frustration affect your response?",
      "past": "What may have shaped your relationship with effort, achievement, anger or rest? Consider feedback, rewards, demands and opportunities rather than assuming laziness or a hidden cause.",
      "strengths": "What conditions make starting and continuing easier: choice, interest, clear steps, support, feedback, sleep or less friction? Which have worked in real life?",
      "challenges": "Which goal or task is difficult because of missing skills, energy, time, access or motivation? Does pushing harder help, or does the goal or environment need changing?",
      "contradictions": "When have you acted despite low motivation, or lost motivation for something you value? What does the contrast tell you about the situation and what was available to you?",
      "future": "Choose one meaningful action small enough for your current capacity. If a suitable cue occurs, what will you do, what support is needed, and how will you judge whether the change helps?"
    }
  },
  "growth": {
    "sources": [
      "act",
      "needs",
      "narrative"
    ],
    "prompts": {
      "body": "What gives you a sense of meaning, curiosity or possibility? Include faith, relationships, learning, creativity or ordinary experiences, without needing a grand life purpose.",
      "present": "Recall a recent time you learned something, revised a belief or tried an unfamiliar activity. What did you expect, what happened, and what did you take from it?",
      "past": "What experiences, opportunities, beliefs or cultural traditions shaped how you think about change? Which remain meaningful and which are open to revision?",
      "strengths": "What makes learning or change feel possible: safety, access, feedback, supportive people, time, practice or room to make mistakes? Recall a real example.",
      "challenges": "What gets in the way of growth: fear, uncertainty, grief, limited resources, competing commitments or pressure to constantly improve? Which limits deserve respect?",
      "contradictions": "When has staying the same been wise, or changing your mind been useful? What distinguishes a helpful challenge from pressure that is too costly?",
      "future": "Choose a direction that matters even if the outcome is uncertain. What low-risk experiment, opportunity or conversation could you try, and what would you learn from either outcome?"
    }
  },
  "discipline": {
    "sources": [
      "comb",
      "habits",
      "plans",
      "act"
    ],
    "prompts": {
      "body": "Which commitments, routines and limits genuinely serve you, and which feel imposed or unrealistic? What fear or practical need is involved in one concrete example?",
      "present": "Map one recurring habit or avoided task: cue, setting, what you do, immediate reward or relief, and later effects. What changes when your capacity or demands change?",
      "past": "What experiences or expectations may have taught you how to respond to rules, mistakes, uncertainty and responsibility? Which explanations are tentative?",
      "strengths": "What structures actually work for you: reminders, routine cues, smaller steps, supportive accountability, recovery time or practical help? When have they worked?",
      "challenges": "Where does a routine break down? Check skills, energy, opportunity, fear and competing demands before judging effort. Does avoidance protect you from a real risk or carry a longer-term cost?",
      "contradictions": "When does the same obligation feel manageable or overwhelming? Compare task size, predictability, sleep, safety and available support. What might matter most?",
      "future": "Pick one commitment or boundary to make easier. Plan an if–then cue, a version for low-energy days and a way to review it. If it fails, adjust the plan rather than punish yourself."
    }
  },
  "strengths": {
    "sources": [
      "comb",
      "adjustments",
      "needs"
    ],
    "prompts": {
      "body": "What do you do well, what takes more effort, and what is important to you regardless of ability? Use real examples rather than treating a trait as a score.",
      "present": "Choose a situation that went well and one that was difficult. Compare the task demands, skills, energy, accessibility, sensory environment, resources and outcome.",
      "past": "What opportunities, practice, teaching, health factors or barriers may have shaped these capabilities? What remains unknown or has changed over time?",
      "strengths": "Which strategies, tools, accommodations, relationships or environments let you use your abilities? What evidence tells you they work and at what cost?",
      "challenges": "Where are demands out of step with your capacity, preferences or resources? What is the difference between a skill you want to develop and a barrier that should be removed?",
      "contradictions": "When is a supposed weakness useful, or a strength costly? Compare contexts and the effort or recovery involved; outward performance alone may miss the cost.",
      "future": "Choose one strength to use more deliberately or one adjustment to make a task accessible. What would tell you it improved participation or reduced effort without increasing another cost?"
    }
  },
  "money": {
    "sources": [
      "finance",
      "determinants",
      "comb"
    ],
    "prompts": {
      "body": "What does having enough money mean to you: meeting essentials, choice, stability, generosity or something else? You do not need to record amounts or account details.",
      "present": "Recall a financial decision or worry. What resources and obligations were actually available, what did you anticipate or feel, what did you do, and what followed?",
      "past": "How might experiences of scarcity, security, family expectations, work, culture or inequality have shaped how you approach money? Which parts are still relevant?",
      "strengths": "What practical resources, routines, information or trusted support help you manage money or reduce uncertainty? When have they made a difference?",
      "challenges": "Which difficulties arise from real costs, debt, unstable income, restricted access or other constraints, and which involve habits or worries you can influence? Do not confuse hardship with a character flaw.",
      "contradictions": "When do you feel more or less financially secure even if your resources are similar? When does actual financial security change how you think or behave?",
      "future": "Identify one realistic step that increases clarity, access to support or control within your means. What outcome would make it worthwhile, and what external constraints would remain?"
    }
  },
  "career": {
    "sources": [
      "work",
      "needs",
      "determinants"
    ],
    "prompts": {
      "body": "What would you like work, study or other contributions to provide: livelihood, learning, belonging, autonomy, impact or recognition? Which priorities feel yours and which come from outside pressure?",
      "present": "Compare a recent period of engagement with one of strain. What were the workload, expectations, control, feedback, relationships, accessibility and effects on life outside work?",
      "past": "What opportunities, role models, education, financial circumstances or expectations may have shaped your idea of success? Which assumptions still fit your situation?",
      "strengths": "What tasks use your strengths, and what resources help you thrive: time, autonomy, supportive supervision, training, fair pay or accommodations? Use a specific example.",
      "challenges": "Which demands are draining or unfair, and which skills or resources could help? Notice conflicts between health, income, achievement and care responsibilities without treating every problem as personal failure.",
      "contradictions": "When has achievement not felt satisfying, or ordinary work felt meaningful? What differs about recognition, values, workload, relationships or freedom to choose?",
      "future": "Choose one feasible change in how you work, study, seek opportunities or set limits. What would show progress in a priority you actually value, rather than simply greater output?"
    }
  },
  "relationships": {
    "sources": [
      "responsiveness",
      "needs",
      "determinants"
    ],
    "prompts": {
      "body": "What do friendship, connection and trust mean to you? Which forms and amounts of contact feel meaningful, and what do you need to feel respected?",
      "present": "Recall a recent interaction that felt connecting or difficult. What did each person actually do, what did you interpret, what did you need, and what happened next?",
      "past": "What relationships, communities or experiences may have shaped your expectations of closeness, conflict and trust? Treat earlier experiences as context, not destiny.",
      "strengths": "Which people, shared activities, communication styles or boundaries help you feel understood and able to be yourself? How do you offer and receive support?",
      "challenges": "Which recurring interactions leave you depleted, isolated or unable to choose freely? Consider reciprocity, access, discrimination, conflict and safety; you are not responsible for another person's behaviour.",
      "contradictions": "When does trust or ease vary across relationships? Compare observable behaviour, context and your own state. What evidence challenges your first reading of someone?",
      "future": "Choose one safe step toward a connection you value, a clearer boundary, or appropriate distance or support. How will you recognise respect, reciprocity or improved wellbeing?"
    }
  },
  "home": {
    "sources": [
      "narrative",
      "determinants",
      "adjustments"
    ],
    "prompts": {
      "body": "What makes a place or relationship feel like home: privacy, safety, familiarity, chosen family, belonging, routine or freedom? Describe a real or hoped-for example.",
      "present": "What is your current home or family environment like? Notice practical responsibilities, space, money, sensory needs, relationships, autonomy and how they affect everyday life.",
      "past": "What family messages, routines, living conditions or experiences may have shaped what you expect from home? Include helpful influences if relevant; you need not revisit painful memories.",
      "strengths": "What people, spaces, rituals, practical supports or boundaries help you rest and feel that you belong? Which can you access now?",
      "challenges": "Which housing, care, financial or family demands are difficult? Separate circumstances you cannot control from choices you can safely make; do not assume reconciliation is necessary.",
      "contradictions": "When have you felt at home outside familiar settings, or uncomfortable in a familiar one? What differed in privacy, safety, belonging, responsibilities or sensory conditions?",
      "future": "Choose one feasible change that makes your environment safer, more restorative or more aligned with your needs. If it involves another person, consider consent, safety and available support first."
    }
  }
}).map(([id,r])=>[id,Object.freeze({sources:Object.freeze(r.sources),prompts:Object.freeze(r.prompts)})])));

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
].map(([id,title,subtitle,icon,prompt,group])=>Object.freeze({id,title,subtitle,icon,prompt:DOMAIN_REFLECTIONS[id].prompts.body,group})));
const BY_ID=new Map(DOMAINS.map(d=>[d.id,d]));
export const FIVE_PS=[
  [
    "presenting",
    "Presenting",
    "What would you like to understand or change now? Describe one recent example: what happened, what you felt or thought, what you did, and how this affected everyday life.",
    "cloud"
  ],
  [
    "predisposing",
    "Predisposing",
    "What earlier experiences, health, temperament, opportunities or social conditions might make this pattern more understandable? Include only what feels relevant; possible influences are not proven causes.",
    "sprout"
  ],
  [
    "precipitating",
    "Precipitating",
    "What changed around the time the pattern began, intensified or became noticeable? Consider demands, relationships, health, sleep or life events; timing alone does not establish cause.",
    "flame"
  ],
  [
    "perpetuating",
    "Perpetuating",
    "What happens before the pattern, how do you respond, and what follows immediately and later? Consider relief, reinforcement, others' responses, unmet needs, material conditions and ongoing harm.",
    "cycle"
  ],
  [
    "protective",
    "Protective",
    "When is the pattern easier to manage or absent? What skills, relationships, resources, accommodations or safer conditions help? Use a real example if you can.",
    "shield"
  ]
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
 return '<section class="sm-creed" aria-labelledby="sm-creed-title"><div class="sm-creed-ornament" aria-hidden="true"><svg viewBox="0 0 180 36" fill="none"><path d="M2 18h65m46 0h65M90 4l10 14-10 14-10-14Z" stroke="currentColor" stroke-width="1.2"/><path d="M76 18c-16 0-21-12-31-12 2 9 9 12 20 12-11 0-18 3-20 12 10 0 15-12 31-12m28 0c16 0 21-12 31-12-2 9-9 12-20 12 11 0 18 3 20 12-10 0-15-12-31-12" stroke="currentColor" stroke-width="1.2"/></svg></div><p class="sm-creed-kicker">WORDS TO LIVE BY</p><h3 id="sm-creed-title">My Creed</h3><p class="sm-creed-intro">Your own words about what matters and how you want to respond when life is difficult. Keep them flexible, believable and kind enough to use on a hard day.</p><div class="sm-creed-display">'+(lines.length?lines.map(line=>'<p>'+e(line)+'</p>').join(''):'<p class="sm-creed-empty">This space is yours to fill.</p>')+'</div><details class="sm-creed-editor"><summary>'+ (lines.length?'Edit my creed':'Write my creed')+' <span aria-hidden="true">✎</span></summary><label class="sm-field"><span>What value do you want to act on? What would it look like in an ordinary difficult moment? Write a flexible reminder or an if–then commitment, one per line.</span><textarea name="creed" aria-label="My personal creed" maxlength="6000" rows="7" placeholder="When I feel rushed, I can check what actually needs doing first.\nI value care, including care for myself.\nI can change my mind when new evidence arrives.">'+e(saved)+'</textarea></label><p class="sm-creed-hint">These are only examples. Choose words that feel meaningful and believable to you. Your creed is private.</p><button type="submit" class="ns-guide6-primary sm-creed-save">Save my creed</button></details><div class="sm-creed-bottom" aria-hidden="true">✧</div></section>';
}
const reflectionEvidence=(id,isClass)=>'<details class="sm-earlier sm-reflection-evidence"><summary>What informs these questions?</summary><p>These are original reflection prompts informed by psychological research and practice, not validated assessment items. Research can suggest what to explore; it cannot establish why something happens to you.</p><ul>'+ (isClass?['formulation','cbt','comb','act','determinants']:DOMAIN_REFLECTIONS[id].sources).map(key=>{const [title,url]=REFLECTION_SOURCES[key];return '<li><a href="'+e(url)+'" target="_blank" rel="noopener noreferrer">'+e(title)+'</a></li>';}).join('')+'</ul><p>Skip any question, especially if it feels intrusive or distressing. You can keep a map of what is going well without revisiting difficult experiences.</p></details>';
const recordLink=r=>'<a class="sm-record" href="#guide/workspace/record/'+encodeURIComponent(r.id)+'">'+e(r.title)+'</a>';
export function selfMapRight(data,id='identity',recordId=''){
 const d=BY_ID.get(id),isClass=id==='class';if(!d&&!isClass)return selfMapRight(data,'identity');
 const records=profileRecords(data,id),r=records.find(x=>x.id===recordId)||records[0],f=r?.fields||{};
 const p=isClass?null:DOMAIN_REFLECTIONS[id].prompts;
 const fields=isClass?FIVE_PS.map(([k,title,prompt])=>area(k,title,prompt,f[k])).join('')+area('connections','How might these connect?','Choose one possible link between two life domains or Ps. What observations support it, what does not fit, and what else might explain it? Try: when X happens, I tend to do Y, which helps with Z now but may cost me W later. Leave uncertainty visible.',f.connections)+area('goal','What would I like to change?','Choose one meaningful and safe direction. What small action, support or environmental change is possible? If a suitable opportunity arises, what will you do? Decide what you will observe and when to review or revise the plan.',f.goal):
 area('body','My understanding of myself',p.body,r?.body)+area('present','How this shows up now',p.present,f.present)+area('past','What may have shaped this',p.past,f.past)+area('strengths','What helps me / my strengths',p.strengths,f.strengths)+area('challenges','My challenges',p.challenges,f.challenges)+area('contradictions','When it is different',p.contradictions,f.contradictions)+area('future','How I would like to grow',p.future,f.future);
 const original=originalRecords(data),linked=isClass?[]:linkedRecords(data,id),choices=original.filter(x=>!linked.some(l=>l.id===x.id));
 return '<section class="sm-detail" id="sm-detail"><header class="sm-detail-heading">'+icon(isClass?'class':d.icon)+'<div><p class="ns-guide6-kicker">'+(isClass?'YOUR WORKING FORMULATION':'AREA OF SELF')+'</p><h2 tabindex="-1">'+e(isClass?'My Profile':d.title)+'</h2><p>'+e(isClass?'The five Ps help you organise what may be contributing to your current difficulties and what supports you. This is not a diagnosis.':d.subtitle)+'</p></div></header>'+
 (records.length>1?'<label class="sm-field"><span>Saved versions from different devices</span><select data-sm-version>'+records.map(x=>'<option value="'+e(x.id)+'" '+(x.id===r.id?'selected':'')+'>'+e(x.updatedAt.slice(0,16).replace('T',' '))+'</option>').join('')+'</select></label>':'')+
 '<form data-sm-form data-record="'+e(r?.id||'')+'" data-revision="'+(r?.revision||0)+'">'<p class="sm-caption">Start with one question that matters today. A real example is more useful than a perfect description. You can leave anything blank and return later. Treat explanations as possibilities, not verdicts.</p>'+fields+(isClass?creedMarkup(f.creed):'')+'<button type="submit" class="ns-guide6-primary">Save '+(isClass?'my profile':'this part of my map')+' →</button><p class="sm-caption">All fields are optional. Save explicitly before leaving this page.</p><p data-sm-status role="status"></p></form>'+
 (r?'<p class="sm-last-saved">Last saved '+e(r.updatedAt.slice(0,10))+' · '+(r.history.length)+' earlier revision(s)</p><details class="sm-earlier"><summary>Saved record and revision history</summary>'+recordLink({...r,title:isClass?'My Profile · 5Ps':r.title})+'</details>':'')+
 (!isClass?'<details class="sm-earlier" '+(linked.length?'open':'')+'><summary>Earlier Self-Map entries'+(linked.length?' ('+linked.length+')':'')+'</summary><p>Connect your existing Self-Map pages to this domain. Their original wording and history remain unchanged.</p>'+linked.map(recordLink).join('')+(choices.length?'<form data-sm-connect><label class="sm-field"><span>Choose an earlier entry</span><select name="entry" required><option value="">Choose…</option>'+choices.map(x=>'<option value="'+e(x.id)+'">'+e(x.title)+'</option>').join('')+'</select></label><button type="submit" class="ns-fw-button">Connect to '+e(d.title)+'</button><p data-sm-connect-status role="status"></p></form>':'<p class="sm-caption">No other earlier entries to connect.</p>')+'</details>':'')+
 reflectionEvidence(id,isClass)+'<details class="sm-earlier"><summary>All earlier Self-Map pages</summary>'+(original.length?original.map(recordLink).join(''):'<p>No earlier pages saved.</p>')+'<a href="#guide/workspace/compose/self" class="ns-fw-link">Write a separate Self-Map entry</a></details></section>';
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
