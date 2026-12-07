// Original Sanctuary-only affirmations and a small independent soundscape player.
export const AFFIRMATIONS=Object.freeze([
 "You are enough, even when you have nothing left to give.",
 "You do not need to be useful to deserve a place in this world.",
 "You are worthy of gentleness on the days you find yourself difficult to love.",
 "You can be overwhelmed and still be someone worth knowing.",
 "Being tired does not make you a disappointment.",
 "You are allowed to exist without making yourself impressive.",
 "You deserve kindness before you have done anything to earn it.",
 "The world can be too much sometimes. You do not have to become less of yourself to fit it.",
 "You are more than the version of yourself you can manage today.",
 "There is room for you here, exactly as you are.",
 "Your worth is not smaller on the days your energy is.",
 "You do not have to make sense of everything before you deserve comfort.",
 "Even the parts of you that are difficult to explain deserve understanding.",
 "You are a whole person, even when you feel all over the place.",
 "Nothing about needing comfort makes you less of an adult.",
 "You are allowed to be a person who needs things.",
 "You do not have to be cheerful to deserve good company.",
 "Your feelings do not make you a burden.",
 "You deserve rest that does not come with guilt.",
 "You can put something down without giving up on yourself.",
 "You do not owe the world a performance of being okay.",
 "You can be quiet and still matter.",
 "There is more to you than what went wrong today.",
 "Your most difficult moment is not your entire story.",
 "You deserve care even when you cannot find the words to ask for it.",
 "You are not less valuable because someone failed to see your value.",
 "You are allowed to take up space without apologising for it.",
 "You have a way of seeing the world that is your own. That matters.",
 "You do not have to become someone else to be worthy of affection.",
 "Your needs are real, even when other people do not share them.",
 "You can need a little more time without being behind as a person.",
 "You are still deserving of love when you are not at your best.",
 "There is no amount of achievement that makes you more deserving of kindness than you are now.",
 "You are allowed to have a small day.",
 "You do not have to prove how much something hurts before you deserve support.",
 "You deserve the patience you would give to someone you care about.",
 "Being sensitive to the world does not make your place in it any less important.",
 "You can feel fragile without being worth any less.",
 "Your mistakes are things you have done, not everything you are.",
 "You can be disappointed in something you did without abandoning yourself.",
 "You do not have to punish yourself for being human.",
 "You are allowed to be cared for without having to care for everyone else first.",
 "You are not measured by how easily you cope.",
 "Your presence matters beyond what you can produce.",
 "You can have limits and still have so much to offer.",
 "You are worthy of being listened to, even when your thoughts come out slowly.",
 "You are allowed to change your mind, your plans, and your pace.",
 "You do not need a good reason to want a moment of peace.",
 "There is no shame in needing less noise, less light, or fewer demands.",
 "You can let the next few minutes belong to you.",
 "You do not have to turn this moment into a lesson.",
 "You are allowed to miss things and still have a meaningful life.",
 "Some days are simply harder. They do not make you a worse person.",
 "You deserve to be met with curiosity, not judgement.",
 "Your body and mind deserve care, not a contest over how much they can endure.",
 "You do not have to be easy for everyone to deserve connection.",
 "You are worth knowing beyond the things you are good at.",
 "You can be loved without having all the answers.",
 "You deserve a life with room for the things that make you feel like yourself.",
 "You are allowed to enjoy something small without earning it first.",
 "Your pace does not determine your importance.",
 "You are not a problem that needs to be solved before you can be loved.",
 "You deserve to be included without having to hide every difference.",
 "You can feel lonely and still be worthy of closeness.",
 "You are a person, not a list of things that need improving.",
 "You do not have to hold everything together to be worthy of tenderness.",
 "You can make room for yourself in the life you already have.",
 "Your worth does not depend on another person's mood.",
 "You are allowed to be imperfect and deeply cared for.",
 "You do not have to be understood by everyone to be worthy of understanding.",
 "There are things about you that cannot be reduced to a grade, a job, or a bad day.",
 "You deserve the same softness when you are struggling as when you are succeeding.",
 "You are more than what you are afraid other people think of you.",
 "Being in need of reassurance does not make you less worthy of respect.",
 "You can take a break from trying to be better.",
 "You have nothing to prove to this moment.",
 "You are allowed to feel what you feel without having to explain it here.",
 "You are a person with a life of your own, not a role you owe to everyone else.",
 "You can feel unsure of yourself and still deserve to be treated with care.",
 "Your life is worth caring for, including the ordinary parts no one else sees.",
 "You do not need to be exceptional to be irreplaceably yourself.",
 "You are allowed to receive kindness without immediately returning it.",
 "You have a right to boundaries, even when someone else is disappointed.",
 "You can be a good person and still need distance from things that hurt.",
 "Your worth is not something you have to win back after a difficult day.",
 "Even when you feel unnoticed, you are worthy of being seen.",
 "You are allowed to be proud of little things that nobody else notices.",
 "You deserve moments that ask absolutely nothing of you.",
 "You can be unsure of your future without being unworthy of one.",
 "You are worth caring about, right now, before anything changes."
]);

