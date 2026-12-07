// Sanctuary visual implementation from the supplied 6 December reference.
// Artwork is decorative; all labels and navigation are real DOM controls.
import {escapeHTML as escape} from './core.mjs';
import {RESIDENTS} from './explorer-catalog.mjs';
const e=x=>escape(String(x??''));
const glyphs={
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
 account:'<path d="M12 3a5.5 5.5 0 0 0-3.5 9.7C5.5 14 4 16.2 5.5 20c1.1 2 11.9 2 13 0 1.5-3.8 0-6-3-7.3A5.5 5.5 0 0 0 12 3Z"/><circle cx="10" cy="8.5" r=".6" fill="currentColor"/><circle cx="14" cy="8.5" r=".6" fill="currentColor"/><path d="M12 16v2"/>',
 tools:'<path d="m4 3 4 4-1 3-3 1-4-4M8 10l12 12 2-2L10 8M15 10l6-6M3 21l8-8"/><path d="m17 3 4 1 1 4-4 4"/>',
 guide:'<path d="M12 5C8 3 5 3 2 4v16c3-1 6-1 10 1 4-2 7-2 10-1V4c-3-1-6-1-10 1ZM12 5v16"/>',
 learn:'<path d="m2 8 10-5 10 5-10 5ZM6 10v7l6 3 6-3v-7M22 8v7"/>',
 check:'<path d="M12 22V11M12 15C3 15 2 9 3 5c6 0 9 3 9 10ZM12 12c0-7 4-10 10-10 0 6-3 10-10 10Z"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
 help:'<path d="M20.8 4.9a5.6 5.6 0 0 0-7.9 0L12 5.8l-.9-.9a5.6 5.6 0 0 0-7.9 7.9L12 21l8.8-8.2a5.6 5.6 0 0 0 0-7.9Z"/>'
};
const icon=id=>'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+glyphs[id]+'</svg>';
const art=id=>'<span class="san-art san-art-'+id+'" aria-hidden="true"></span>';
const action=(href,kind,label,primary=false)=>'<a class="san-action'+(primary?' san-action-primary':'')+'" href="'+e(href)+'">'+art(kind)+'<strong>'+e(label)+'</strong><span class="san-arrow" aria-hidden="true">→</span></a>';
const quick=(href,id,label)=>'<a class="san-quick" href="'+href+'">'+icon(id)+'<span>'+e(label)+'</span></a>';
const direct={scholar:'#explorer/resident/scholar',smith:'#explorer/resident/smith',pathfinder:'#explorer/resident/pathfinder',wisbody:'#wisbody',hearthkeeper:'#explorer/resident/hearthkeeper'};
const residents=RESIDENTS.slice(0,5);
export function sanctuaryMarkup({resume=null,locked=false}={}){
 const title=resume?e(resume.title):'Begin your own adventure';
 const n=resume?Math.max(0,Math.min(5,Number(resume.completed)||0)):0;
 const resumeHref=resume?e(resume.href):'#explorer/class';
 return '<div class="sanctuary-hero"><header class="san-heading"><div><span class="san-kicker">TODAY</span><h1>Sanctuary</h1></div><div class="san-heading-actions"><a href="#messages" class="san-round" aria-label="Inbox" title="Inbox">'+icon('bell')+'</a><a href="#account" class="san-round" aria-label="Account" title="Account">'+icon('account')+'</a></div></header>'+
 '<section class="san-village" aria-label="Sanctuary village"><img class="san-village-image" src="explorer-art/sanctuary-reference-scene.webp" width="885" height="512" alt="" fetchpriority="high" decoding="async">'+
 '<a class="san-board-hit" href="#world/atlas" aria-label="Explore the noticeboard" title="Explore the noticeboard"></a>'+
 residents.map(r=>'<a class="san-hotspot san-hotspot-'+r[0]+'" href="'+direct[r[0]]+'" aria-label="'+e(r[1]+' — '+r[2])+'"><span>'+e(r[1])+'</span></a>').join('')+
 '<span class="san-scene-hint">Tap a place to begin</span></section></div>'+
 '<section class="san-card san-help"><h2>What would help today?</h2><div class="san-actions">'+action(resume?'#journey':locked?'#account':'#explorer/class','flag',resume?'Continue my journey':locked?'Unlock my journey':'Start my journey',true)+action('#wisbody','wisdom','Talk to Wisbody')+action('#world/atlas','board','Explore the noticeboard')+'</div><div class="san-utilities"><a href="#navigate">Find my next step</a><a href="#search">'+icon('search')+' Search</a><a href="#support">'+icon('help')+' Get help</a></div></section>'+
 '<section class="san-card san-resume">'+art('map')+'<div class="san-resume-copy"><span class="san-kicker">'+(resume?'CONTINUE WHERE YOU LEFT OFF':locked?'YOUR PRIVATE JOURNEY':'YOUR NEXT ADVENTURE')+'</span><h2>'+title+'</h2>'+(resume?'<div class="san-progress"><progress max="5" value="'+n+'" aria-label="Recorded journey stages"></progress><span>'+n+' of 5 steps</span></div>':'<p>'+(locked?'Unlock your private workspace to resume.':'Choose a direction whenever you feel ready.')+'</p>')+'</div><a class="san-resume-button" href="'+(locked?'#account':resumeHref)+'">'+(resume?'Resume':locked?'Unlock':'Begin')+' <span aria-hidden="true">→</span></a></section>'+
 '<section class="san-card san-quick-card"><h2>Quick access</h2><div class="san-quick-grid">'+quick('#inventory/tools','tools','Tools')+quick('#guide','guide','Field Guide')+quick('#learn','learn','Learn')+'<button type="button" class="san-quick" data-ns-open-checkin>'+icon('check')+'<span>Check-in</span></button></div></section>'+
 '<a class="san-card san-reflection" href="#wisbody">'+art('elder')+'<div><h2>A moment with Wisbody.</h2><p>A gentle reflection for where you are today.</p></div><span class="san-round san-reflection-arrow" aria-hidden="true">→</span></a>'+
 '<section class="san-card san-more"><details><summary>All places</summary><div class="san-places">'+RESIDENTS.map(r=>'<a href="'+e(r[0]==='noticeboard'?'#world/atlas':direct[r[0]]||'#explorer/resident/'+r[0])+'"><strong>'+e(r[1])+'</strong><small>'+e(r[2])+'</small></a>').join('')+'</div></details>'+(!locked?'<details><summary>Pinned tools and recent activity</summary><div data-ns-quick-tools-home></div></details>':'')+'<div class="san-extra"><a href="#classic-home">Project updates and previous Home</a><a href="#messages">Messages</a></div></section>';
}
