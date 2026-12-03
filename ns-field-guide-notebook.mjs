import {readWorkspace,live,saveRecord,amendRecord,deleteRecord,notebookFolders,ensureNotebookFolders,folderPath,moveNotebookFolder,removeNotebookFolder,DRAFT_KEY,exportWorkspace} from './ns-field-guide-workspace-data.mjs';
import {escapeNote as e,tagsOf,wikiLinks,resolveWiki,linksFor,backlinksFor,searchNotes,localDay,dateFromText,TEMPLATES,markdownHTML,sectionSlug} from './ns-notebook-helpers.mjs';
import {allAttachments,addAttachment,removeAttachment,deleteNoteAttachments,setAttachmentText,downloadAttachment,extractAttachmentText} from './ns-notebook-attachments.mjs';
const PREF='ns-notebook-preferences-v1';
const scope=()=>globalThis.window?.nsAccountHistoryScope||'guest';
function scopedStore(){return sessionStorage.getItem('ns-shared-device')==='yes'?sessionStorage:localStorage;}
function prefs(){try{return {...(JSON.parse(scopedStore().getItem(PREF+':'+scope())||'{}')||{}),start:localStorage.getItem(PREF+':start')==='yes'};}catch{return {};}}
function preference(patch){const {start,...rest}=patch;if(start!==undefined)localStorage.setItem(PREF+':start',start?'yes':'no');const {start:ignored,...old}=prefs();if(Object.keys(rest).length)scopedStore().setItem(PREF+':'+scope(),JSON.stringify({...old,...rest}));}
export function notebookStartsFirst(){return prefs().start===true;}
function getDrafts(){try{const v=JSON.parse(localStorage.getItem(DRAFT_KEY)||'{}');return v?.type?{[v.type]:v.values||{}}:v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch{return {};}}
function setDraft(value){const all=getDrafts();if(value)all['notebook-editor']=value;else{delete all['notebook-editor'];delete all['quick-dashboard'];}if(Object.keys(all).length)localStorage.setItem(DRAFT_KEY,JSON.stringify(all));else localStorage.removeItem(DRAFT_KEY);}
const btn=(a,t,extra='')=>'<button type="button" data-nf-action="'+e(a)+'" '+extra+'>'+e(t)+'</button>';
const input=(name,placeholder)=>'<input name="'+e(name)+'" placeholder="'+e(placeholder)+'" aria-label="'+e(placeholder)+'" autocomplete="off">';
export const notebookLeft=()=>'<section class="nf-editor nf-calm" aria-label="Write a note"><header class="nf-heading"><div><p class="ns-guide6-kicker">NOTEBOOK</p><h1>Your Field Guide</h1></div>'+btn('new','＋ New note','class="nf-quiet"')+'</header><form data-nf-editor><div class="nf-title">'+input('title','Title (optional)')+'</div><textarea name="body" maxlength="30000" aria-label="Note contents" placeholder="What is on your mind?"></textarea><div class="nf-preview" data-nf-preview hidden></div><div class="nf-bottom"><button type="submit" class="ns-guide6-primary">Save note</button>'+btn('preview','Preview','aria-pressed="false" class="nf-preview-return" hidden')+'<details class="nf-disclosure nf-editor-options"><summary>More options</summary><div class="nf-options-body"><div class="nf-toolbar"><label class="nf-folder-label">Folder <select name="folder" aria-label="Note folder"></select></label><label>Template <select data-nf-template aria-label="Insert template"><option value="">Choose…</option>'+Object.keys(TEMPLATES).filter(x=>x!=='Blank').map(x=>'<option>'+e(x)+'</option>').join('')+'</select></label></div><div class="nf-meta"><label class="nf-option-label">Tags '+input('tags','e.g. psychology, university')+'</label><div data-nf-date></div></div><div class="nf-option-actions">'+btn('preview','Preview','aria-pressed="false"')+'<label class="nf-file">Attach file<input type="file" multiple accept="image/*,audio/*,.pdf,.txt,.md" data-nf-files></label>'+btn('clip','Save link')+btn('daily','Today’s note')+btn('history','Note history','data-nf-existing hidden')+'</div><div class="nf-option-actions nf-danger-actions">'+btn('discard','Clear draft')+btn('delete','Delete note','data-nf-existing hidden')+'</div><details class="nf-search-help"><summary>Writing tips</summary><p>Use # for a heading, [[Note title]] to link notes, and - [ ] for a checklist. Preview shows your formatted writing.</p></details></div></details></div><p class="nf-status" role="status" data-nf-status>Private draft on this device.</p></form><div data-nf-attachments></div><div data-nf-links></div><div data-nf-history hidden></div></section>';
export const notebookRight=()=>'<section class="nf-library nf-calm" aria-label="Saved notes"><header class="nf-heading"><div><p class="ns-guide6-kicker">YOUR SAVED PAGES</p><h2>Saved notes</h2></div></header><label class="nf-search"><span class="nf-sr">Search notes</span><input type="search" data-nf-search placeholder="Find a note…" autocomplete="off"></label><details class="nf-disclosure nf-library-options"><summary>Filters &amp; tools <span data-nf-filter-label></span></summary><div class="nf-options-body"><div class="nf-filters"><select data-nf-filter aria-label="Filter by folder"></select>'+btn('folder-new','＋ Folder')+'<details class="nf-menu"><summary>Manage folders</summary><div>'+btn('folder-rename','Rename folder')+btn('folder-move','Move folder')+btn('folder-delete','Delete folder')+'<p>Select a folder to manage it. Deleting a folder keeps its notes.</p></div></details></div><div class="nf-saved-searches"><select data-nf-saved-search aria-label="Saved searches" hidden><option value="">Saved searches</option></select>'+btn('save-search','Save search')+btn('delete-search','Remove','hidden')+'</div><div class="nf-option-actions">'+btn('graph','Connections','aria-pressed="false"')+btn('export','Export notes')+'</div><details class="nf-search-help"><summary>Notebook settings &amp; search tips</summary><label class="nf-start"><input type="checkbox" data-nf-start> Open notebook first when I start the app</label><label><input type="checkbox" data-nf-auto-daily> Create today’s note when opening the notebook</label><p>Try <code>tag:psychology AND tag:dissertation</code>, <code>title:lecture</code>, <code>file:method</code>, <code>folder:work</code>, or quoted phrases. Add <code>-word</code> to exclude a term.</p><p>Notes are stored locally and can sync through your existing Saved work collection. Attachments stay on this device.</p><a href="#guide/legacy">Original four collections</a> · <a href="#guide/workspace/reference">Reference cards</a></details></div></details><div class="nf-library-caption"><p data-nf-count class="nf-muted" role="status"></p>'+btn('graph','Back to notes','class="nf-graph-return nf-quiet" hidden')+'</div><div class="nf-notes" data-nf-notes></div><div data-nf-graph hidden></div></section>';
function download(name,value,type='application/json'){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([value],{type}));a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
export function mountNotebook(root,{initialFolder=''}={}){
 const editor=root.querySelector?.('[data-nf-editor]');if(!editor)return ()=>{};
 const controller=new AbortController(),signal=controller.signal;
 const $=sel=>root.querySelector(sel),field=n=>editor.elements.namedItem(n);
 const body=field('body'),title=field('title'),folder=field('folder'),tags=field('tags'),search=$('[data-nf-search]'),filter=$('[data-nf-filter]'),savedSearch=$('[data-nf-saved-search]');
 let currentId='',currentRevision=0,dirty=false,preview=false,graph=false,attachmentList=[],data,filesByNote={},dateOverride=null,dailyDate='',draftTimer=0;
 const say=s=>{$('[data-nf-status]').textContent=s;};
 function reload(){const result=readWorkspace(localStorage);if(!result.ok)throw Error(result.error);data=result.data;return live(data);}
 const records=()=>live(data);
 const notes=()=>records().filter(x=>x.type!=='notebook');
 const folders=()=>notebookFolders(data);
 const selected=()=>notes().find(r=>r.id===currentId);
 const cleanFolder=id=>folders().some(f=>f.id===id)?id:'';
 function folderOptions(select,all=false,value=select.value){
  select.innerHTML='<option value="">'+(all?'All folders':'Unfiled')+'</option>'+(all?'<option value="__unfiled">Unfiled</option>':'')+folders().map(f=>'<option value="'+e(f.id)+'">'+e(folderPath(folders(),f.id))+'</option>').join('');
  select.value=[...select.options].some(x=>x.value===value)?value:'';
 }
 function updateFolderMenus(){folderOptions(folder);folderOptions(filter,true);}
 function savedSearches(){return Array.isArray(prefs().searches)?prefs().searches:[];}
 function updateSearchMenu(){const old=savedSearch.value,items=savedSearches();savedSearch.innerHTML='<option value="">Saved searches</option>'+items.map((s,i)=>'<option value="'+i+'">'+e(s.name)+'</option>').join('');savedSearch.value=old;savedSearch.hidden=!items.length;$('[data-nf-action="delete-search"]').hidden=!items.length;}
 function descendants(id){const ids=new Set([id]);let changed=true;while(changed){changed=false;for(const f of folders())if(ids.has(f.notebookId)&&!ids.has(f.id)){ids.add(f.id);changed=true;}}return ids;}
 function graphHTML(items){
  const nodes=items.slice(0,40),positions=new Map(nodes.map((r,i)=>{const angle=2*Math.PI*i/Math.max(1,nodes.length);return [r.id,{x:260+195*Math.cos(angle),y:210+155*Math.sin(angle)}];}));
  const lines=nodes.flatMap(r=>linksFor(notes(),r).filter(id=>positions.has(id)).map(id=>{const a=positions.get(r.id),b=positions.get(id);return '<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'"/>';}));
  return '<p class="nf-muted">Connections between the first '+nodes.length+' matching notes. Select a note to open it.</p><svg class="nf-graph-svg" viewBox="0 0 520 420" role="img" aria-label="Note connection graph"><g stroke="#b5c3aa" stroke-width="1.5">'+lines.join('')+'</g>'+nodes.map((r,i)=>{const p=positions.get(r.id);return '<g><circle cx="'+p.x+'" cy="'+p.y+'" r="12" fill="#3c6b4b"/><text x="'+p.x+'" y="'+(p.y+4)+'" text-anchor="middle" fill="white" font-size="10">'+(i+1)+'</text></g>';}).join('')+'</svg><div class="nf-graph-list">'+nodes.map((r,i)=>btn('open',(i+1)+'. '+r.title,'data-id="'+e(r.id)+'"')).join('')+'</div>';
 }
 function paintList(){
  const names=Object.fromEntries(folders().map(f=>[f.id,folderPath(folders(),f.id)]));
  const f=filter.value;const indicator=$('[data-nf-filter-label]');if(indicator)indicator.textContent=f?' · '+(filter.selectedOptions[0]?.textContent||''):'';const ids=f&&f!=='__unfiled'?descendants(f):null;
  const list=searchNotes(notes(),search.value,filesByNote,names).filter(r=>f==='__unfiled'?!r.notebookId||!names[r.notebookId]:!ids||ids.has(r.notebookId));
  $('[data-nf-count]').textContent=list.length+' '+(list.length===1?'note':'notes');
  const target=$('[data-nf-notes]');target.hidden=graph;const gr=$('[data-nf-graph]');gr.hidden=!graph;
  if(graph){gr.innerHTML=graphHTML(list);return;}
  target.innerHTML=list.length?list.map(r=>'<button type="button" class="nf-card '+(r.id===currentId?'is-active':'')+'" data-nf-action="open" data-id="'+e(r.id)+'"><span class="nf-card-top"><small>'+e(names[r.notebookId]||'Unfiled')+'</small><small>'+e(new Date(r.updatedAt).toLocaleDateString())+'</small></span><strong>'+e(r.title)+'</strong><span class="nf-card-body">'+e(r.body.slice(0,170)||'No writing yet')+'</span><span class="nf-card-tags">'+tagsOf(r).slice(0,4).map(t=>'#'+e(t)).join(' ')+'</span>'+(filesByNote[r.id]?.length?'<small>📎 '+filesByNote[r.id].length+' attachment(s)</small>':'')+'</button>').join(''):'<p class="nf-empty">'+(search.value?'No notes match this search.':'Nothing saved yet. Write something on the other page, then select Save note.')+'</p>';
 }
 function paintPreview(){if(preview)$('[data-nf-preview]').innerHTML=markdownHTML(body.value,notes());}
 function paintDate(){const d=dateFromText(body.value);$('[data-nf-date]').innerHTML=d?'<button type="button" data-nf-action="date">'+e((dateOverride?.date===d.date?'✓ Linked: ':'Link date: ')+d.date+(d.time?' '+d.time:''))+'</button>':dateOverride?'<small>Linked date: '+e(dateOverride.date)+'</small>':'';if(dateOverride)$('[data-nf-date]').insertAdjacentHTML('beforeend',btn('open-date','Open date note')+btn('clear-date','Remove date'));}
 function paintLinks(){
  const r=selected(),links=wikiLinks(body.value),out=links.map(x=>{const match=resolveWiki(notes(),x.title,r);return '<button type="button" class="nf-wiki" data-nf-wiki="'+e(x.title)+'" data-section="'+e(x.section)+'">'+e(x.title+(x.section?' › '+x.section:''))+(match?'':' (create or resolve)')+'</button>';});
  if(r)for(const id of linksFor(notes(),r)){const x=notes().find(n=>n.id===id);if(x&&!links.some(l=>resolveWiki(notes(),l.title,r)?.id===id))out.push(btn('open',x.title,'data-id="'+e(id)+'"'));}
  const back=r?backlinksFor(notes(),r):[];
  $('[data-nf-links]').innerHTML=(out.length||back.length)?'<details class="nf-link-panel" open><summary>Note connections</summary><p>Links from this note</p><div class="nf-link-list">'+(out.join('')||'<small>None yet</small>')+'</div><p>Backlinks · '+back.length+'</p><div class="nf-link-list">'+back.map(x=>btn('open',x.title,'data-id="'+e(x.id)+'"')).join('')+'</div></details>':'';
 }
 function paintFiles(){
  const list=filesByNote[currentId]||[];
  $('[data-nf-attachments]').innerHTML=list.length?'<details class="nf-link-panel" open><summary>Attachments · '+list.length+'</summary>'+list.map(a=>'<div class="nf-attachment"><span>'+e(a.name)+'<small> '+Math.ceil(a.size/1024)+' KB'+(a.text?' · searchable':'')+'</small></span><div>'+btn('file-download','Open / download','data-id="'+e(a.id)+'"')+(/^image\//.test(a.type)||a.type==='application/pdf'||/\.(pdf|png|jpg|jpeg|webp)$/i.test(a.name)?btn('file-index','Index text','data-id="'+e(a.id)+'"'):'')+btn('file-text','Edit index','data-id="'+e(a.id)+'"')+btn('file-delete','Remove','data-id="'+e(a.id)+'"')+'</div></div>').join('')+'</details>':'';
 }
 async function refreshFiles(){try{attachmentList=await allAttachments();if(signal.aborted)return;filesByNote={};for(const a of attachmentList)(filesByNote[a.noteId]??=[]).push(a);paintFiles();paintList();}catch{if(!signal.aborted)say('Attachment storage is unavailable in this browser. Your notes are still available.');}}
 function persistDraft(){clearTimeout(draftTimer);if(!dirty||globalThis.window?.nsAccountPreferences?.saveDrafts===false)return;try{setDraft({id:currentId,revision:currentRevision,title:title.value,body:body.value,tags:tags.value,folder:folder.value,date:dateOverride,dailyDate});say('Draft saved on this device.');}catch{say('Draft could not be stored. Save or copy your writing before leaving.');}}
 function changed(){dirty=true;clearTimeout(draftTimer);draftTimer=setTimeout(persistDraft,180);paintPreview();paintDate();paintLinks();}
 function confirmLeave(){if(!dirty)return true;if(!confirm('You have unsaved changes. Save them now? Cancel keeps you on this note.'))return false;try{save();return true;}catch(err){say(err.message);return false;}}
 function loadNote(r=null,{focus=true,section=''}={}){
  clearTimeout(draftTimer);dirty=false;currentId=r?.id||'';currentRevision=r?.revision||0;dailyDate=r?.fields?.dailyDate||'';
  title.value=r?.title||'';body.value=r?.body||'';tags.value=r?.fields?.tags||'';folder.value=cleanFolder(r?.notebookId||(!r&&filter.value!=='__unfiled'?filter.value:''));
  dateOverride=r?.dueAt?{date:r.dueAt,time:r.fields?.noteTime||''}:null;
  root.querySelectorAll('[data-nf-existing]').forEach(el=>el.hidden=!r);
  $('[data-nf-history]').hidden=true;paintPreview();paintDate();paintLinks();paintFiles();paintList();
  say(r?'Saved note · revision '+r.revision:'Private draft on this device.');
  if(section){setPreview(true);const wanted=sectionSlug(section);[...$('[data-nf-preview]').querySelectorAll('[data-nf-section]')].find(x=>x.dataset.nfSection===wanted)?.scrollIntoView({block:'start'});}
  else if(focus)body.focus({preventScroll:true});
 }
 function setPreview(value){preview=value;body.hidden=value;$('[data-nf-preview]').hidden=!value;root.querySelectorAll('[data-nf-action="preview"]').forEach(b=>{b.setAttribute('aria-pressed',String(value));b.textContent=value?'Back to writing':'Preview';if(b.classList.contains('nf-preview-return'))b.hidden=!value;});paintPreview();}
 function save(){
  if(!title.value.trim()&&!body.value.trim())throw Error('Write a title or a thought before saving.');
  reload();const old=selected();
  if(currentId&&(!old||old.revision!==currentRevision))throw Error('This note changed elsewhere. Your draft is still here; copy it to a new note before editing the newer version.');
  ensureNotebookFolders(localStorage);reload();
  const nextTitle=title.value.trim().slice(0,140)||body.value.split('\n').find(x=>x.trim())?.replace(/^#+\s*/,'').slice(0,140)||'Untitled';
  let aliases=[];try{aliases=JSON.parse(old?.fields?.aliases||'[]');if(!Array.isArray(aliases))aliases=[];}catch{}
  if(old&&old.title!==nextTitle)aliases=[...new Set([...aliases,old.title])].slice(-20);
  const refs=Object.create(null);for(const w of wikiLinks(body.value).slice(0,35)){const match=resolveWiki(notes(),w.title,old);if(match)refs[w.title.normalize('NFKC').toLowerCase().trim()]=match.id;}
  const fields={...(old?.fields||{}),tags:tags.value.slice(0,800),dailyDate:dailyDate||'',noteTime:dateOverride?.time||'',aliases:JSON.stringify(aliases),wikiRefs:JSON.stringify(refs)};
  const patch={title:nextTitle,body:body.value,notebookId:cleanFolder(folder.value),fields,dueAt:dateOverride?.date||''};
  const r=old?amendRecord(localStorage,old.id,patch):saveRecord(localStorage,'note',patch);
  dirty=false;setDraft(null);reload();updateFolderMenus();loadNote(r,{focus:false});say('Saved · '+r.title);return r;
 }
 function daily({auto=false,day=localDay()}={}){
  reload();let r=notes().find(n=>n.fields?.dailyDate===day);
  if(!r){if(auto&&dirty)return;ensureNotebookFolders(localStorage);r=saveRecord(localStorage,'note',{title:day,body:'# '+day+'\n\n',fields:{dailyDate:day,tags:'daily'}});reload();}
  if(!auto||!dirty)loadNote(r,{focus:!auto});
 }
 function newNote(){if(!confirmLeave())return;setDraft(null);setPreview(false);loadNote();}
 function openNote(id,section=''){if(id===currentId&&section){setPreview(true);[...$('[data-nf-preview]').querySelectorAll('[data-nf-section]')].find(x=>x.dataset.nfSection===sectionSlug(section))?.scrollIntoView({block:'start'});return;}
  if(id===currentId)return;if(!confirmLeave())return;reload();const r=notes().find(n=>n.id===id);if(!r){say('This note is unavailable.');return;}setDraft(null);loadNote(r,{section});}
 function folderAction(a){
  reload();const id=filter.value,f=folders().find(x=>x.id===id);
  if(a==='folder-new'){const name=prompt('New folder name:');if(!name?.trim())return;ensureNotebookFolders(localStorage);const r=saveRecord(localStorage,'notebook',{title:name.trim(),notebookId:f?.id||''});reload();updateFolderMenus();filter.value=r.id;folder.value=r.id;if(dirty)changed();paintList();return;}
  if(!f)throw Error('Select a specific folder first.');
  if(a==='folder-rename'){const name=prompt('Rename folder:',f.title);if(!name?.trim())return;ensureNotebookFolders(localStorage);amendRecord(localStorage,id,{title:name.trim().slice(0,140)});}
  if(a==='folder-move'){
   const possible=folders().filter(x=>!descendants(id).has(x.id));
   const dialog=document.createElement('dialog');dialog.className='nf-folder-dialog';
   dialog.innerHTML='<form method="dialog"><h3>Move '+e(f.title)+'</h3><label>Move into <select name="parent"><option value="">Top level</option>'+possible.map(x=>'<option value="'+e(x.id)+'">'+e(folderPath(folders(),x.id))+'</option>').join('')+'</select></label><button value="move">Move folder</button><button value="cancel">Cancel</button></form>';
   root.append(dialog);dialog.querySelector('select').value=f.notebookId||'';dialog.addEventListener('close',()=>{try{if(dialog.returnValue==='move'){moveNotebookFolder(localStorage,id,dialog.querySelector('select').value);reload();updateFolderMenus();paintList();}}catch(err){say(err.message);}finally{dialog.remove();}},{once:true});dialog.showModal();return;
  }
  if(a==='folder-delete'){if(!confirm('Delete folder "'+f.title+'"? Notes and subfolders will move to its parent, not be deleted.'))return;removeNotebookFolder(localStorage,id);}
  reload();updateFolderMenus();paintList();
 }
 async function attach(files){
  if(!files.length)return;if(sessionStorage.getItem('ns-shared-device')==='yes')throw Error('Persistent attachments are disabled on shared devices.');let r=selected();if(!r||dirty)r=save();
  say('Adding files locally…');for(const file of files){await addAttachment(r.id,file);}await refreshFiles();if(!signal.aborted)say('Attachments saved on this device. Use Index text to make a PDF or image searchable.');
 }
 function paintHistory(){
  const r=selected(),box=$('[data-nf-history]');box.hidden=!box.hidden;if(box.hidden)return;
  box.innerHTML='<h3>Earlier versions</h3>'+(r?.history?.length?r.history.slice().reverse().map(h=>'<details><summary>Revision '+h.revision+' · '+e(new Date(h.at).toLocaleString())+'</summary><p>'+e(h.snapshot.title)+'</p><pre>'+e(h.snapshot.body)+'</pre>'+btn('restore','Restore this version','data-revision="'+h.revision+'"')+'</details>').join(''):'<p>No earlier saved versions yet.</p>');
 }
 reload();updateFolderMenus();filter.value=initialFolder;updateSearchMenu();$('[data-nf-start]').checked=notebookStartsFirst();$('[data-nf-auto-daily]').checked=prefs().autoDaily===true;
 const draft=getDrafts()['notebook-editor']||getDrafts()['quick-dashboard'];loadNote(null,{focus:false});
 if(draft&&(draft.body||draft.title)){currentId=draft.id||'';currentRevision=draft.revision||0;title.value=draft.title||'';body.value=draft.body||'';tags.value=draft.tags||'';folder.value=cleanFolder(draft.folder);dateOverride=draft.date||null;dailyDate=draft.dailyDate||'';dirty=true;root.querySelectorAll('[data-nf-existing]').forEach(el=>el.hidden=!currentId);paintDate();paintLinks();say('Restored your unsaved draft.');}
 else if(prefs().autoDaily)try{daily({auto:true});}catch(err){say(err.message);}
 paintList();void refreshFiles();
 editor.addEventListener('submit',ev=>{ev.preventDefault();try{save();}catch(err){say(err.message);}},{signal});
 editor.addEventListener('input',ev=>{if(ev.target===body||ev.target===title||ev.target===tags)changed();},{signal});
 folder.addEventListener('change',changed,{signal});
 search.addEventListener('input',paintList,{signal});filter.addEventListener('change',paintList,{signal});
 savedSearch.addEventListener('change',()=>{const s=savedSearch.value===''?null:savedSearches()[Number(savedSearch.value)];if(s){search.value=s.query;filter.value=s.folder||'';paintList();}},{signal});
 $('[data-nf-start]').addEventListener('change',ev=>{try{preference({start:ev.target.checked});}catch(err){say(err.message);}},{signal});
 $('[data-nf-auto-daily]').addEventListener('change',ev=>{try{preference({autoDaily:ev.target.checked});if(ev.target.checked&&!dirty)daily({auto:true});}catch(err){say(err.message);}},{signal});
 $('[data-nf-template]').addEventListener('change',ev=>{const key=ev.target.value;if(!key)return;const template=TEMPLATES[key];if(template){body.value+=(body.value?'\n\n':'')+template;setPreview(false);changed();body.focus();}ev.target.value='';},{signal});
 $('[data-nf-files]').addEventListener('change',ev=>{void attach([...ev.target.files]).catch(err=>say(err.message));ev.target.value='';},{signal});
 editor.addEventListener('dragover',ev=>{if(ev.dataTransfer.types.includes('Files'))ev.preventDefault();},{signal});
 editor.addEventListener('drop',ev=>{if(ev.dataTransfer.files.length){ev.preventDefault();void attach([...ev.dataTransfer.files]).catch(err=>say(err.message));}},{signal});
 root.addEventListener('change',ev=>{const el=ev.target.closest('[data-nf-check]');if(!el)return;const lines=body.value.split('\n'),n=Number(el.dataset.nfCheck);if(lines[n]){lines[n]=lines[n].replace(/^(\s*[-*]\s+\[)[ xX](\])/,'$1'+(el.checked?'x':' ')+'$2');body.value=lines.join('\n');changed();}},{signal});
 root.addEventListener('click',async ev=>{
  const wiki=ev.target.closest('[data-nf-wiki]'),b=ev.target.closest('[data-nf-action]');if(!wiki&&!b)return;
  try{
   if(wiki){const name=wiki.dataset.nfWiki,match=resolveWiki(notes(),name,selected());if(match){openNote(match.id,wiki.dataset.section);return;}const duplicates=notes().filter(r=>r.title.toLowerCase()===name.toLowerCase());if(duplicates.length){search.value='title:"'+name+'"';paintList();say('More than one note has that title. Choose the intended note.');return;}if(confirm('Create the linked note "'+name+'"?')&&confirmLeave()){const r=saveRecord(localStorage,'note',{title:name});reload();loadNote(r);}return;}
   const a=b.dataset.nfAction,id=b.dataset.id;
   if(a==='open'){openNote(id);return;}
   if(a==='new'){newNote();return;}
   if(a==='discard'){if(dirty&&confirm('Discard the unsaved draft? Saved notes will not change.')){dirty=false;setDraft(null);reload();loadNote(selected()||null);}return;}
   if(a==='daily'){if(confirmLeave()){setDraft(null);daily();}return;}
   if(a==='preview'){setPreview(!preview);return;}
   if(a==='date'){dateOverride=dateFromText(body.value);changed();return;}
   if(a==='clear-date'){dateOverride=null;changed();return;}
   if(a==='open-date'){const day=dateOverride?.date;if(day&&confirmLeave()){setDraft(null);daily({day});}return;}
   if(a.startsWith('folder-')){folderAction(a);return;}
   if(a==='graph'){graph=!graph;root.querySelectorAll('[data-nf-action="graph"]').forEach(el=>{el.setAttribute('aria-pressed',String(graph));if(el.classList.contains('nf-graph-return'))el.hidden=!graph;else el.textContent=graph?'Back to notes':'Connections';});paintList();return;}
   if(a==='save-search'){if(!search.value.trim()&&!filter.value)throw Error('Enter a search or choose a folder first.');const name=prompt('Name this saved search:',search.value||'Folder view');if(name?.trim()){preference({searches:[...savedSearches(),{name:name.trim().slice(0,100),query:search.value,folder:filter.value}].slice(-50)});updateSearchMenu();}return;}
   if(a==='delete-search'){if(savedSearch.value!==''){preference({searches:savedSearches().filter((_,i)=>i!==Number(savedSearch.value))});updateSearchMenu();}return;}
   if(a==='history'){paintHistory();return;}
   if(a==='restore'){if(!confirmLeave())return;reload();const r=selected(),h=r?.history.find(x=>String(x.revision)===b.dataset.revision);if(h&&confirm('Restore this version as a new revision?')){const s=h.snapshot;const updated=amendRecord(localStorage,r.id,{title:s.title,body:s.body,fields:s.fields,notebookId:cleanFolder(s.notebookId),dueAt:s.dueAt});reload();loadNote(updated);}return;}
   if(a==='delete'){const r=selected();if(r&&confirm('Permanently delete this note and its history?')){deleteRecord(localStorage,r.id);try{await deleteNoteAttachments(r.id);}catch{}if(signal.aborted)return;dirty=false;setDraft(null);reload();loadNote(null);await refreshFiles();}return;}
   if(a==='export'){download('field-guide-notes.json',exportWorkspace(localStorage));return;}
   if(a==='clip'){const url=prompt('Paste a web address to clip:');if(!url)return;let u;try{u=new URL(url);}catch{throw Error('Use a valid web address.');}if(!['https:','http:'].includes(u.protocol))throw Error('Use an HTTP or HTTPS address.');const name=prompt('Article title:',u.hostname)||u.hostname;body.value+=(body.value?'\n\n':'')+'['+name.replace(/[\[\]]/g,'')+']('+u.href+')\n';if(!title.value)title.value=name;changed();return;}
   if(a.startsWith('file-')){const file=attachmentList.find(x=>x.id===id&&x.noteId===currentId);if(!file)return;
    if(a==='file-download')downloadAttachment(file);
    if(a==='file-delete'&&confirm('Remove this attachment from this device?')){await removeAttachment(id);await refreshFiles();}
    if(a==='file-text'){const text=prompt('Searchable attachment text:',file.text||'');if(text!==null){await setAttachmentText(id,text);await refreshFiles();}}
    if(a==='file-index'&&confirm('Index this PDF/image on your device? The first use may download OCR and PDF libraries from public CDNs. Files are processed in the browser.')){b.disabled=true;say('Extracting text locally…');try{const text=await extractAttachmentText(file);await setAttachmentText(id,text);await refreshFiles();if(!signal.aborted)say(text?'Text indexed and searchable.':'No text recognised. You can add searchable text manually.');}finally{b.disabled=false;}}
   }
  }catch(err){if(!signal.aborted)say(err.message||'This action could not be completed.');}
 },{signal});
 return ()=>{persistDraft();controller.abort();clearTimeout(draftTimer);};
}

/** Explicit one-click clipping for published articles on this site. */
export function attachPublishedClip(root,post,getAccount){
 const h=root.querySelector('article h1');if(!h||getAccount()?.locked)return;
 const control=document.createElement('button');control.type='button';control.className='button small secondary';control.textContent='＋ Clip to Field Guide';control.style.margin='6px 0';h.after(control);
 control.addEventListener('click',()=>{
  try{if(getAccount()?.locked)throw Error('Unlock your saved work first.');
   const url=new URL(location.href);url.hash='#post/'+encodeURIComponent(post.id);
   const article=root.querySelector('.article-body');
   const content=(article?.innerText||post.excerpt||post.intro||'').trim();
   const result=readWorkspace(localStorage);if(!result.ok)throw Error(result.error);
   const duplicate=live(result.data).some(r=>r.sources?.some(s=>s.app==='blog'&&s.id===post.id));
   if(duplicate){control.textContent='✓ Already clipped';return;}
   saveRecord(localStorage,'note',{title:post.title,body:('[Original article]('+url.href+')\n\n'+content).slice(0,30000),fields:{tags:'article'},sources:[{app:'blog',id:post.id,title:post.title,href:'#post/'+post.id}]});
   control.textContent='✓ Clipped to Field Guide';
  }catch(err){control.textContent=err.message||'Could not clip this article.';}
 });
}
