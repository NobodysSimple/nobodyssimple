import {escapeHTML as esc} from './core.mjs';
import {publicAvatar} from './ns-public-character.mjs';
import {createCommunityClient} from './community-data.mjs';
import {LIMITS,REACTIONS,wordCount,communityError,MIME_TYPES,attachmentName,friendshipAction} from './community-policy.mjs';
let config={},client,version=0,stops=[],portraitObserver=null,portraitCache=new Map();
export function configureCommunity(value){config=value;client=createCommunityClient(value.connection);if(!directoryBound){directoryBound=true;document.addEventListener('click',directoryClick);document.addEventListener('keydown',directoryKey);}}
export function cleanupCommunity(){version++;for(const stop of stops)stop();stops=[];portraitObserver?.disconnect();portraitObserver=null;portraitCache.clear();}
const begin=()=>{cleanupCommunity();const v=version;portraitObserver=new MutationObserver(()=>{for(const img of document.querySelectorAll('img[data-member-portrait]:not([data-portrait-loaded])')){const uid=img.dataset.memberPortrait;if(!/^[A-Za-z0-9_-]{1,128}$/.test(uid))continue;img.dataset.portraitLoaded='true';if(!portraitCache.has(uid))portraitCache.set(uid,client.profile(uid).catch(()=>null));portraitCache.get(uid).then(p=>{if(v===version&&img.isConnected&&(p?.full||p)?.nickname)img.src=avatar(p);});}});portraitObserver.observe(document.querySelector('#main')||document.body,{childList:true,subtree:true});return v;};
const alive=v=>v===version;
const user=()=>client.state().auth?.currentUser;
const canWrite=()=>!!user()?.emailVerified;
const date=value=>{const ms=value?.toMillis?.()||0;return ms?new Date(ms).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}):'Sending…';};
const avatar=p=>publicAvatar(p?.full||p||{});
const author=p=>`<a class="board-author" href="#profile/${encodeURIComponent(p.authorUid||p.uid)}"><img src="${esc(avatar(p))}" data-member-portrait="${esc(p.authorUid||p.uid||"")}" alt="" width="44" height="44"><span><strong>${esc(p.nickname||p.full?.nickname||'Community member')}</strong>${p.handle?`<small>@${esc(p.handle)}</small>`:''}</span></a>`;
let directoryBound=false;
const safeMemberId=uid=>typeof uid==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(uid);
function directoryMarkup(){
 return '<section class="board-member-directory" aria-label="Find people"><div class="board-directory-heading"><div><p class="board-section-eyebrow">YOUR CONNECTIONS</p><h2>Find people</h2><p>Search by exact @username.</p></div>'+(canWrite()&&!client.state().locked?'<button type="button" class="chip" data-directory-friends aria-expanded="false">Friends &amp; requests</button>':'')+'</div><div class="board-member-search-row"><label>Username<input type="search" data-member-query placeholder="@username" maxlength="25" autocomplete="off" spellcheck="false"></label><button type="button" class="button" data-directory-search>Search</button></div><p data-directory-status role="status"></p><div data-directory-results></div><div data-friends-panel hidden><div class="board-directory-heading"><h3>Friends &amp; requests</h3><button type="button" class="chip" data-directory-refresh>Refresh</button></div><p role="status" data-friends-status></p><div data-friends-results></div></div></section>';
}
function friendActions(uid,record=null){
 if(!canWrite()||client.state().locked||uid===user()?.uid||!safeMemberId(uid))return '';
 const action=friendshipAction(record,user().uid),label={request:'Add friend',accept:'Accept request',cancel:'Cancel request',remove:'Remove friend'}[action];
 return '<div class="board-friend-actions" data-friend-controls="'+esc(uid)+'"><button type="button" class="chip" data-friend-action="'+action+'" data-friend-uid="'+esc(uid)+'">'+label+'</button>'+(action==='accept'?'<button type="button" class="chip" data-friend-action="decline" data-friend-uid="'+esc(uid)+'">Decline</button>':'')+(action==='cancel'?'<small>Request sent</small>':action==='remove'?'<small>Friends</small>':'')+'<p role="status" data-friend-status></p></div>';
}
function personCard(p,record=null){
 const uid=p.uid,display=p.full||p;if(!safeMemberId(uid))return '';
 return '<article class="board-member-card">'+author({...display,uid})+'<div class="board-member-actions"><a class="chip" href="#profile/'+encodeURIComponent(uid)+'">View profile</a>'+(uid!==user()?.uid&&canWrite()&&!client.state().locked?'<a class="chip" href="#messages/'+encodeURIComponent(uid)+'">Message</a>':'')+'</div>'+friendActions(uid,record)+'</article>';
}
const sameSession=(node,uid)=>node.isConnected&&user()?.uid===uid;
async function searchMember(section){
 const input=section.querySelector('[data-member-query]'),status=section.querySelector('[data-directory-status]'),results=section.querySelector('[data-directory-results]'),button=section.querySelector('[data-directory-search]');
 if(!user()){status.textContent='Sign in to search by username.';config.signIn();return;}
 const owner=user().uid;status.textContent='Searching…';results.replaceChildren();button.disabled=true;
 try{
  const p=await client.findMember(input.value);if(!sameSession(section,owner))return;
  if(!p){status.textContent='No searchable member found. Check the exact username.';return;}
  let f=null;if(canWrite()&&!client.state().locked&&p.uid!==owner)try{f=await client.friendship(p.uid);}catch{}
  if(sameSession(section,owner)){results.innerHTML=personCard(p,f);status.textContent='Member found.';}
 }catch(e){if(sameSession(section,owner))status.textContent=communityError(e);}finally{if(sameSession(section,owner))button.disabled=false;}
}
async function refreshFriends(section){
 const panel=section.querySelector('[data-friends-panel]'),status=section.querySelector('[data-friends-status]'),results=section.querySelector('[data-friends-results]');
 if(!panel||panel.hidden||!canWrite()||client.state().locked)return;
 const owner=user().uid,rev=String((Number(panel.dataset.revision)||0)+1);panel.dataset.revision=rev;
 const current=()=>sameSession(panel,owner)&&panel.dataset.revision===rev&&!panel.hidden;
 status.textContent='Opening your connections…';results.replaceChildren();
 try{
  const list=await client.friends();if(!current())return;
  const people=await Promise.all(list.map(async f=>{const uid=f.members.find(x=>x!==owner);try{return {...await client.profile(uid),uid,record:f};}catch{return {uid,nickname:'Unavailable member',record:f};}}));
  if(!current())return;
  const groups=[['Incoming requests',p=>p.record.status==='pending'&&p.record.recipientUid===owner],['Sent requests',p=>p.record.status==='pending'&&p.record.senderUid===owner],['Friends',p=>p.record.status==='accepted']];
  results.innerHTML=groups.map(([label,filter])=>{const items=people.filter(filter);return '<section class="board-friend-group"><h4>'+label+'</h4>'+(items.length?items.map(p=>personCard(p,p.record)).join(''):'<p class="fine">None yet.</p>')+'</section>';}).join('');
  status.textContent=list.length>=100?'Showing up to 100 connections.':'';
 }catch(e){if(current())status.textContent=e?.code==='permission-denied'?'Friendships need the updated Firebase rules. Search and messages remain available.':communityError(e);}
}
async function hydrateFriendControls(root,uid){
 const node=root?.querySelector('[data-friend-controls]');if(!node||!canWrite()||client.state().locked||uid===user()?.uid)return;
 const owner=user().uid;try{const f=await client.friendship(uid);if(sameSession(node,owner))node.outerHTML=friendActions(uid,f);}catch{}
}
async function directoryClick(event){
 const b=event.target.closest('button[data-directory-search],button[data-directory-friends],button[data-directory-refresh],button[data-friend-action]');if(!b||b.disabled)return;
 const section=b.closest('.board-member-directory');
 if(b.hasAttribute('data-directory-search')){if(section)await searchMember(section);return;}
 if(b.hasAttribute('data-directory-friends')){const panel=section.querySelector('[data-friends-panel]');panel.hidden=!panel.hidden;b.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)await refreshFriends(section);return;}
 if(b.hasAttribute('data-directory-refresh')){await refreshFriends(section);return;}
 const uid=b.dataset.friendUid,action=b.dataset.friendAction,controls=b.closest('[data-friend-controls]'),status=controls?.querySelector('[data-friend-status]');
 if(!controls||!safeMemberId(uid)||!canWrite()||client.state().locked||uid===user().uid)return;
 const owner=user().uid;if(['decline','cancel','remove'].includes(action)&&!confirm(action==='remove'?'Remove this friend?':'Cancel or decline this request?'))return;
 controls.querySelectorAll('button').forEach(x=>x.disabled=true);status.textContent='Saving…';
 try{
  const f=await client.changeFriend(uid,action);if(!sameSession(controls,owner))return;
  const page=controls.closest('.board-page');for(const el of page.querySelectorAll('[data-friend-controls]'))if(el.dataset.friendControls===uid)el.outerHTML=friendActions(uid,f);
  const directory=page.querySelector('.board-member-directory');if(directory&&!directory.querySelector('[data-friends-panel]').hidden)await refreshFriends(directory);
 }catch(e){if(sameSession(controls,owner)){status.textContent=e?.code==='permission-denied'?'Action not permitted. Check email verification, blocks and whether the Firebase rules have been updated.':communityError(e);controls.querySelectorAll('button').forEach(x=>x.disabled=false);}}
}
function directoryKey(event){if(event.key==='Enter'&&event.target.matches('[data-member-query]')){event.preventDefault();const section=event.target.closest('.board-member-directory');if(section&&!section.querySelector('[data-directory-search]').disabled)void searchMember(section);}}
const shell=content=>{
 const messages=location.hash.startsWith('#messages'),heading=messages?'Private messages':'The community';
 const tagline=messages?'A little space to talk, one to one.':'Ask a question, share a thought or find someone who understands.';
 return `<div class="wrap board-page board-campfire ${messages?'board-messages-page':'board-discussion-page'}">
  <header class="board-header board-campfire-hero">
   <div class="board-hero-copy"><p class="eyebrow">${messages?'YOUR INBOX':'THE GATHERING PLACE'}</p><h1>${heading}</h1><p>${tagline}</p></div>
   <div class="board-hero-scene" aria-hidden="true"></div><div class="board-hero-emblem" aria-hidden="true">${messages?'✉':'✦'}</div>
  </header>
  <nav class="board-nav board-campfire-nav" aria-label="Community">
   <a class="button secondary ${messages?'':'is-active'}" href="#discussion" ${messages?'':'aria-current="page"'}><span aria-hidden="true">☷</span> Discussion board</a>
   <a class="button secondary ${messages?'is-active':''}" href="#messages" ${messages?'aria-current="page"':''}><span aria-hidden="true">✉</span> Messages</a>
   <a class="board-nav-privacy" href="#account/community">Privacy &amp; blocked accounts</a>
  </nav>
  ${client.state().db?directoryMarkup():''}${content}</div>`;
};
function renderUnavailable(root) {
 const messages=location.hash.startsWith('#messages');
 const heading=messages?'Messages are temporarily unavailable.':'Community discussions are temporarily unavailable.';
 const blog=root.closest('.life-community-page')?.querySelector('#life-blog');
 const next=blog?'<button type="button" class="chip" data-jump-to-blog>Read the blog</button>':'';
 root.innerHTML=shell('<section class="board-gate"><h2>'+heading+'</h2>'+
  '<p>Reading and guest activities are available while the account connection recovers.</p>'+
  '<div class="row"><a class="button secondary" href="#home">Return to Character</a>'+next+'</div></section>');
 root.querySelector('[data-jump-to-blog]')?.addEventListener('click',()=>{
  blog.tabIndex=-1;
  blog.focus();
 });
}

