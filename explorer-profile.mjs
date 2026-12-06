import {readWorkspace,live} from './ns-field-guide-workspace-data.mjs';
export const DOMAINS=['mind','perception','voice','boundaries','heart','identity','regulation','agency','resilience','direction'];
export function discoveriesFor(storage,domain){if(!DOMAINS.includes(domain))return [];const r=readWorkspace(storage,{importLegacy:false});if(!r.ok)throw Error(r.error);return live(r.data).filter(x=>x.sources?.some(s=>s.app==='explorer'&&s.id===domain)).sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)));}
export const GEAR={hat:[['none','No hat'],['trail','Trail hat'],['cap','Soft cap']],scarf:[['none','No scarf'],['sage','Sage scarf'],['gold','Golden scarf'],['blue','Blue scarf']],pack:[['none','No backpack'],['canvas','Canvas backpack'],['moss','Moss backpack']],boots:[['none','No boots'],['brown','Walking boots'],['green','Green boots']]};
export const DEFAULT_GEAR={hat:'trail',scarf:'sage',pack:'canvas',boots:'brown'};
export function cleanGear(raw){return Object.fromEntries(Object.entries(GEAR).map(([k,v])=>[k,v.some(x=>x[0]===raw?.[k])?raw[k]:DEFAULT_GEAR[k]]));}
const colors={sage:'#9fbc72',gold:'#e9bd60',blue:'#86b5c9',canvas:'#cba474',moss:'#8e9d70',brown:'#9a6f47',green:'#67866a'};
export function avatarSVG(raw){const g=cleanGear(raw);return '<svg class="ex-avatar-svg" viewBox="0 0 220 250" role="img" aria-label="Your illustrated Explorer"><ellipse cx="108" cy="232" rx="69" ry="12" fill="#75845e" opacity=".18"/><g stroke="#302c25" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">'+
(g.pack==='none'?'':'<path d="M67 120q-29-4-32 23l-4 43q0 19 26 20l23-6 6-71z" fill="'+colors[g.pack]+'"/><rect x="35" y="102" width="39" height="26" rx="11" fill="#e1c49a"/><path d="M45 114q12-11 18 2q-6 6-10 0" fill="none" stroke-width="2"/>')+
'<path d="M88 117q-20 4-26 27l-7 30q-3 11 10 14 11 2 15-12l3-13-4 50q-2 15 17 16 16 0 17-15l1-21 4 22q2 14 17 14 18 0 15-16l-7-52 6 12q6 12 17 4 8-6 1-20l-10-21q-10-19-31-20Z" fill="#faf6e9"/><path d="M81 143q20 8 66 0l-1 42q-25 8-64 0Z" fill="#e5dac0" stroke-width="2.2"/>'+
(g.pack==='none'?'':'<path d="M83 127q-1 22 31 57" fill="none" stroke="#8b623c" stroke-width="6"/><rect x="105" y="175" width="13" height="10" rx="2" fill="#e9bd60" stroke-width="2"/>')+
'<ellipse cx="112" cy="76" rx="58" ry="54" fill="#fcf8ee"/>'+
(g.hat==='none'?'':g.hat==='trail'?'<path d="M55 56q5-47 56-48 41 0 52 34l13 18q19 7 9 19-19 20-82 8Q38 78 41 66q2-7 14-10Z" fill="#e7cb91"/><path d="M55 56q41 10 108-14l9 15q-58 27-124 12Z" fill="#a87846" stroke-width="2.5"/>':'<path d="M55 57q9-51 55-51 48 1 60 53l-1 12q-53-15-113 1Z" fill="#9db5a0"/>')+
'<ellipse cx="95" cy="81" rx="4.5" ry="8" fill="#302c25" stroke="none"/><ellipse cx="132" cy="82" rx="4.5" ry="8" fill="#302c25" stroke="none"/>'+
(g.scarf==='none'?'':'<path d="M69 118q33 12 83-1l7 15-19 13-29-12-24 16Z" fill="'+colors[g.scarf]+'"/><path d="m139 136 16 22 9-6-10-25" fill="'+colors[g.scarf]+'"/>')+
(g.boots==='none'?'':'<path d="M79 204l35 1-1 13q-1 11-18 12-23 1-23-9Z" fill="'+colors[g.boots]+'"/><path d="m118 204 30-1 7 17q1 10-16 10-19 0-20-13Z" fill="'+colors[g.boots]+'"/>')+'</g></svg>';}

export const FACTOR_GROUPS=['presenting','predisposing','precipitating','perpetuating','protective'];
export function normaliseConnections(input){if(!Array.isArray(input))return [];return input.filter(c=>c&&FACTOR_GROUPS.includes(c.from)&&FACTOR_GROUPS.includes(c.to)&&c.from!==c.to&&['possible','observed'].includes(c.kind)).slice(0,30).map(c=>({id:String(c.id||'').slice(0,80),from:c.from,to:c.to,kind:c.kind,context:String(c.context||'').slice(0,500)}));}
