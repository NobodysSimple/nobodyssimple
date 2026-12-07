import {tools,toolGroups} from './tool-catalog.mjs';
import {LEARN_COURSES} from './ns-learn-catalog-v2.mjs';
export const DOMAINS=[
 ['mind','Mind','How you think, interpret and learn.','thought-map','thinking'],
 ['perception','Perception','How you see situations and other people.','reality-map','thinking'],
 ['voice','Voice','How you communicate and express needs.','conversation-map','message'],
 ['boundaries','Boundaries','Limits, responsibilities and self-protection.','boundary-builder','shield'],
 ['heart','Heart','Connection, trust and relationships.','social-battery','friends'],
 ['identity','Identity','Values, self-concept and personality.','identity-map','drawing'],
 ['regulation','Regulation','Emotions, body signals and sensory needs.','body-check','meditate'],
 ['agency','Agency','Choices, action and creativity.','small-step','building'],
 ['resilience','Resilience','Adaptation, recovery and support.','load-balancer','plant'],
 ['direction','Direction','Meaning, goals and exploration.','values-discovery','compass']
];
export const RESIDENTS=[
 ['scholar','Scholar','Learn','reading','#learn','Discover psychology through lessons and courses.'],
 ['smith','Smith','Tools','building','#inventory/tools','Find a practical activity for the situation.'],
 ['pathfinder','Pathfinder','Missions','hiking','#journey','Choose a real-life step.'],
 ['wisbody','Wisbody','Reflection','guide','#wisbody','Explore a thought and make it your own.'],
 ['hearthkeeper','Hearthkeeper','Focus & rest','meditate','#lifestyle/focus','Make room for rest, sensory needs and focus.'],
 ['astronomer','Astronomer','Self-discovery','thinking','#explorer','Explore your character and psychological profile.'],
 ['gardener','Gardener','Daily life','watering','#lifestyle','Plan tasks, routines and small acts of contribution.'],
 ['campfire','Campfire','Community','friends','#discussion','Read and join moderated discussions.'],
 ['noticeboard','Noticeboard','World & blogs','mapping','#world/atlas','Explore real places, cultures and perspectives.']
];
const groupName=new Map([['feel','Feel & regulate'],['calm','Sensory & focus'],['think','Think & organise'],['patterns','Think & organise'],['decide','Habits & action'],['relate','Relationships & boundaries'],['identity','Identity & values'],['journal','Identity & values'],['learn','Think & organise']]);
export const toolItems=tools.filter(t=>t.group!=='maps').map(t=>({id:t.id,title:t.title,description:t.short||'',group:groupName.get(t.group)||'Other tools',href:t.href||'#tool/'+encodeURIComponent(t.id),type:'Tool'}));
const extra=[['urge-pause','Urge Pause','Pause before acting on an urge.','#urge-pause'],['focus','SimplyFocus','Timer and soundscapes.','#lifestyle/focus'],['stim','Stim Space','Sensory activities.','#stim-space'],['compass','Emotion Compass','Explore what you are feeling.','#compass']];
export const inventoryItems=[...new Map([...extra.map(([id,title,description,href])=>({id,title,description,href,group:'Quick support',type:'Tool'})),...toolItems].reverse().map(x=>[x.href,x])).values()].reverse();
export function searchableItems(posts=[]){
 return [...inventoryItems,...LEARN_COURSES.map(c=>({id:c.id,title:c.title,description:c.description||c.subtitle||c.summary||'',type:'Course',href:'#learn/course/'+encodeURIComponent(c.id)})),...posts.map(p=>({id:p.id,title:p.title,description:p.excerpt||p.intro||p.summary||'',group:[p.type,...(Array.isArray(p.tags)?p.tags:[]),p.topic].filter(Boolean).join(' '),type:'Article / media',href:'#post/'+encodeURIComponent(p.id)})),...RESIDENTS.map(r=>({id:r[0],title:r[1]+' · '+r[2],description:r[5],type:'Place',href:r[4]})),{id:'assessment',title:'Questionnaires',description:'Personality and psychological profile',type:'Assessment',href:'#questionnaires'}];
}
export function findItems(items,query=''){const terms=String(query).toLowerCase().trim().split(/\s+/).filter(Boolean);return items.filter(x=>terms.every(t=>[x.title,x.description,x.group,x.type].join(' ').toLowerCase().includes(t)));}