const boardTopics=[
 {id:'all',label:'All',icon:'✦',pattern:null},
 {id:'support',label:'Support',icon:'♡',pattern:/\b(?:help|support|overwhelm\w*|stuck|struggl\w*|burnout|anxious|lonely|hard time|feeling low)\b/i},
 {id:'advice',label:'Advice',icon:'✧',pattern:/\b(advice|tips|suggest|recommend|how do|what should|help me|guidance|any ideas)\b/i},
 {id:'wins',label:'Small wins',icon:'✳',pattern:/\b(?:proud|win|achievement|managed|celebrat\w*|finally|progress|good news|grateful)\b/i},
 {id:'questions',label:'Questions',icon:'?',pattern:/\?|question|wonder|why\b|how\b|can anyone/i},
 {id:'venting',label:'Venting',icon:'☁',pattern:/\b(?:vent|rant|frustrat\w*|angry|fed up|exhausted|upset)\b/i},
 {id:'creativity',label:'Creativity',icon:'✎',pattern:/\b(?:art|drawing|painting|poem|write|writing|music|craft|creativ\w*|design)\b/i},
 {id:'everyday',label:'Daily life',icon:'☕',pattern:/\b(today|routine|daily|morning|evening|work|home|family|friend|sleep|habit|life)\b/i}
];
const boardMatchesTopic=(post,topic)=>{
 if(topic==='all')return true;
 if(post.category&&boardTopics.some(item=>item.id===post.category)){
  return post.category===topic;
 }
 const target=String(post.title||'')+' '+String(post.body||'');
 return boardTopics.find(item=>item.id===topic)?.pattern?.test(target)||false;
};
const boardTopicsForPost=post=>{
 if(post.category&&post.category!=='general'){
  const match=boardTopics.find(item=>item.id===post.category);
  if(match)return [{...match,suggested:false}];
 }
 if(post.category==='general')return [];
 return boardTopics.slice(1).filter(topic=>boardMatchesTopic(post,topic)).slice(0,2).map(topic=>({...topic,suggested:true}));
};
const boardSelectOptions=current=>'<option value="general">General conversation</option>'+boardTopics.slice(1).map(topic=>`<option value="${topic.id}" ${current===topic.id?'selected':''}>${esc(topic.label)}</option>`).join('');