export const QUOTE_INTERVAL_MS=120000;
export const QUOTE_VISIBLE_MS=30000;
export const QUOTE_FADE_MS=3000;
export const TRACKS=Object.freeze([
 ['rain','Rain','simplyfocus-rain.mp3','☂'],
 ['fire','Fireplace','simplyfocus-fire.mp3','♨'],
 ['wind','Soft wind','simplyfocus-wind.mp3','≈'],
 ['ocean','Ocean waves','simplyfocus-ocean.mp3','≋'],
 ['bowl','Singing bowl','simplyfocus-bowl.mp3','◉'],
 ['pink','Soft noise','simplyfocus-pink.mp3','·'],
 ['trees','Rain on trees','simplyfocus-trees.mp3','♧'],
 ['lofi','Original lo-fi','simplyfocus-lofi.mp3','♫'],
 ['focus','Original focus','simplyfocus-focus.mp3','♪']
]);
export const PRESETS=Object.freeze([
 ['Rainy window',{rain:35,trees:12}],
 ['Quiet fireside',{fire:32,bowl:7}],
 ['Open coast',{ocean:35,wind:12}],
 ['Woodland',{trees:35,wind:8}],
 ['Soft focus',{rain:18,lofi:15,pink:5}],
 ['Silence',{}]
]);
const clamp=v=>Math.round(Math.min(100,Math.max(0,Number.isFinite(Number(v))?Number(v):0)));
export function cleanMix(raw){
 const values=raw?.values??{rain:25};
 return {master:clamp(raw?.master??25),values:Object.fromEntries(TRACKS.map(([id])=>[id,clamp(values?.[id])]))};
}
const mixKey=uid=>'ns-sanctuary-sound-v1:'+encodeURIComponent(uid||'guest');
export function readMix(storage,uid){try{return cleanMix(JSON.parse(storage.getItem(mixKey(uid))||'null'));}catch{return cleanMix(null);}}
export function saveMix(storage,uid,mix){const value=cleanMix(mix);storage.setItem(mixKey(uid),JSON.stringify(value));return value;}
export function layerGain(mix,id){
 const clean=cleanMix(mix),sum=Object.values(clean.values).reduce((a,b)=>a+b,0);
 return (clean.master/100)*.48*(clean.values[id]||0)/Math.max(100,sum);
}
export function quoteDeck(random=Math.random){
 const result=[...AFFIRMATIONS];
 for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
 return result;
}
export function affirmationMarkup(){
 return '<div class="san-affirmation"><p class="san-affirmation-words" data-san-quote data-phase="hidden" aria-live="off"></p><button class="san-affirmation-toggle" type="button" data-san-quote-toggle aria-pressed="true" aria-label="Hide affirmations">Hide words</button></div>';
}
export function mountAffirmations(root,{random=Math.random,windowObject=window}={}){
 const words=root.querySelector('[data-san-quote]'),toggle=root.querySelector('[data-san-quote-toggle]');
 if(!words||!toggle)return ()=>{};
 const ctl=new AbortController(),signal=ctl.signal;
 let deck=quoteDeck(random),index=0,last='',enabled=true,hideTimer=null,nextTimer=null;
 const cancel=()=>{if(hideTimer!==null)windowObject.clearTimeout(hideTimer);if(nextTimer!==null)windowObject.clearTimeout(nextTimer);hideTimer=nextTimer=null;};
 const reduced=()=>root.ownerDocument.documentElement.dataset.motion==='reduce'||windowObject.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const show=()=>{
 cancel();if(!enabled||root.ownerDocument.hidden)return;
 if(index>=deck.length){deck=quoteDeck(random);index=0;if(deck[0]===last)[deck[0],deck[1]]=[deck[1],deck[0]];}
 last=deck[index++];words.textContent=last;words.dataset.phase='visible';
 // In reduced-motion mode the words change once every two minutes, without fading.
 if(!reduced())hideTimer=windowObject.setTimeout(()=>{words.dataset.phase='hidden';},QUOTE_VISIBLE_MS);
 nextTimer=windowObject.setTimeout(show,QUOTE_INTERVAL_MS);
 };
 const hide=()=>{cancel();words.dataset.phase='hidden';};
 toggle.addEventListener('click',()=>{
 enabled=!enabled;toggle.setAttribute('aria-pressed',String(enabled));toggle.setAttribute('aria-label',enabled?'Hide affirmations':'Show affirmations');toggle.textContent=enabled?'Hide words':'Show words';
 if(enabled)show();else{hide();words.textContent='';}
 },{signal});
 root.ownerDocument.addEventListener('visibilitychange',()=>{if(root.ownerDocument.hidden)hide();else if(enabled)show();},{signal});
 windowObject.addEventListener('ns:preferences',()=>{if(enabled)show();},{signal});
 show();
 return ()=>{ctl.abort();cancel();};
}
const soundAllowed=()=>!window.nsAccountPreferences?.lowStim&&window.nsAccountPreferences?.sound!==false;
export function createSoundEngine({audioFactory=src=>new Audio(src),allowed=()=>true,onState=()=>{}}={}){
 const audio=new Map();
 let mix=cleanMix(null),active=false,disposed=false,revision=0;
 const status=(message,playing=false)=>{if(!disposed)onState({active,playing,message});};
 const pauseAll=()=>{for(const a of audio.values())a.pause();};
 const stop=(message='Soundscape stopped.',reset=false)=>{
 revision++;active=false;pauseAll();
 if(reset)for(const a of audio.values()){try{a.currentTime=0;}catch{}}
 status(message);
 };
 const update=async(next=mix)=>{
 if(disposed)return;
 mix=cleanMix(next);const ticket=++revision;
 if(!active)return;
 if(!allowed()){stop('Optional sounds are off in your account settings.');return;}
 const selected=TRACKS.filter(([id])=>layerGain(mix,id)>0);
 for(const [id,a] of audio){a.volume=layerGain(mix,id);if(!selected.some(t=>t[0]===id))a.pause();}
 if(!selected.length){status('Your mix is silent. Turn up a sound to listen.');return;}
 status('Starting your soundscape…');
 const results=await Promise.allSettled(selected.map(([id,,src])=>{
 let a=audio.get(id);
 if(!a){a=audioFactory(src);a.loop=true;a.preload='none';audio.set(id,a);}
 a.volume=layerGain(mix,id);
 let attempt;try{attempt=a.paused?a.play():undefined;}catch(err){attempt=Promise.reject(err);}return Promise.resolve(attempt).finally(()=>{if(disposed||!active||!allowed()||layerGain(mix,id)===0)a.pause();});
 }));
 // Late play promises must not restart audio after Stop, navigation or a preference change.
 for(const [id,a] of audio)if(disposed||!active||!allowed()||layerGain(mix,id)===0)a.pause();
 if(disposed||ticket!==revision)return;
 if(!allowed()){stop('Optional sounds are off in your account settings.');return;}
 const count=results.filter(r=>r.status==='fulfilled').length;
 if(!count){active=false;pauseAll();status('Sound could not start. Try pressing Start again.');return;}
 status(count===results.length?'Playing your mix.':'Some sounds could not load. The available layers are playing.',true);
 };
 return {
 get active(){return active;},
 update,
 start(next=mix){
 if(disposed)return Promise.resolve();
 mix=cleanMix(next);
 if(!allowed()){stop('Optional sounds are off in your account settings.');return Promise.resolve();}
 if(!TRACKS.some(([id])=>layerGain(mix,id)>0)){status('Choose a sound and turn up its volume first.');return Promise.resolve();}
 active=true;return update(mix);
 },
 pause(){stop('Paused. Your mix is ready when you are.');},
 stop(){stop('All sounds stopped. Your mix is still here.',true);},
 preferences(){if(!allowed())stop('Optional sounds are off in your account settings.');},
 dispose(){disposed=true;active=false;revision++;pauseAll();for(const a of audio.values()){try{a.removeAttribute('src');a.load();}catch{}}audio.clear();}
 };
}
const icon='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h2m3-5v10m4-14v18m4-14v10m3-5h2"/></svg>';
export function soundscapeMarkup(){
 return '<div class="san-sound"><button type="button" class="san-sound-toggle" data-san-sound-toggle aria-expanded="false" aria-controls="san-sound-panel" aria-label="Open soundscape">'+icon+'<span>Soundscape</span><i data-san-sound-indicator aria-hidden="true"></i></button><section id="san-sound-panel" class="san-sound-panel" aria-label="Sanctuary soundscape" hidden><div class="san-sound-head"><div><p class="life-kicker">A LITTLE QUIET</p><h2>Soundscape</h2></div><button type="button" data-san-sound-close class="san-sound-close" aria-label="Minimise soundscape">−</button></div><p class="san-sound-intro">Choose a sound or blend a few. Close this panel to keep listening.</p><label class="san-sound-master"><span>Master volume</span><output data-san-master-output>25%</output><input data-san-master type="range" min="0" max="100" value="25" aria-label="Master volume"></label><div class="san-sound-presets" aria-label="Soundscape presets">'+PRESETS.map(([label],i)=>'<button type="button" data-san-preset="'+i+'">'+label+'</button>').join('')+'</div><div class="san-sound-tracks">'+TRACKS.map(([id,label,,symbol])=>'<label class="san-sound-track"><span class="san-sound-symbol" aria-hidden="true">'+symbol+'</span><span>'+label+'</span><output data-san-volume-output="'+id+'">0%</output><input type="range" min="0" max="100" value="0" data-san-volume="'+id+'" aria-label="'+label+' volume"></label>').join('')+'</div><div class="san-sound-actions"><button class="life-action" type="button" data-san-sound-play>Start soundscape</button><button type="button" data-san-sound-stop>Stop all</button></div><p class="san-sound-status" data-san-sound-status role="status">Nothing plays until you press Start.</p></section></div>';
}
export function mountSoundscape(root,{storage,owner=null,canSave=()=>true,allowed=soundAllowed,audioFactory}={}){
 const host=root.querySelector('.san-sound');if(!host)return ()=>{};
 const ctl=new AbortController(),signal=ctl.signal,$=s=>host.querySelector(s);
 const toggle=$('[data-san-sound-toggle]'),panel=$('#san-sound-panel'),play=$('[data-san-sound-play]'),status=$('[data-san-sound-status]');
 let mix=canSave()?readMix(storage,owner):cleanMix(null);
 const engine=createSoundEngine({allowed,audioFactory,onState:s=>{
 play.textContent=s.active?'Pause soundscape':'Start soundscape';
 toggle.dataset.playing=String(s.playing);
 toggle.setAttribute('aria-label',(panel.hidden?'Open':'Minimise')+' soundscape'+(s.playing?', playing':''));
 status.textContent=s.message;
 }});
 const draw=()=>{
 $('[data-san-master]').value=String(mix.master);$('[data-san-master-output]').textContent=mix.master+'%';
 for(const [id] of TRACKS){$('[data-san-volume="'+id+'"]').value=String(mix.values[id]);$('[data-san-volume-output="'+id+'"]').textContent=mix.values[id]+'%';}
 };
 const save=()=>{if(!canSave())return;try{saveMix(storage,owner,mix);}catch{}};
 const apply=()=>{draw();save();if(engine.active)void engine.update(mix);};
 const expanded=open=>{panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',(open?'Minimise':'Open')+' soundscape'+(toggle.dataset.playing==='true'?', playing':''));if(!open)toggle.focus({preventScroll:true});};
 toggle.addEventListener('click',()=>expanded(panel.hidden),{signal});
 $('[data-san-sound-close]').addEventListener('click',()=>expanded(false),{signal});
 host.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!panel.hidden){ev.preventDefault();ev.stopPropagation();expanded(false);}},{signal});
 host.addEventListener('input',ev=>{
 const t=ev.target;
 if(t.matches('[data-san-master]'))mix.master=clamp(t.value);
 else if(t.matches('[data-san-volume]')&&TRACKS.some(([id])=>id===t.dataset.sanVolume))mix.values[t.dataset.sanVolume]=clamp(t.value);
 else return;
 apply();
 },{signal});
 host.addEventListener('click',ev=>{const b=ev.target.closest('[data-san-preset]');if(!b)return;const preset=PRESETS[Number(b.dataset.sanPreset)];if(!preset)return;mix=cleanMix({master:mix.master,values:preset[1]});apply();if(!engine.active)status.textContent='Mix ready. Press Start to listen.';},{signal});
 play.addEventListener('click',()=>{if(engine.active)engine.pause();else void engine.start(mix);},{signal});
 $('[data-san-sound-stop]').addEventListener('click',()=>engine.stop(),{signal});
 window.addEventListener('ns:preferences',()=>engine.preferences(),{signal});
 draw();
 return ()=>{ctl.abort();engine.dispose();};
}
