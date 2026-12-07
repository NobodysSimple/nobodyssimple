// Home shortcuts store only route metadata, not journal responses.
const KEY='ns-home-quick-tools-v1';
const DEFAULT={route:'#urge-pause',kind:'page',target:'',label:'Urge Pause'};
const ROUTES=new Set('urge-pause tool play guided steady-tool need route-tool route-activity route-topic route-atlas workbook workbook-topic problem post compass questions navigator stim-space wisbody personality big-five systems questionnaires lifestyle learn'.split(' '));
const ATTR={mood:'data-mood-open',judge:'data-nj-open',widget:'data-wb-widget',mount:'data-wb-mount-lane',pick:'data-pick-card',game:'data-game-open',homework:'data-learn-homework'};
const label=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,110);
export function normalizeShortcut(x){
 if(!x||typeof x.route!=='string'||!/^#[a-z0-9-]+(?:\/[a-z0-9_%.-]+)*$/i.test(x.route)||!ROUTES.has(x.route.slice(1).split('/')[0]))return null;
 const kind=x.kind||'page',target=String(x.target||'');
 if(x.route.startsWith('#learn')&&(!/^#learn\/lesson\/[a-z0-9-]+\/[a-z0-9-]+$/i.test(x.route)||kind!=='homework'))return null;
 if(kind==='homework'&&!x.route.startsWith('#learn/lesson/'))return null;
 if(kind!=='page'&&(!Object.hasOwn(ATTR,kind)||! /^[a-z0-9_-]{1,100}$/i.test(target)))return null;
 if(!label(x.label))return null;
 return {route:x.route,kind,target:kind==='page'?'':target,label:label(x.label)};
}
export const shortcutId=x=>[x.route,x.kind,x.target].join('|');
function unique(items,max){const seen=new Set();return (Array.isArray(items)?items:[]).map(normalizeShortcut).filter(x=>x&&!seen.has(shortcutId(x))&&seen.add(shortcutId(x))).slice(0,max);}
export function readQuickTools(storage){
 try{const raw=storage.getItem(KEY);if(raw===null)return {pins:[DEFAULT],recents:[],track:true};const d=JSON.parse(raw);return {pins:unique(d.pins,100),recents:unique(d.recents,12),track:d.track!==false};}catch{return {pins:[DEFAULT],recents:[],track:true};}
}
export function toggleQuickPin(d,item){const x=normalizeShortcut(item);if(!x)return d;const id=shortcutId(x);return {...d,pins:d.pins.some(p=>shortcutId(p)===id)?d.pins.filter(p=>shortcutId(p)!==id):unique([...d.pins,x],100)};}
export function recordQuickRecent(d,item){return d.track?{...d,recents:unique([item,...d.recents],12)}:d;}
function read(){return readQuickTools(localStorage);}
function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));return true;}catch{return false;}}
let pending=null,controller=null,observer=null;
export function openQuickShortcut(item){const x=normalizeShortcut(item);if(!x)return false;pending=x.kind==='page'?null:x;location.hash=x.route;return true;}
export function cleanupQuickToolsPage(){controller?.abort();observer?.disconnect();controller=null;observer=null;}
function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;}
function button(text,cls,fn){const b=node('button',cls,text);b.type='button';b.addEventListener('click',fn);return b;}
function status(root,msg){let el=root.querySelector('[data-qt-status]');if(!el){el=node('span','ns-qt-status');el.dataset.qtStatus='';el.setAttribute('role','status');root.append(el);}el.textContent=msg;}
const icon=x=>x.route==='#urge-pause'?'⌁':x.kind!=='page'?'✎':x.route.startsWith('#post/')?'▤':'✧';
export function mountQuickToolsHome(root,getAccount,{maxPins=100,collapseRecents=false,showBrowse=true,onPaint=null}={}){
 const host=root.querySelector('[data-ns-quick-tools-home]');if(!host)return;
 if(getAccount()?.locked){host.replaceChildren();return;}
 function paint(){
  const d=read();host.replaceChildren();const panel=node('section','ns-qt-panel');panel.setAttribute('aria-label','Quick tools and recent activity');host.append(panel);
  function strip(title,items,pinned){
   const row=node('div','ns-qt-row'),track=node('div','ns-qt-track');track.tabIndex=0;track.setAttribute('aria-label',title+'; scroll for more');row.append(node('h2','ns-qt-label',title),track);panel.append(row);
   for(const x of items){
    const chip=node('span','ns-qt-chip'),a=node('a','ns-qt-link');a.href=x.route;a.title=x.label;const ico=node('span','ns-qt-icon',icon(x));ico.setAttribute('aria-hidden','true');a.append(ico,node('span','ns-qt-name',x.label));
    a.addEventListener('click',ev=>{if(ev.button===0&&!ev.ctrlKey&&!ev.metaKey&&!ev.shiftKey&&!ev.altKey)pending=x.kind==='page'?null:x;});chip.append(a);
    if(pinned){const b=button('×','ns-qt-remove',()=>{if(!getAccount()?.locked&&save(toggleQuickPin(read(),x)))paint();});b.setAttribute('aria-label','Unpin '+x.label);chip.append(b);}
    track.append(chip);
   }
   if(!items.length)track.append(node('span','ns-qt-empty',pinned?'Pin tools as you discover them.':d.track?'Tools you open appear here.':'History paused.'));
   if(pinned){if(showBrowse){const a=node('a','ns-qt-browse','+ Find tools');a.href='#inventory/tools';track.append(a);}}
   else{const details=node('details','ns-qt-settings'),s=node('summary','','⋯'),menu=node('div','ns-qt-menu');s.setAttribute('aria-label','Recent history options');details.append(s,menu);menu.append(button('Clear recents','',()=>{if(!getAccount()?.locked&&save({...read(),recents:[]}))paint();}),button(d.track?'Pause recents':'Enable recents','',()=>{const x=read();if(!getAccount()?.locked&&save({...x,track:!x.track,recents:[]}))paint();}));row.append(details);}
  }
  const visiblePins=d.pins.slice(0,maxPins),pinIds=new Set(visiblePins.map(shortcutId)),recents=d.recents.filter(x=>!pinIds.has(shortcutId(x)));strip('Quick tools',visiblePins,true);if(d.pins.length>maxPins){const a=node('a','ns-qt-browse','See all saved tools');a.href='#inventory';panel.append(a);}if(collapseRecents){const details=node('details','ns-qt-collapsed');details.append(node('summary','','Recent activity'));panel.append(details);strip('Recents',recents,false);details.append(panel.lastElementChild);}else strip('Recents',recents,false);if(typeof onPaint==='function')onPaint(d);
 }
 paint();
}
function getLabel(el){return label(el.querySelector('strong,h2,h3,h4')?.textContent||el.textContent);}
export function attachQuickToolsPage(root,route,getAccount){
 const desired=pending;pending=null;if(getAccount()?.locked)return;
 const name=route.slice(1).split('/')[0];if(!ROUTES.has(name)||name==='learn'&&!route.startsWith('#learn/lesson/'))return;
 controller=new AbortController();const signal=controller.signal,active=()=>!getAccount()?.locked;
 const record=x=>{if(x&&active()){const d=read();if(d.track)save(recordQuickRecent(d,x));}};
 const make=(kind,target,title)=>normalizeShortcut({route,kind,target,label:title});
 const title=root.querySelector('h1,#interactive-title')||root.querySelector('h2');
 const page=name==='learn'?null:make('page','',route==='#urge-pause'?'Urge Pause':title?.textContent);
 function pin(x){
  const b=button('','ns-qt-pin',()=>{if(active()&&save(toggleQuickPin(read(),x)))refresh();else status(root,'Could not save shortcut.');});
  function refresh(){const on=read().pins.some(p=>shortcutId(p)===shortcutId(x));b.textContent=on?'✓ Pinned':'＋ Pin to Home';b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'Unpin ':'Pin to Home: ')+x.label);}
  b.dataset.qtPin=shortcutId(x);refresh();return b;
 }
 function add(el,x,inside=false){if(!x||!el?.parentElement)return;const parent=inside?el:el.parentElement;if([...parent.children].some(n=>n.dataset?.qtPin===shortcutId(x)))return;if(inside)el.append(pin(x));else el.after(pin(x));}
 if(page){add(title,page);if(!['problem','workbook','workbook-topic','route-topic','route-atlas'].includes(name))record(page);}
 function item(el,kind){return make(kind,el.getAttribute(ATTR[kind]),kind==='widget'?getLabel(el.querySelector('.ns-wb-tool-head')||el):kind==='game'?getLabel(el.closest('[data-game-card]')||el):kind==='mount'?label(el.textContent).replace(/^Load the /,'').replace(/ tool here$/,''):getLabel(el));}
 let openHomework=desired?.route===route&&desired.kind==='homework'?desired:null;
 function decorate(){
  if(signal.aborted||!active())return;
  for(const [kind,attr] of Object.entries(ATTR))for(const el of root.querySelectorAll('['+attr+']')){
   if(kind==='homework'){const x=make(kind,el.dataset.learnHomework,el.querySelector('h3')?.textContent);add(el.querySelector('h3'),x);if(openHomework&&x&&shortcutId(x)===shortcutId(openHomework)){openHomework=null;el.scrollIntoView({block:'start'});el.querySelector('textarea,input')?.focus({preventScroll:true});record(x);}continue;}
   if(kind==='judge'&&!el.closest('.ns-judge-choices'))continue;
   if(kind==='game'&&!el.closest('[data-game-card]'))continue;
   if(kind==='widget'&&el.getAttribute(attr)==='safety')continue;
   const x=item(el,kind);if(kind==='pick')add(el.querySelector('h3'),x);else if(kind==='widget')add(el.querySelector('.ns-wb-tool-head'),x,true);else add(el,x);
  }
  for(const el of root.querySelectorAll('[data-pick-full-tool]')){
   const id=el.getAttribute('data-pick-full-tool');
   const title=label(id.replace(/-/g,' ').replace(/^./,c=>c.toUpperCase()));
   add(el,normalizeShortcut({route:'#tool/'+id,kind:'page',label:title}));
  }
 }
 decorate();observer=new MutationObserver(decorate);observer.observe(root,{childList:true,subtree:true});
 root.addEventListener('click',ev=>{if(ev.target.closest('.ns-qt-pin'))return;const chosen=ev.target.closest('[data-pick-choose]');if(chosen){const card=ev.target.closest('dialog')?.querySelector('h2');record(make('pick',chosen.dataset.pickChoose,card?.textContent));return;}const full=ev.target.closest('[data-pick-full-tool]');if(full&&!full.textContent.includes('Close')){const id=full.dataset.pickFullTool;record(normalizeShortcut({route:'#tool/'+id,label:id.replace(/-/g,' ').replace(/^./,c=>c.toUpperCase())}));return;}for(const kind of ['mood','judge','mount','game']){const el=ev.target.closest('['+ATTR[kind]+']');if(el){record(item(el,kind));break;}}},{signal,capture:true});
 root.addEventListener('focusin',ev=>{const hw=ev.target.closest('[data-learn-homework]');if(hw&&ev.target.matches('textarea,input'))record(make('homework',hw.dataset.learnHomework,hw.querySelector('h3')?.textContent));},{signal});
 root.addEventListener('input',ev=>{const el=ev.target.closest('[data-wb-widget]');if(el&&el.getAttribute('data-wb-widget')!=='safety')record(item(el,'widget'));},{signal});
 if(desired&&desired.route===route&&desired.kind!=='page'&&desired.kind!=='homework'){
  if(desired.kind==='pick'){const surface=root.querySelector('[data-workbook]');if(surface){surface.dispatchEvent(new CustomEvent('ns-quick-open-intervention',{detail:{id:desired.target}}));record(desired);return;}}
  const attr=ATTR[desired.kind];const el=[...root.querySelectorAll('['+attr+']')].find(n=>n.getAttribute(attr)===desired.target);
  if(el){if(desired.kind==='widget'){el.scrollIntoView({block:'start'});el.querySelector('textarea,input,select')?.focus({preventScroll:true});record(desired);}else{const details=el.closest('details');if(details)details.open=true;el.click();}}
  else status(root,'This exercise may have moved. You can still explore its guide.');
 }
}