const boardWelcomePost=post=>/\bwelcome to (?:the )?nobody[’']?s simple community\b/i.test(String(post.title||''));
function gate(privateWork=false){if(privateWork&&client.state().locked)return '<aside class="board-gate"><h2>Your messages are locked.</h2><p>Confirm your identity in Account to open private messages.</p><a class="button" href="#account">Open Account</a></aside>';if(canWrite())return '';return `<aside class="board-gate"><strong>${user()?'Verify your email to join in.':'Guests can read. Verified members can join in.'}</strong><p>${user()?'Check the verification email, then refresh your status.':'Sign in, choose a nickname and verify your email to post, comment, react or message.'}</p>${user()?'<a class="button secondary" href="#account/security">Email verification settings</a><button class="chip" data-refresh-verification>I have verified my email</button>':'<button class="button" data-board-signin>Sign in / create account</button>'}<p role="status"></p></aside>`;}
function bindGate(root,rerender){root.querySelectorAll('[data-board-signin]').forEach(b=>b.onclick=()=>config.signIn());root.querySelectorAll('[data-refresh-verification]').forEach(b=>b.onclick=async()=>{try{b.disabled=true;const ok=await client.refreshVerification();if(ok)rerender();else b.closest('aside').querySelector('[role=status]').textContent='The email is not marked verified yet. Open the email link, then try again.';}catch(e){b.closest('aside').querySelector('[role=status]').textContent=communityError(e);}finally{b.disabled=false;}});}
function counter(form,kind){const box=form.querySelector('textarea'),out=form.querySelector('[data-count]');if(!box||!out)return;const show=()=>{out.textContent=`${wordCount(box.value).toLocaleString()} / ${LIMITS[kind+'Words'].toLocaleString()} words · ${box.value.length.toLocaleString()} / ${LIMITS[kind+'Chars'].toLocaleString()} characters`;};box.addEventListener('input',show);show();}
async function run(form,work){const status=form.querySelector('[role=status]'),buttons=[...form.querySelectorAll('button,input,textarea,select')];buttons.forEach(b=>b.disabled=true);status.textContent='Saving…';try{await work();}catch(e){status.textContent=communityError(e);}finally{buttons.forEach(b=>b.disabled=false);}}
function writeActions(item,kind,postId=''){if(!canWrite())return '';return item.authorUid===user().uid?`<button class="chip" data-remove-${kind}="${esc(item.id)}">Delete ${kind==='post'?'post':'comment'}</button>`:`<button class="chip" data-report-${kind}="${esc(item.id)}">Report</button><button class="chip" data-board-block="${esc(item.authorUid)}">Block account</button>`;}
async function report(target,body){const reason=prompt('Why are you reporting this? Your report includes this content for moderators.');if(!reason)return;await client.report(target,reason,body);alert('Report sent to moderators.');}
function blockButtons(root,rerender){root.querySelectorAll('[data-board-block]').forEach(b=>b.onclick=async()=>{if(!confirm('Block this account? This hides their posts for you and prevents new messages and direct comments between your accounts.'))return;try{await client.block(b.dataset.boardBlock);rerender();}catch(e){alert(communityError(e));}});}
export async function renderDiscussion(root,id=''){
 if(!client.state().db){renderUnavailable(root);return;}
 const v=begin();
 if(id==='new'){renderComposer(root);return;}
 if(id){await renderPost(root,id,v);return;}
  root.innerHTML=shell(`${gate()}
  <div class="board-feed-heading">
   <div><p class="board-section-eyebrow">✦ COMMUNITY CAMPFIRE</p><h2><span aria-hidden="true" class="board-fire-emoji">🔥</span> Conversations by the fire <span class="board-leaf-emoji" aria-hidden="true">❧</span></h2><p>Real talk, kind support, new perspectives and small wins. Everyone is welcome.</p></div>
   <div class="board-feed-actions">${canWrite()?'<a class="button board-write-post" href="#discussion/new">✎ Write a post +</a>':''}<button class="chip" data-feed-refresh>↻ Refresh</button></div>
  </div>
  <div class="board-community-grid">
   <div class="board-community-main">
    <div class="board-feed-controls">
    <p class="board-public-note">Posts and comments are public. Use your nickname and avoid sharing anyone’s private information.</p>
    <label class="field board-search-field">Search loaded discussions<input type="search" data-board-search placeholder="Search discussions…" autocomplete="off"></label>
    <div class="board-topic-filters" role="group" aria-label="Filter loaded discussions by suggested topic">
     ${boardTopics.map(topic=>`<button type="button" class="board-topic-filter" data-board-topic="${topic.id}" aria-pressed="${topic.id==='all'}"><span aria-hidden="true">${topic.icon}</span> ${topic.label}</button>`).join('')}
    </div>
    <p class="board-filter-note">Browse topics from loaded discussions. Older posts are grouped by suggested themes.</p>
    </div>
    <div class="board-feed" data-board-feed><p role="status">Gathering conversations…</p></div>
    <button class="button secondary board-load-more" data-feed-more hidden>Load more discussions</button>
    <p role="status" data-feed-status></p><div data-staff-door></div>
   </div>
   <aside class="board-community-aside" aria-label="Community information">
    <section class="board-seat-card"><p class="board-section-eyebrow">COME AS YOU ARE</p><h3>Pull up a seat.</h3>
     <p>You can be curious, uncertain or simply looking to be heard.</p>
     <p>Share a thought when you feel ready. Listening counts too.</p>
    </section>
    <section class="board-safety-card"><div class="board-safety-heading"><span class="board-safety-icon" aria-hidden="true">♧</span><div><p class="board-section-eyebrow">A KINDER SPACE</p><h3>Community &amp; safety</h3></div></div>
     <p>Simple ground rules help everyone feel welcome around the fire.</p>
     <details class="board-guidelines"><summary><span aria-hidden="true">♧</span> Community guidelines <span aria-hidden="true">→</span></summary>
       <p>Speak with care, even when you disagree. Keep other people's personal information private. Report harmful content rather than confronting someone.</p></details>
     <a href="#account/community"><span aria-hidden="true">♙</span> Privacy &amp; blocked accounts <span aria-hidden="true">→</span></a>
     <a href="#support"><span aria-hidden="true">⚑</span> Reporting &amp; support <span aria-hidden="true">→</span></a>
    </section>
   </aside>
  </div>

 `);
 bindGate(root,()=>renderDiscussion(root));root.querySelector('[data-feed-refresh]').onclick=()=>renderDiscussion(root);
 let loaded=[],hidden=[],cursor=null,activeTopic='all';
 const statsRequests=new Map();
 let statsObserver=null;
 const statsFor=id=>{
  if(!statsRequests.has(id))statsRequests.set(id,client.postStats(id).catch(error=>{statsRequests.delete(id);throw error;}));
  return statsRequests.get(id);
 };
 const updateCardStats=(id,stats)=>{
  root.querySelectorAll('[data-board-card-id]').forEach(card=>{
   if(card.dataset.boardCardId!==id)return;
   const count=card.querySelector('[data-board-reply-total]');
   const likes=card.querySelector('[data-board-like-total]');
   const likeButton=card.querySelector('[data-board-like]');
   if(count)count.textContent=`${stats.replies} ${stats.replies===1?'reply':'replies'}`;
   if(likes)likes.textContent=String(stats.likes);
   if(likeButton){
    likeButton.setAttribute('aria-pressed',String(stats.liked));
    likeButton.setAttribute('aria-label',`${stats.liked?'Unlike':'Like'} discussion (${stats.likes} likes)`);
   }
  });
 };
 const hydrateCard=card=>{
  if(card.dataset.statsRequested==='true')return;
  card.dataset.statsRequested='true';
  const id=card.dataset.boardCardId;
  statsFor(id).then(stats=>{if(alive(v))updateCardStats(id,stats);}).catch(()=>{
   if(!alive(v))return;
   const count=card.querySelector('[data-board-reply-total]');
   if(count)count.textContent='View replies';
  });
 };
 const hydrateStats=()=>{
  statsObserver?.disconnect();
  const cards=[...root.querySelectorAll('[data-board-card-id]')];
  if(typeof IntersectionObserver!=='function'){cards.forEach(hydrateCard);return;}
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(!entry.isIntersecting)continue;
    observer.unobserve(entry.target);
    hydrateCard(entry.target);
   }
  },{rootMargin:'160px'});
  statsObserver=observer;
  cards.forEach(card=>observer.observe(card));
 };
 const paint=()=>{
  const input=root.querySelector('[data-board-search]');
  if(!input)return;
  const needle=input.value.trim().toLowerCase();
  const items=loaded.filter(post=>!hidden.includes(post.authorUid)
    &&(String(post.title||'')+' '+String(post.body||'')).toLowerCase().includes(needle)
    &&boardMatchesTopic(post,activeTopic))
    .sort((a,b)=>Number(boardWelcomePost(b))-Number(boardWelcomePost(a)));
  root.querySelector('[data-board-feed]').innerHTML=items.map(post=>{
   const featured=boardWelcomePost(post),preview=String(post.body||''),short=preview.slice(0,210);
   const postUrl='#discussion/'+encodeURIComponent(post.id);
   const topics=boardTopicsForPost(post);
   const tags=topics.length?topics.map(topic=>`<span class="board-post-tag" ${topic.suggested?'title="Suggested theme from post text"':''}>${topic.icon} ${esc(topic.label)}</span>`).join(''):'<span class="board-post-tag">☷ Community</span>';
   return `<article class="board-feed-card ${featured?'board-featured-post':''}" data-board-card-id="${esc(post.id)}">
    ${featured?'<p class="board-featured-label">✦ FEATURED WELCOME</p>':''}
    <div class="board-byline">${author(post)}<time>${esc(date(post.createdAt))}</time></div>
    <a class="board-post-link" href="${postUrl}">
     <h2>${esc(post.title)}</h2><p>${esc(short)}${preview.length>210?'…':''}</p>
    </a>
    <div class="board-card-footer">
     <div class="board-post-tags">${tags}</div>
     <div class="board-card-meta">
      <a class="board-reply-link" href="${postUrl}" aria-label="Read discussion and replies"><span aria-hidden="true">☏</span> <span data-board-reply-total>Replies</span></a>
      <button type="button" class="board-feed-like" data-board-like="${esc(post.id)}" aria-label="Like discussion" aria-pressed="false" ${canWrite()?'':'disabled title="Verify an account to react"'}><span aria-hidden="true">♡</span> <span data-board-like-total>Like</span></button>
      <a class="board-card-open" href="${postUrl}">Open discussion <span aria-hidden="true">→</span></a>
     </div>
    </div>
   </article>`;
  }).join('')||'<div class="board-empty">No loaded discussions match these filters. Try All or load more discussions.</div>';
  root.querySelectorAll('[data-board-like]').forEach(button=>{
   button.addEventListener('click',async()=>{
    const id=button.dataset.boardLike;
    button.disabled=true;
    try{
     await client.react(id,'like');
     statsRequests.delete(id);
     const stats=await statsFor(id);
     if(alive(v))updateCardStats(id,stats);
    }catch(error){if(alive(v))root.querySelector('[data-feed-status]').textContent=communityError(error);}
    finally{if(alive(v))button.disabled=false;}
   });
  });
  hydrateStats();
 };
 const load=async()=>{const button=root.querySelector('[data-feed-more]');button.disabled=true;try{const page=await client.feed(cursor);if(!alive(v))return;loaded.push(...page);cursor=page.at(-1)?.cursor;paint();button.hidden=page.length<15;root.querySelector('[data-feed-status]').textContent='';}catch(e){if(alive(v))root.querySelector('[data-feed-status]').textContent=communityError(e);}finally{if(alive(v))button.disabled=false;}};
 root.querySelector('[data-board-search]').oninput=paint;root.querySelector('[data-feed-more]').onclick=load;
  root.querySelectorAll('[data-board-topic]').forEach(button=>{
   button.addEventListener('click',()=>{
    activeTopic=button.dataset.boardTopic;
    root.querySelectorAll('[data-board-topic]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    paint();
   });
  });
 try{hidden=await client.blocked();if(!alive(v))return;await load();if(await client.isStaff()&&alive(v))root.querySelector('[data-staff-door]').innerHTML='<a href="#discussion-moderation">Review community reports →</a>';}catch(e){if(alive(v))root.querySelector('[data-feed-status]').textContent=communityError(e);}
}
function renderComposer(root){root.innerHTML=shell(`<a href="#discussion">← All discussions</a><h2>Start a discussion</h2>${gate()}${canWrite()?`<form class="board-compose"><label class="field">Discussion topic<select name="category" required>${boardSelectOptions('general')}</select></label><label class="field">Title<input name="heading" minlength="3" maxlength="120" required placeholder="What would you like to talk about?"></label><label class="field">Your post<textarea name="body" rows="12" maxlength="40000" required placeholder="Share the context, your question or the idea you want to explore."></textarea></label><p class="fine" data-count></p><label class="field">Attachments (optional)<input name="files" type="file" multiple accept="image/png,image/jpeg,image/webp,application/pdf,text/plain"></label><p class="fine">Up to two images, PDFs or text files, 120 KB each. Your post can contain up to 5,000 words, within 40,000 characters.</p><p>Your nickname and avatar will appear on this public post.</p><button class="button">Publish discussion</button><p role="status"></p></form>`:''}`);bindGate(root,()=>renderDiscussion(root,'new'));const form=root.querySelector('form');if(!form)return;counter(form,'post');form.onsubmit=e=>{e.preventDefault();run(form,async()=>{const id=await client.publish({heading:form.elements.heading.value,body:form.elements.body.value,category:form.elements.category.value,files:[...form.elements.files.files]});location.hash='#discussion/'+id;});};}
async function renderPost(root,id,v){
 root.innerHTML=shell('<p role="status">Opening discussion…</p>');
 try{const [p,blocked]=await Promise.all([client.post(id),client.blocked()]);if(!alive(v))return;if(!p||p.status!=='published'||blocked.includes(p.authorUid)){root.innerHTML=shell('<h2>This discussion is unavailable.</h2><p>It may have been removed or hidden by your blocked-account settings.</p>');return;}
 root.innerHTML=shell(`<a href="#discussion">← All discussions</a><article class="board-full-post"><div class="board-byline">${author(p)}<time>${esc(date(p.createdAt))}</time></div><h2>${esc(p.title)}</h2><div class="board-body">${esc(p.body)}</div>${p.attachmentCount?`<div class="board-attachments"><h3>Attachments</h3>${Array.from({length:p.attachmentCount},(_,i)=>`<button type="button" class="chip" data-attachment="${i}">Open attachment ${i+1}</button>`).join('')}<p class="fine" data-file-status role="status"></p></div>`:''}<div class="row">${writeActions(p,'post')}</div>${p.authorUid===user()?.uid&&canWrite()?`<details class="board-edit"><summary>Edit your post</summary><form><label class="field">Discussion topic<select name="category">${boardSelectOptions(p.category||'general')}</select></label><label class="field">Title<input name="heading" maxlength="120" value="${esc(p.title)}" required></label><label class="field">Post<textarea name="body" rows="10" maxlength="40000" required>${esc(p.body)}</textarea></label><p data-count class="fine"></p><button class="button secondary">Save changes</button><p role="status"></p></form></details>`:''}</article><section class="board-reactions" aria-label="React to this post"><h3>Leave a reaction</h3><p class="fine">One reaction per person. Choose it again to remove it.</p><div data-reactions></div><p role="status" data-reaction-status></p></section>${gate()}<section class="board-comments"><div class="board-toolbar"><h2>Comments</h2><button class="chip" data-comments-refresh>Refresh comments</button></div><div data-comments><p>Loading comments…</p></div><button class="chip" data-more-comments hidden>Load more comments</button><p role="status" data-comment-status></p>${canWrite()?'<form class="board-reply-form"><label class="field">Add a comment<textarea name="body" rows="5" maxlength="12000" required></textarea></label><p data-count class="fine"></p><button class="button">Post comment</button><p role="status"></p></form>':''}</section>`);
 bindGate(root,()=>renderDiscussion(root,id));blockButtons(root,()=>renderDiscussion(root,id));
 root.querySelector('[data-remove-post]')?.addEventListener('click',async()=>{if(!confirm('Remove this post and its attachments from public view?'))return;try{await client.removePost(id);location.hash='#discussion';}catch(e){alert(communityError(e));}});
 root.querySelector('[data-report-post]')?.addEventListener('click',()=>report({kind:'post',postId:id,authorUid:p.authorUid},p.body).catch(e=>alert(communityError(e))));
 const edit=root.querySelector('.board-edit form');if(edit){counter(edit,'post');edit.onsubmit=e=>{e.preventDefault();run(edit,async()=>{await client.editPost(id,edit.elements.heading.value,edit.elements.body.value,edit.elements.category.value);renderDiscussion(root,id);});};}
 root.querySelectorAll('[data-attachment]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{const f=await client.getAttachment(id,b.dataset.attachment);if(!alive(v))return;if(!f||!MIME_TYPES.includes(f.mime))throw Error('This file is unavailable.');const bytes=Uint8Array.from(atob(f.data),c=>c.charCodeAt(0)),blob=new Blob([bytes],{type:f.mime}),url=URL.createObjectURL(blob);const dialog=document.createElement('dialog');dialog.className='board-file-dialog';dialog.setAttribute('aria-label','Attachment');dialog.innerHTML=`<button class="chip" data-file-close>Close ×</button><h2>${esc(f.name)}</h2>${f.mime.startsWith('image/')?`<img src="${url}" alt="${esc(f.name)}">`:'<p>Download this attachment to read it.</p>'}<a class="button" href="${url}" download="${esc(attachmentName(f.name,f.mime))}">Download file</a>`;document.body.append(dialog);dialog.querySelector('button').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{URL.revokeObjectURL(url);dialog.remove();},{once:true});dialog.showModal();}catch(e){if(alive(v))root.querySelector('[data-file-status]').textContent=communityError(e);}finally{b.disabled=false;}});
 const paintReactions=async()=>{try{const state=await client.reactions(id);if(!alive(v))return;root.querySelector('[data-reactions]').innerHTML=REACTIONS.map(r=>`<button type="button" class="board-reaction" data-react="${r.id}" aria-pressed="${state.own===r.id}" ${canWrite()?'':'disabled'}><img src="media/avatars/${r.avatar}.png" alt="" width="48" height="52"><span>${esc(r.label)}</span><strong>${state.counts[r.id]||0}</strong></button>`).join('');root.querySelectorAll('[data-react]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await client.react(id,b.dataset.react);await paintReactions();}catch(e){root.querySelector('[data-reaction-status]').textContent=communityError(e);b.disabled=false;}});}catch(e){if(alive(v))root.querySelector('[data-reaction-status]').textContent=communityError(e);}};paintReactions();
 let comments=[],cursor=null;const paintComments=()=>{root.querySelector('[data-comments]').innerHTML=comments.filter(c=>!blocked.includes(c.authorUid)).map(c=>`<article class="board-comment"><div class="board-byline">${author(c)}<time>${esc(date(c.createdAt))}</time></div><div class="board-body">${esc(c.body)}</div><div class="row">${writeActions(c,'reply',id)}</div></article>`).join('')||'<p>No comments yet.</p>';root.querySelectorAll('[data-remove-reply]').forEach(b=>b.onclick=async()=>{if(!confirm('Delete your comment?'))return;try{await client.removeReply(id,b.dataset.removeReply);comments=comments.filter(c=>c.id!==b.dataset.removeReply);paintComments();}catch(e){alert(communityError(e));}});root.querySelectorAll('[data-report-reply]').forEach(b=>b.onclick=()=>{const c=comments.find(c=>c.id===b.dataset.reportReply);report({kind:'reply',postId:id,replyId:c.id,authorUid:c.authorUid},c.body).catch(e=>alert(communityError(e)));});blockButtons(root,()=>renderDiscussion(root,id));};
 const loadComments=async(reset=false)=>{try{if(reset){comments=[];cursor=null;}const page=await client.replies(id,cursor);if(!alive(v))return;comments.push(...page);cursor=page.at(-1)?.cursor;paintComments();root.querySelector('[data-more-comments]').hidden=page.length<30;root.querySelector('[data-comment-status]').textContent='';}catch(e){if(alive(v))root.querySelector('[data-comment-status]').textContent=communityError(e);}};
 root.querySelector('[data-comments-refresh]').onclick=()=>loadComments(true);root.querySelector('[data-more-comments]').onclick=()=>loadComments();loadComments();
 const form=root.querySelector('.board-reply-form');if(form){counter(form,'reply');form.onsubmit=e=>{e.preventDefault();run(form,async()=>{await client.reply(id,form.elements.body.value);form.reset();form.elements.body?.dispatchEvent(new Event('input',{bubbles:true}));form.querySelector('[role=status]').textContent='Comment posted.';await loadComments(true);});};}
 }catch(e){if(alive(v))root.innerHTML=shell(`<h2>This discussion could not be opened.</h2><p>${esc(communityError(e))}</p>`);}
}
export async function renderMemberProfile(root,uid){
 if(!client.state().db){renderUnavailable(root);return;}const v=begin();root.innerHTML=shell('<p>Opening profile…</p>');try{if(!/^[A-Za-z0-9_-]{1,128}$/.test(uid))throw Error('This account is unavailable.');const p=await client.profile(uid);if(!alive(v))return;const display=p.full||p;root.innerHTML=shell(`<section class="board-profile"><img class="board-profile-avatar" src="${esc(avatar(display))}" alt="Chosen avatar"><h2>${esc(display.nickname||'Private or unavailable profile')}</h2>${display.handle?`<p>@${esc(display.handle)}</p>`:''}${p.full?`<p>${esc(p.full.pronouns||'')}</p><p>${esc(p.full.bio||'')}</p>`:'<p>This account has not shared a public bio.</p>'}${user()?.uid===uid?'<a class="button" href="#account/profile">Edit your profile</a>':`<div class="row"><a class="button" href="#messages/${encodeURIComponent(uid)}">Send a message →</a></div>${friendActions(uid)}${gate(true)}${canWrite()&&!client.state().locked?`<form class="board-flower-form"><label>Send a small nudge <select name="flowers">${[1,3,5,10,12].map(n=>`<option value="${n}">${n} flower${n===1?'':'s'}</option>`).join('')}</select></label><button class="button secondary">Send flowers 🌼</button><p class="fine">A symbolic gesture, with no payment.</p><p role="status"></p></form><button class="chip" data-board-block="${esc(uid)}">Block account</button>`:''}`}</section>`);void hydrateFriendControls(root.querySelector('.board-profile'),uid);bindGate(root,()=>renderMemberProfile(root,uid));blockButtons(root,()=>renderMemberProfile(root,uid));const f=root.querySelector('form');if(f)f.onsubmit=e=>{e.preventDefault();run(f,async()=>{await client.send(uid,{flowerCount:f.elements.flowers.value});location.hash='#messages/'+encodeURIComponent(uid);});};}catch(e){if(alive(v))root.innerHTML=shell(`<p>${esc(communityError(e))}</p>`);}}
export async function renderMessages(root,to=''){
 if(!client.state().db){renderUnavailable(root);return;}
 const v=begin();const restricted=gate(true);if(!canWrite()||client.state().locked){root.innerHTML=shell(restricted);bindGate(root,()=>renderMessages(root,to));return;}
 if(to===user().uid){root.innerHTML=shell('<p>Choose another member to start a conversation.</p>');return;}
 root.innerHTML=shell(`<section class="board-private-intro"><span class="board-private-icon" aria-hidden="true">✉</span><div><p class="board-section-eyebrow">A QUIETER CORNER</p><h2>Messages that stay between you.</h2><p>Your conversations are private to participants, but not end-to-end encrypted. Reporting selected messages shares that text with moderators.</p></div></section><header class="board-toolbar"><h2>${to?'Your conversation':'Messages'}</h2>${to?'<a href="#messages">← All conversations</a>':''}</header>${to?`<div data-chat-person></div><div class="board-chat"><button class="chip" data-older-messages hidden>Load earlier messages</button><div data-chat-messages aria-live="polite"><p>Opening conversation…</p></div></div><form class="board-message-form"><label class="field">Your message<textarea name="body" maxlength="12000" rows="4" required></textarea></label><p class="fine" data-count></p><button class="button">Send message →</button><p role="status"></p></form><form class="board-flower-form"><label>A small nudge <select name="flowers">${[1,3,5,10,12].map(n=>`<option value="${n}">${n} flower${n===1?'':'s'}</option>`).join('')}</select></label><button class="button secondary">Send flowers 🌼</button><p role="status"></p></form>`:'<div data-inbox><p>Opening inbox…</p></div>'}<p role="status" data-message-status></p>`);
 try{if(!to){const peopleCache=new Map();stops.push(client.inbox(async rows=>{const people=await Promise.all(rows.map(t=>{const uid=t.members.find(uid=>uid!==user().uid);if(!peopleCache.has(uid))peopleCache.set(uid,client.profile(uid).catch(()=>({})));return peopleCache.get(uid);}));if(!alive(v))return;root.querySelector('[data-inbox]').innerHTML=rows.map((t,i)=>{const uid=t.members.find(uid=>uid!==user().uid),p=people[i];return `<a class="board-conversation" href="#messages/${encodeURIComponent(uid)}"><img src="${esc(avatar(p))}" data-member-portrait="${esc(uid)}" alt=""><span><strong>${esc(p.nickname||p.full?.nickname||'Community member')}</strong><small>${esc(date(t.updatedAt))}</small></span><span>Open →</span></a>`;}).join('')||'<p>Your inbox is empty. Find someone by username above to start a conversation.</p>';},e=>{if(alive(v))root.querySelector('[data-message-status]').textContent=communityError(e);}));return;}
 if(!/^[A-Za-z0-9_-]{1,128}$/.test(to))throw Error('This account is unavailable.');const p=await client.profile(to);if(!alive(v))return;root.querySelector('[data-chat-person]').innerHTML=`<div class="board-chat-person">${author({...p,uid:to})}${friendActions(to)}<button class="chip" data-board-block="${esc(to)}">Block account</button></div>`;void hydrateFriendControls(root.querySelector('[data-chat-person]'),to);blockButtons(root,()=>renderMessages(root,to));let latest=[],older=[];
 const paint=()=>{const all=[...new Map([...older,...latest].map(m=>[m.id,m])).values()].sort((a,b)=>(a.createdAt?.toMillis?.()||0)-(b.createdAt?.toMillis?.()||0));root.querySelector('[data-chat-messages]').innerHTML=all.map(m=>`<article class="board-message ${m.authorUid===user().uid?'mine':''}"><small>${m.authorUid===user().uid?'You':esc(p.nickname||p.full?.nickname||'Member')} · ${esc(date(m.createdAt))}</small>${m.kind==='flowers'?`<p class="board-flower-nudge">🌼 ${m.flowerCount} flower${m.flowerCount===1?'':'s'} for you</p>`:`<p class="board-body">${esc(m.body)}</p>`}${m.authorUid!==user().uid?`<button class="chip" data-report-message="${esc(m.id)}">Report</button>`:''}</article>`).join('')||'<p>No messages yet. Say hello when you are ready.</p>';root.querySelector('[data-older-messages]').hidden=latest.length<50&&older.length===0;root.querySelectorAll('[data-report-message]').forEach(b=>b.onclick=()=>{const m=all.find(m=>m.id===b.dataset.reportMessage);report({kind:'message',threadId:[user().uid,to].sort().join('~'),messageId:m.id,authorUid:m.authorUid},m.body).catch(e=>alert(communityError(e)));});};
 stops.push(client.messages(to,m=>{if(!alive(v))return;latest=m;paint();},e=>{if(alive(v))root.querySelector('[data-message-status]').textContent=communityError(e);}));
 root.querySelector('[data-older-messages]').onclick=async e=>{try{const cursor=older[0]?.cursor||latest[0]?.cursor;if(!cursor)return;const page=await client.earlierMessages(to,cursor);if(!alive(v))return;older=[...page,...older];paint();e.target.hidden=page.length<50;}catch(e){root.querySelector('[data-message-status]').textContent=communityError(e);}};
 const form=root.querySelector('.board-message-form');counter(form,'message');form.onsubmit=e=>{e.preventDefault();run(form,async()=>{await client.send(to,{body:form.elements.body.value});form.reset();form.elements.body?.dispatchEvent(new Event('input',{bubbles:true}));form.querySelector('[role=status]').textContent='Sent.';});};const flowersForm=root.querySelector('.board-flower-form');flowersForm.onsubmit=e=>{e.preventDefault();run(flowersForm,async()=>{await client.send(to,{flowerCount:flowersForm.elements.flowers.value});flowersForm.querySelector('[role=status]').textContent='Flowers sent.';});};
 }catch(e){if(alive(v))root.querySelector('[data-message-status]').textContent=communityError(e);}
}
export async function renderDiscussionModeration(root){
 if(!client.state().db){renderUnavailable(root);return;}const v=begin();root.innerHTML=shell('<h2>Community reports</h2><p>Loading…</p>');try{if(!await client.isStaff())throw Error('Staff access required.');const reports=await client.reports();if(!alive(v))return;root.innerHTML=shell(`<h2>Community reports</h2><p>Private message reports contain only the reported text. General access to other people’s conversations is not granted.</p>${reports.map(r=>`<article class="board-report"><h3>${esc(r.kind)} report</h3><p>${esc(r.reason)}</p><blockquote class="board-body">${esc(r.quotedText||'Flower nudge')}</blockquote><div class="row">${r.kind!=='message'?`<a href="#discussion/${esc(r.postId)}">Open discussion</a><button class="chip" data-hide-report="${esc(r.id)}">Hide content</button>`:''}<button class="chip" data-resolve-report="${esc(r.id)}">Resolve</button>${r.reportedUid!==user().uid?`<button class="chip" data-ban-report="${esc(r.id)}">Suspend author from community</button>`:""}</div></article>`).join('')||'<p>No open reports.</p>'}<p role="status" data-moderation-status></p>`);root.querySelectorAll('[data-hide-report],[data-resolve-report],[data-ban-report]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await config.confirmIdentity();const id=b.dataset.hideReport||b.dataset.resolveReport||b.dataset.banReport,r=reports.find(r=>r.id===id);if(b.dataset.banReport){if(!confirm('Suspend this account from community actions?')){b.disabled=false;return;}await client.moderate({...r,uid:r.reportedUid},'ban');}else await client.moderate(r,b.dataset.resolveReport?'resolve':'hide');root.querySelector('[data-moderation-status]').textContent='Moderation saved.';b.closest('article').remove();}catch(e){root.querySelector('[data-moderation-status]').textContent=communityError(e);b.disabled=false;}});}catch(e){if(alive(v))root.innerHTML=shell(`<p>${esc(communityError(e))}</p>`);}}
