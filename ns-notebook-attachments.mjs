// Attachments are browser-local IndexedDB blobs; only note IDs and extracted text are indexed.
const DB='ns-field-guide-attachments-v1',STORE='files';
const MAX_FILE=25*1024*1024,MAX_TOTAL=150*1024*1024;
let dbPromise;
function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>req.result.createObjectStore(STORE,{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});return dbPromise;}
async function tx(mode,op){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction(STORE,mode),r=op(t.objectStore(STORE));t.oncomplete=()=>resolve(r.result);t.onabort=t.onerror=()=>reject(t.error||Error('Attachment storage unavailable.'));});}
const owner=()=>globalThis.window?.nsAccountHistoryScope||'guest';
const shared=()=>sessionStorage.getItem('ns-shared-device')==='yes';
export async function allAttachments(){if(shared())return [];return (await tx('readonly',s=>s.getAll())).filter(r=>r.owner===owner());}
export async function addAttachment(noteId,file){
 if(shared())throw Error('Persistent attachments are disabled on shared devices.');
 if(!noteId||!file||file.size>MAX_FILE)throw Error('Choose a saved note and a file under 25 MB.');
 if(!/^(image\/|audio\/|application\/pdf$|text\/)/i.test(file.type)&&!/\.(pdf|png|jpe?g|webp|gif|bmp|tiff?|heic|wav|mp3|m4a|ogg|txt|md)$/i.test(file.name))throw Error('Choose a PDF, image, audio or text file.');
 const existing=await allAttachments();if(existing.reduce((n,x)=>n+x.size,0)+file.size>MAX_TOTAL)throw Error('Attachment storage limit reached. Download and remove unused files first.');
 const text=file.type.startsWith('text/')||/\.(txt|md)$/i.test(file.name)?(await file.text()).slice(0,200000):'';
 const record={id:crypto.randomUUID(),owner:owner(),noteId,name:file.name.slice(0,200),type:file.type,size:file.size,blob:file,text};
 await tx('readwrite',s=>s.put(record));return record;
}
export async function removeAttachment(id){const r=await tx('readonly',s=>s.get(id));if(!r||r.owner!==owner()||shared())throw Error('Attachment unavailable.');return tx('readwrite',s=>s.delete(id));}
export async function deleteNoteAttachments(noteId){for(const x of await allAttachments())if(x.noteId===noteId)await removeAttachment(x.id);}
export async function setAttachmentText(id,text){const r=await tx('readonly',s=>s.get(id));if(!r||r.owner!==owner()||shared())throw Error('Attachment no longer available.');await tx('readwrite',s=>s.put({...r,text:String(text||'').slice(0,200000)}));}
export function downloadAttachment(r){const a=document.createElement('a'),url=URL.createObjectURL(r.blob);a.href=url;a.download=r.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);}
export function extractAttachmentText(r){
 // Prefer the browser's local detector where available. Otherwise, an isolated
 // opaque-origin frame loads pinned OCR/PDF libraries only after user consent.
 if(r.type.startsWith('image/')&&typeof globalThis.TextDetector==='function')return (async()=>{const bitmap=await createImageBitmap(r.blob);try{return (await new TextDetector().detect(bitmap)).map(x=>x.rawValue).join('\n');}finally{bitmap.close();}})();
 return new Promise((resolve,reject)=>{
  const frame=document.createElement('iframe');frame.hidden=true;frame.sandbox='allow-scripts';frame.src='ns-notebook-indexer.html';
  const token=crypto.randomUUID();let timer;
  const done=(err,result)=>{clearTimeout(timer);window.removeEventListener('message',receive);frame.remove();err?reject(Error(err)):resolve(result);};
  const receive=ev=>{if(ev.source!==frame.contentWindow||ev.data?.token!==token)return;if(ev.data.error)done(ev.data.error);else if(typeof ev.data.text==='string')done(null,ev.data.text);};
  window.addEventListener('message',receive);
  frame.onload=()=>frame.contentWindow.postMessage({token,file:r.blob,type:r.type,name:r.name},'*');
  frame.onerror=()=>done('The indexing engine could not load.');
  timer=setTimeout(()=>done('Indexing timed out. Try a smaller document or paste its text manually.'),180000);
  document.body.append(frame);
 });
}
