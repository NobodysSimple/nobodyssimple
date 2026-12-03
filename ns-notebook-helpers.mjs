// Plain text notebook helpers. All markup is escaped before rendering.
export const escapeNote=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=v=>String(v||'').normalize('NFKC').toLowerCase().trim();
export const tagsOf=r=>[...new Set([...(String(r.fields?.tags||'').match(/[\p{L}\p{N}_-]+/gu)||[]),...[...String(r.body||'').matchAll(/(?:^|\s)#([\p{L}\p{N}_-]+)/gu)].map(m=>m[1])].map(norm))];
export const wikiLinks=body=>[...String(body||'').matchAll(/\[\[([^\]\n]+)\]\]/g)].map(m=>{const [title,section]=m[1].split('#');return {title:title.trim(),section:(section||'').trim()};}).filter(x=>x.title);
function jsonField(r,name,fallback){try{return JSON.parse(r?.fields?.[name]||'null')??fallback;}catch{return fallback;}}
export function resolveWiki(records,title,source){const key=norm(title),ref=jsonField(source,'wikiRefs',{})[key];if(ref){const found=records.find(r=>r.id===ref&&r.type!=='notebook');if(found)return found;}const matches=records.filter(r=>r.type!=='notebook'&&norm(r.title)===key);if(matches.length)return matches.length===1?matches[0]:null;const aliases=records.filter(r=>r.type!=='notebook'&&Array.isArray(jsonField(r,'aliases',[]))&&jsonField(r,'aliases',[]).some(a=>norm(a)===key));return aliases.length===1?aliases[0]:null;}
export function linksFor(records,r){return [...new Set([...(r.links||[]),...wikiLinks(r.body).map(x=>resolveWiki(records,x.title,r)?.id).filter(Boolean)])].filter(id=>records.some(x=>x.id===id&&x.id!==r.id));}
export function backlinksFor(records,r){return records.filter(x=>x.id!==r.id&&linksFor(records,x).includes(r.id));}
export function searchNotes(records,query,attachmentIndex={},folderNames={}){
 const tokens=(String(query||'').match(/(?:[^\s"]+:"[^"]*"|"[^"]*"|[^\s"]+)/g)||[]).filter(x=>x.toUpperCase()!=='AND');
 return records.filter(r=>r.type!=='notebook').filter(r=>{
  const attachments=attachmentIndex[r.id]||[];
  const hay=norm([r.title,r.body,r.context,r.usefulWhen,...Object.values(r.fields||{}),...attachments.map(a=>a.name+' '+(a.text||''))].join(' '));
  return tokens.every(raw=>{
   const neg=raw.startsWith('-'),term=neg?raw.slice(1):raw;
   const match=term.match(/^(tag|title|folder|file):(.+)$/i),value=norm((match?match[2]:term).replace(/^"|"$/g,''));
   let ok;if(match?.[1].toLowerCase()==='tag')ok=tagsOf(r).includes(value.replace(/^#/,''));
   else if(match?.[1].toLowerCase()==='title')ok=norm(r.title).includes(value);
   else if(match?.[1].toLowerCase()==='folder')ok=norm(folderNames[r.notebookId]||'').includes(value);
   else if(match?.[1].toLowerCase()==='file')ok=attachments.some(a=>norm(a.name+' '+(a.text||'')).includes(value));
   else ok=hay.includes(value);
   return neg?!ok:ok;
  });
 }).sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)));
}
export function localDay(date=new Date()){return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');}
export function dateFromText(text,now=new Date()){
 const m=String(text).match(/\b(today|tomorrow|yesterday|next\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)|\d{4}-\d{2}-\d{2})\b(?:\s+at\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?)?/i);
 if(!m)return null;let d=new Date(now);const word=m[1].toLowerCase();
 if(word==='tomorrow')d.setDate(d.getDate()+1);else if(word==='yesterday')d.setDate(d.getDate()-1);
 else if(m[2]){const target=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'].indexOf(m[2].toLowerCase());d.setDate(d.getDate()+((target-d.getDay()+7)%7||7));}
 else if(/^\d{4}-/.test(word)){const [y,mo,day]=word.split('-').map(Number);d=new Date(y,mo-1,day);if(localDay(d)!==word)return null;}
 if(m[3]){let h=Number(m[3]),min=Number(m[4]||0),amp=m[5]?.toLowerCase();if(min>59||h>23||amp&&(h<1||h>12))return null;if(amp)h=h%12+(amp==='pm'?12:0);return {date:localDay(d),time:String(h).padStart(2,'0')+':'+String(min).padStart(2,'0'),phrase:m[0]};}
 return {date:localDay(d),time:'',phrase:m[0]};
}
export const TEMPLATES={
 'Blank':'',
 'Lecture notes':'# Lecture notes\n\nDate: '+localDay()+'\nModule:\n\n## Key concepts\n\n## Questions\n\n## Exam relevance\n',
 'Daily journal':'# '+localDay()+'\n\n## What happened\n\n## Thoughts\n\n## Tomorrow\n',
 'Checklist':'# Checklist\n\n- [ ] \n- [ ] \n- [ ] \n',
 'Research article':'# Research article\n\nCitation:\nDOI / URL:\n\n## Research question\n\n## Method\n\n## Findings\n\n## Limitations\n\n## Relevance\n',
 'Meeting':'# Meeting notes\n\nDate: '+localDay()+'\n\n## Discussion\n\n## Decisions\n\n## Actions\n- [ ] \n'
};
const safeURL=s=>{try{const u=new URL(s);return ['https:','http:','mailto:'].includes(u.protocol)?u.href:'';}catch{return '';}};
const slug=s=>norm(s).replace(/[^\p{L}\p{N}\s-]/gu,'').replace(/\s+/g,'-').slice(0,120);
function inline(source,records){
 // Tokenise links and formatting before escaping; do not allow raw HTML.
 const pattern=/(\[\[[^\]\n]+\]\]|\[[^\]\n]+\]\([^\s)]+\)|\x60[^\x60\n]+\x60|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g;
 let out='',at=0;
 for(const m of String(source).matchAll(pattern)){out+=escapeNote(source.slice(at,m.index));at=m.index+m[0].length;const x=m[0];
  if(x.startsWith('[[')){const l=wikiLinks(x)[0],r=l&&resolveWiki(records,l.title);out+=l?'<button type="button" class="nf-wiki" data-nf-wiki="'+escapeNote(l.title)+'" data-section="'+escapeNote(l.section)+'">'+escapeNote(l.title+(l.section?' › '+l.section:''))+(r?'':' ↗')+'</button>':escapeNote(x);}
  else if(x.startsWith('[')){const a=x.match(/^\[(.+)\]\((.+)\)$/),url=safeURL(a?.[2]);out+=url?'<a href="'+escapeNote(url)+'" target="_blank" rel="noopener noreferrer">'+escapeNote(a[1])+'</a>':escapeNote(x);}
  else if(x.startsWith('\x60'))out+='<code>'+escapeNote(x.slice(1,-1))+'</code>';
  else if(x.startsWith('**'))out+='<strong>'+escapeNote(x.slice(2,-2))+'</strong>';
  else out+='<em>'+escapeNote(x.slice(1,-1))+'</em>';
 }
 return out+escapeNote(source.slice(at));
}
export function markdownHTML(body,records=[]){
 const lines=String(body||'').split('\n');let out='',i=0;const headings=new Map();
 while(i<lines.length){
  const l=lines[i],f=l.match(/^\s*\x60{3,}/);
  if(f){const block=[];i++;while(i<lines.length&&!/^\s*\x60{3,}/.test(lines[i]))block.push(lines[i++]);if(i<lines.length)i++;out+='<pre><code>'+escapeNote(block.join('\n'))+'</code></pre>';continue;}
  const h=l.match(/^(#{1,6})\s+(.+)$/);
  if(h){const key=slug(h[2]),n=(headings.get(key)||0)+1;headings.set(key,n);const tag='h'+Math.min(6,h[1].length+1);out+='<'+tag+' data-nf-section="'+escapeNote(key+(n>1?'-'+n:''))+'">'+inline(h[2],records)+'</'+tag+'>';i++;continue;}
  if(l.includes('|')&&i+1<lines.length&&/^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(lines[i+1])){
   const cells=s=>s.trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim());
   const heads=cells(l);out+='<div class="nf-table"><table><thead><tr>'+heads.map(x=>'<th>'+inline(x,records)+'</th>').join('')+'</tr></thead><tbody>';i+=2;
   while(i<lines.length&&lines[i].includes('|')&&lines[i].trim()){out+='<tr>'+cells(lines[i++]).map(x=>'<td>'+inline(x,records)+'</td>').join('')+'</tr>';}out+='</tbody></table></div>';continue;
  }
  const item=l.match(/^\s*[-*]\s+(?:\[([ xX])\]\s*)?(.*)$/);
  if(item){out+='<ul>';while(i<lines.length){const m=lines[i].match(/^\s*[-*]\s+(?:\[([ xX])\]\s*)?(.*)$/);if(!m)break;out+='<li>'+(m[1]!==undefined?'<label><input type="checkbox" data-nf-check="'+i+'" '+(m[1].toLowerCase()==='x'?'checked':'')+'> '+inline(m[2],records)+'</label>':inline(m[2],records))+'</li>';i++;}out+='</ul>';continue;}
  if(l.trim())out+='<p>'+inline(l,records)+'</p>';i++;
 }
 return out||'<p class="nf-muted">Nothing written yet.</p>';
}
export const sectionSlug=slug;
