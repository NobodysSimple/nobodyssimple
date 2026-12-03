import test from 'node:test';
import assert from 'node:assert/strict';
import {readWorkspace,saveRecord,amendRecord,notebookFolders,ensureNotebookFolders,moveNotebookFolder,removeNotebookFolder} from '../../ns-field-guide-workspace-data.mjs';
import {searchNotes,markdownHTML,backlinksFor,dateFromText,resolveWiki} from '../../ns-notebook-helpers.mjs';
import {notebookLeft,notebookRight} from '../../ns-field-guide-notebook.mjs';
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),size:()=>m.size};};
test('notebook overview is editor plus searchable notes, with no dashboard or capture classification',()=>{
 const html=notebookLeft()+notebookRight();
 for(const token of ['data-nf-editor','data-nf-search','data-nf-start','data-nf-notes','data-nf-files','data-nf-template'])assert.ok(html.includes(token),token);
 for(const token of ['Choose a kind of thought','Pick up where you left off','Choose where to go','Quick Access Tools'])assert.ok(!html.includes(token),token);
});
test('folder defaults, nesting, cycle prevention and non-destructive removal',()=>{
 const storage=store();assert.equal(notebookFolders(readWorkspace(storage).data).length,3);assert.equal(storage.size(),0);
 ensureNotebookFolders(storage);
 const note=saveRecord(storage,'note',{title:'A note',notebookId:'folder-vent'});
 moveNotebookFolder(storage,'folder-vent','folder-braindump');
 assert.throws(()=>moveNotebookFolder(storage,'folder-braindump','folder-vent'),/descendant/);
 removeNotebookFolder(storage,'folder-vent');const data=readWorkspace(storage).data;
 assert.equal(data.records.find(r=>r.id===note.id).notebookId,'folder-braindump');
 assert.ok(!notebookFolders(data).some(f=>f.id==='folder-vent'));
 assert.equal(data.records.find(r=>r.id===note.id).history.length,1);
});
test('search combines content, tags, filenames and extracted text',()=>{
 const storage=store(),a=saveRecord(storage,'note',{title:'Research',body:'An interview #psychology',fields:{tags:'dissertation'}});
 const b=saveRecord(storage,'note',{title:'Shopping',body:'Milk'});
 const index={[a.id]:[{name:'paper.pdf',text:'reflexivity'}]};
 assert.deepEqual(searchNotes([a,b],'tag:psychology AND tag:dissertation').map(r=>r.id),[a.id]);
 assert.deepEqual(searchNotes([a,b],'file:reflexivity',index).map(r=>r.id),[a.id]);
 assert.deepEqual(searchNotes([a,b],'"an interview" -milk').map(r=>r.id),[a.id]);
});
test('wiki section links generate backlinks and can survive title changes',()=>{
 const storage=store();const a=saveRecord(storage,'note',{title:'Research',body:'## Method'});const b=saveRecord(storage,'note',{title:'Review',body:'[[Research#Method]]'});
 assert.equal(backlinksFor([a,b],a)[0].id,b.id);
 const renamed=amendRecord(storage,a.id,{title:'New research title',fields:{aliases:JSON.stringify(['Research'])}});
 assert.equal(resolveWiki([renamed,b],'Research').id,a.id);
 assert.equal(backlinksFor([renamed,b],renamed)[0].id,b.id);
});
test('markdown renders headings, checklists, tables and fenced code without raw HTML or dangerous links',()=>{
 const markup=markdownHTML('# Heading\n- [x] Done\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\x60\x60\x60js\n<script>alert(1)</script>\n\x60\x60\x60\n[bad](javascript:alert)');
 assert.match(markup,/<h2/);assert.match(markup,/<input type="checkbox"[^>]*checked/);assert.match(markup,/<table>/);
 assert.match(markup,/<pre><code>/);assert.doesNotMatch(markup,/<script>|href="javascript:/);assert.match(markup,/&lt;script&gt;/);
});
test('relative dates use local calendar days and recognise times',()=>{
 assert.deepEqual(dateFromText('Meet Sam tomorrow at 4pm',new Date(2026,11,3)),{date:'2026-12-04',time:'16:00',phrase:'tomorrow at 4pm'});
 assert.equal(dateFromText('2026-02-30'),null);
});
