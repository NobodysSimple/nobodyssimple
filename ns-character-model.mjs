// Living Compass: existing private workspace is the single source of truth.
import {readWorkspace,live,saveRecord,amendRecord,uid} from './ns-field-guide-workspace-data.mjs';
import {DOMAINS} from './ns-self-map.mjs';
export const META='characterMetaV1';
export const SITUATIONS=Object.freeze([
 ['overwhelmed','I feel overwhelmed'],['overthinking','I’m overthinking'],['doubt','I’m doubting myself'],['social','Something feels unclear socially'],['decision','I need to make a decision'],['getting-started','I’m struggling to get started'],['low-energy','I’m low on energy'],['emotion','I’m experiencing a strong feeling'],['uncertainty','I’m dealing with uncertainty'],['conflict','I’m navigating a disagreement'],['boundaries','I need to protect a limit'],['relationship','I’m thinking about a relationship'],['work','I’m under pressure at work or study'],['pressure','I’m feeling pressured'],['learning','I’m trying to learn something'],['change','I’m facing a change'],['money','I’m thinking about money'],['home','Something at home needs attention']
].map(([id,label])=>Object.freeze({id,label})));
const tags=new Set(SITUATIONS.map(x=>x.id)),domains=new Set(DOMAINS.map(x=>x.id));
const validIds=(a,set,n)=>Array.isArray(a)&&a.length<=n&&new Set(a).size===a.length&&a.every(x=>set.has(x));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const compatibility='This item uses a format this version cannot edit. Your original has not changed.';
export function getMeta(r){
 const raw=r?.fields?.[META];if(raw===undefined||raw==='')return {ok:true,meta:{v:1}};
 try{if(typeof raw!=='string'||raw.length>8000)throw Error();const m=JSON.parse(raw);
 if(!m||typeof m!=='object'||Array.isArray(m)||m.v!==1)throw Error();
 if(own(m,'domainIds')&&!validIds(m.domainIds,domains,3))throw Error();
 if(own(m,'situationIds')&&!validIds(m.situationIds,tags,5))throw Error();
 if(own(m,'kind')&&!['reminder','skill','principle','strategy','experience'].includes(m.kind))throw Error();
 if(own(m,'source')&&m.source?.mode!=='authored')throw Error();
 return {ok:true,meta:m};}catch{return {ok:false,meta:null,error:compatibility};}
}
export function metadataFields(r,patch){
 const x=getMeta(r);if(!x.ok)throw Error(x.error);
 const fields={...(r?.fields||{}),[META]:JSON.stringify({...x.meta,...patch,v:1})};
 if(Object.keys(fields).length>30||!getMeta({fields}).ok)throw Error('Choose valid tags and keep this item within its limits.');
 return fields;
}
export const localDay=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
export function validReviewDate(value){
 if(value==='')return true;if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const [y,m,d]=value.split('-').map(Number);if(y<1000||y>9999)return false;
 const t=new Date(y,m-1,d);return t.getFullYear()===y&&t.getMonth()===m-1&&t.getDate()===d;
}
const closed=r=>['done','completed','archived'].includes(r.status);
const config=r=>r.sources.some(s=>s.app==='character-config');
export const isReference=r=>!r.deleted&&!closed(r)&&!config(r)&&(r.type==='reference'||(r.type==='note'&&Boolean(r.usefulWhen?.trim())));
const read=storage=>{const x=readWorkspace(storage,{importLegacy:false});if(!x.ok)throw Error(x.error);return x.data;};
const getRecord=(storage,id,revision,eligible)=>{const r=live(read(storage)).find(x=>x.id===id&&eligible(x));if(!r||r.revision!==Number(revision))throw Error('This item changed or is no longer available. Reopen it before saving.');return r;};
const clean=(v,n)=>String(v??'').trim().slice(0,n),lex=(a,b)=>a<b?-1:a>b?1:0;
const last=(r,p)=>((r.events||[]).filter(x=>x.character?.subtype==='reference-use'&&p(x)).map(x=>String(x.at||'')).sort().pop()||'');
export function listReferences(data,{tagId='',query='',domainId=''}={}){
 if(!data)return [];const q=String(query||'').trim().toLowerCase();
 return live(data).filter(isReference).filter(r=>{const x=getMeta(r);if(!x.ok)return !tagId&&!domainId&&!q;const m=x.meta;
 if(tagId&&!(m.situationIds||[]).includes(tagId)||domainId&&!(m.domainIds||[]).includes(domainId))return false;
 return !q||[r.title,r.body,r.usefulWhen,r.fields.strategy,r.fields.limits,...SITUATIONS.filter(t=>(m.situationIds||[]).includes(t.id)).map(t=>t.label)].some(v=>String(v||'').toLowerCase().includes(q));
 }).sort((a,b)=>Number(b.pinned===true)-Number(a.pinned===true)||lex(last(b,x=>x.character.outcome==='helped'&&(!tagId||x.character.situationId===tagId)),last(a,x=>x.character.outcome==='helped'&&(!tagId||x.character.situationId===tagId)))||lex(last(b,()=>true),last(a,()=>true))||lex(a.id,b.id));
}
export function saveReference(storage,{title,body,usefulWhen='',limits='',situationIds=[],domainIds=[],pinned=false}={}){
 const t=clean(title,140),b=clean(body,1200);if(!t||!b)throw Error('Write a short title and something useful to keep.');
 const fields=metadataFields({fields:{limits:clean(limits,800)}},{kind:'reminder',situationIds,domainIds,source:{mode:'authored'}});
 return saveRecord(storage,'reference',{title:t,body:b,usefulWhen:clean(usefulWhen,800),pinned:pinned===true,fields,sources:[{app:'character-reference',id:'authored',title:'Personal reminder',href:'#home/remember'}]});
}
export function setReferenceTags(storage,{id,expectedRevision,situationIds=[],domainIds=[],pinned}={}){
 const r=getRecord(storage,id,expectedRevision,isReference);
 return amendRecord(storage,r.id,{fields:metadataFields(r,{situationIds,domainIds}),...(typeof pinned==='boolean'?{pinned}:{})});
}
export function archiveReference(storage,id,revision){const r=getRecord(storage,id,revision,isReference);if(r.type!=='reference'||!getMeta(r).ok)throw Error('Manage this item from Notepad.');return amendRecord(storage,r.id,{status:'archived'});}
export function recordReferenceUse(storage,{id,expectedRevision,outcome,situationId='',note='',opId}={}){
 const labels={helped:'It helped here',notUseful:'Not useful here',unsure:'Not sure',used:'I used this'};
 if(!own(labels,outcome)||situationId&&!tags.has(situationId))throw Error('Choose a use outcome.');
 const r=live(read(storage)).find(x=>x.id===id&&isReference(x));if(!r||!getMeta(r).ok)throw Error('This item cannot be updated.');
 if(opId&&(r.events||[]).some(x=>x.id===opId&&x.character?.subtype==='reference-use'))return r;
 if(r.revision!==Number(expectedRevision))throw Error('This item changed. Reopen it before saving.');
 const event={id:opId||uid(),at:new Date().toISOString(),kind:'reflection',text:[labels[outcome],clean(note,300)].filter(Boolean).join(' — '),done:false,character:{v:1,subtype:'reference-use',outcome,situationId}};
 return amendRecord(storage,r.id,{events:[...(r.events||[]),event]});
}
const reviewable=r=>!r.deleted&&!closed(r)&&!config(r)&&['practice','chapter','reference','self'].includes(r.type);
export function listDueReviews(data,today=localDay()){
 if(!data||!today||!validReviewDate(today))return {due:[],upcoming:[]};
 const all=live(data).filter(r=>reviewable(r)&&r.dueAt&&validReviewDate(r.dueAt)).sort((a,b)=>lex(a.dueAt,b.dueAt)||lex(a.id,b.id));
 return {due:all.filter(r=>r.dueAt<=today),upcoming:all.filter(r=>r.dueAt>today)};
}
export function setReviewDate(storage,{id,expectedRevision,dueAt}={}){
 if(!validReviewDate(dueAt))throw Error('Choose a valid date, or clear the date.');
 const r=getRecord(storage,id,expectedRevision,reviewable);return r.dueAt===dueAt?r:amendRecord(storage,r.id,{dueAt});
}
export function readCharacterProjection(data,{localDay:day=localDay(),ownerLocked=false}={}){
 return ownerLocked||!data?{references:[],due:[],upcoming:[]}:{references:listReferences(data),...listDueReviews(data,day)};
}
