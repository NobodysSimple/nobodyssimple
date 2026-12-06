// Pilot self-discovery activities are not a validated treatment or clinical recommendation.
export const RULE_VERSION='explorer-pilot-2';
export const GOALS=Object.freeze([
 {id:'direction',label:'Find my direction'},
 {id:'trust',label:'Build self-trust'},
 {id:'connection',label:'Belong without disappearing'},
 {id:'action',label:'Make everyday action easier'},
 {id:'explore',label:'Discover new experiences'}
]);
export const FACTORS=Object.freeze([
 {id:'judgement',label:'I worry about how others see me',path:'observation'},
 {id:'imperfection',label:'I worry about getting a task wrong or imperfect',path:'imperfection'},
 {id:'boundary',label:'I struggle to notice my limits',path:'boundary'},
 {id:'exploration',label:'I want to discover new experiences',path:'exploration'},
 {id:'load',label:'There are too many steps or demands',path:'first-step'},
 {id:'energy',label:'I have limited energy or capacity',path:'capacity'},
 {id:'values',label:'I am unsure what matters to me',path:'values'},
 {id:'connection',label:'I find it hard to notice my own preferences',path:'preferences'},
 {id:'environment',label:'My surroundings or available resources make things harder',path:'environment'}
]);
export const PATHS=Object.freeze([
 {id:'observation',title:'Notice what happened',skill:'Distinguish observation and interpretation',route:'#tool/reality-map',goals:['trust','connection'],prompt:'Choose an ordinary, low-pressure moment. Write down what you directly observed and separately what you interpreted. You do not need to challenge your thoughts or change your behaviour.',review:'What was observed, and what was an interpretation?'},
 {id:'first-step',title:'Find the first visible step',skill:'Break down a task',route:'#tool/small-step',goals:['action'],prompt:'Choose one optional everyday task. Identify the smallest visible first step. Try it only if it feels manageable.',review:'Did reducing the task make it easier to start?'},
 {id:'capacity',title:'Notice your available capacity',skill:'Recognise limits',route:'#tool/state-check',goals:['action','trust'],prompt:'Notice a point in your day when energy changes. Identify one optional demand you could reduce, defer or adapt. Rest is a valid choice.',review:'What demand or support made a difference?'},
 {id:'values',title:'Notice what matters to you',skill:'Recognise values',route:'#tool/values-discovery',goals:['direction','explore'],prompt:'Choose a familiar, accessible activity that you enjoy. Notice what makes it meaningful to you. No need to accomplish anything.',review:'What did you enjoy or value?'},
 {id:'preferences',title:'Notice a personal preference',skill:'Recognise preferences',route:'#tool/identity-map',goals:['connection','trust'],prompt:'Privately notice one small preference in an everyday situation. You do not need to tell anyone or act on it.',review:'What did you learn about your own preference?'},
 {id:'imperfection',title:'Make a private rough beginning',skill:'Allow an unfinished beginning',route:'#tool/small-step',goals:['action'],prompt:'Try a rough private sentence or outline for an optional low-stakes task. No need to submit or finish it.',review:'Did separating beginning from evaluation change the task?'},
 {id:'boundary',title:'Notice a limit',skill:'Recognise a limit',route:'#tool/boundary-builder',goals:['connection'],prompt:'Privately identify a limit. No confrontation or disclosure is needed. If unsafe, seek support instead.',review:'What might make this limit easier to respect?'},
 {id:'exploration',title:'Explore something accessible',skill:'Explore a chosen experience',route:'#world/expeditions',goals:['explore'],prompt:'Choose a small new experience at home or in an accessible place. No spending or location tracking is required.',review:'What did you notice that was new?'},
 {id:'environment',title:'Identify a practical obstacle',skill:'Recognise environmental barriers',route:'#tool/load-balancer',goals:['action','direction'],prompt:'Notice a practical barrier such as time, access, money, sensory demands or support. Consider an accommodation or resource that would make the situation easier.',review:'What environmental change or support might help?'}
]);
export function suggestPaths({goal='',factors=[],safety=false}={}){
 if(safety)return {support:true,paths:[],version:RULE_VERSION};
 const ids=new Set(Array.isArray(factors)?factors:[]);
 const matches=new Set(FACTORS.filter(f=>ids.has(f.id)).map(f=>f.path));
 const ranked=PATHS.map(p=>({...p,score:(matches.has(p.id)?2:0)+(p.goals.includes(goal)?3:0),reason:matches.has(p.id)?'Matches a factor you selected.':p.goals.includes(goal)?'Matches your chosen goal.':'Optional self-discovery.'})).filter(p=>p.score>0).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 return {support:false,paths:ranked,version:RULE_VERSION};
}
export function missionTransition(status,event){
 const allowed={offered:{prepare:'prepared',pause:'paused',skip:'skipped'},prepared:{attempt:'attempted',skip:'skipped',pause:'paused'},attempted:{review:'reviewed'},skipped:{review:'reviewed'},paused:{prepare:'prepared'},reviewed:{}};
 return allowed[status]?.[event]||status;
}
