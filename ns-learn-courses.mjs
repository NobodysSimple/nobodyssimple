/**
 * Nobody's Simple · Learn v2 illustrated catalogue.
 * Preserve original landscape + character art composition, course-card shape,
 * hero scenery and featured visual. No invented lessons or progress.
 * Future learning material ships only through reviewed published bundles.
 */
import {LEARN_COURSES,COURSE_CATEGORIES,LESSON_FORMATS,getLearnCourse,filterLearnCourses} from './ns-learn-catalog-v2.mjs';
import {publishedLearnBundle,renderReadingLesson as renderLearnLesson} from './ns-learn-reading-player.mjs';
import {readLearnProgress,learnCourseProgress,getCurrentLearnCompletion,dueLearnReviews} from './ns-learn-progress-v2.mjs?v=csw-20261121b';
import {getLearnIndex,hasPublishedLearnCourse,loadPublishedLearnIndex,loadPublishedLearnBundle} from './ns-learn-content-v2.mjs?v=csw-20261121b';
export const LEARN_COURSE_IDEAS=LEARN_COURSES;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const image=(src,cls='',extra='')=>'<img src="'+esc(src)+'" class="'+esc(cls)+'" alt="" loading="lazy" decoding="async" '+extra+'>';
const courseHref=id=>'#learn/course/'+encodeURIComponent(id);
let rememberedQuery='';
function courseArt(course){
 return '<div class="ns-course-card__art" aria-hidden="true">'+image(course.landscape,'ns-course-card__landscape')+
 '<span class="ns-course-card__glow"></span>'+(course.companionPortrait
 ?image(course.mascot,'ns-course-card__character ns-course-card__individual')
 :'<span class="ns-course-card__character ns-course-card__companion" style="--cast-x:'+Number(course.companionX)+'%;--cast-y:'+Number(course.companionY)+'%"></span>')+
 '<span class="ns-course-card__flourish">✳</span></div>';
}
function card(course,index){
 const bundle=publishedLearnBundle(course.id),cat=COURSE_CATEGORIES.find(c=>c.id===course.category),published=getLearnIndex().courses[course.id];
 const status=bundle||hasPublishedLearnCourse(course.id)?'Lessons available':'In development';
 const progress=bundle?learnCourseProgress(bundle,readLearnProgress()):null;
 const percent=progress?.total?Math.round(progress.done/progress.total*100):0;
 return '<a class="ns-course-card" href="'+courseHref(course.id)+'" data-course-subject="'+esc(course.id)+'" data-course-status="'+(bundle||hasPublishedLearnCourse(course.id)?'published':'planned')+'" data-course-tone="'+esc(course.tone)+'" aria-labelledby="ns-course-name-'+index+'">'+
 courseArt(course)+'<div class="ns-course-card__nameplate"><h3 id="ns-course-name-'+index+'">'+esc(published?.title||course.cardTitle||course.title)+'</h3>'+
 '<span class="ns-course-card__status">'+esc(status)+'</span></div>'+
 '<small class="ns-course-card__category">'+esc(cat?.title||'Psychology')+'</small>'+
 '<p class="ns-course-card__description">'+esc(published?.description||course.description)+'</p>'+
 '<span class="ns-course-card__tutor">✿ Learn with '+esc(course.companionName)+'</span>'+
 (progress?.total?'<span class="ns-course-card__progress"><span class="ns-course-card__progress-track"><i style="width:'+percent+'%"></i></span><small>'+percent+'% read</small></span>':'')+
 '<span class="ns-course-card__arrow" aria-hidden="true">Explore course →</span></a>';
}
function sectionHead(title,description){
 return '<div class="ns-courses-section__head"><div class="ns-courses-section__heading"><h2>'+esc(title)+'</h2>'+
 '<p>'+esc(description)+'</p></div><div class="ns-courses-section__tiny-art" aria-hidden="true">✿ ────── ✿</div></div>';
}
function catalogue(root,{category='all',focusCourses=false}={}){
 const current=COURSE_CATEGORIES.some(c=>c.id===category)?category:'all';
 root.innerHTML='<div class="ns-courses-hub" data-ns-courses-hub>'+
 '<section class="ns-courses-hero" aria-labelledby="ns-courses-title">'+
 '<div class="ns-courses-hero__hills" aria-hidden="true"></div><div class="ns-courses-hero__branches" aria-hidden="true"></div>'+
 '<div class="ns-courses-hero__note"><span class="ns-courses-washi" aria-hidden="true"></span>'+
 '<p class="ns-courses-kicker">NOBODY’S SIMPLE · LEARN</p>'+
 '<h1 id="ns-courses-title">A little psychology. A lot more life.<span class="ns-courses-sparkle" aria-hidden="true">✳</span></h1>'+
 '<p>Read short conversations and discover the psychology behind everyday experiences.</p>'+
 '<a class="ns-courses-button" href="#learn/courses"><span class="ns-courses-book" aria-hidden="true">▤</span> Explore courses <span aria-hidden="true">→</span></a></div>'+
 '<div class="ns-courses-hero__figure" aria-hidden="true"><div class="ns-courses-picnic"></div>'+
 image('ns-character-reading.webp','ns-courses-hero__mascot','fetchpriority="high"')+'</div></section>'+
 '<div class="ns-courses-inner">'+
 '<section class="ns-courses-section" id="ns-course-catalogue" aria-labelledby="ns-course-catalogue-title">'+
 sectionHead('Choose your course','Pick something you want to understand. Each lesson contains a conversation and an explanation of the psychology behind it.')+
 '<p class="ns-courses-availability" role="status" data-learn-course-availability>Checking which course lessons are available…</p>'+
 '<div class="ns-catalogue-controls"><label class="ns-catalogue-search" for="ns-course-search"><span>Find a course</span>'+
 '<input id="ns-course-search" type="search" maxlength="90" autocomplete="off" placeholder="Try narcissism, rumination, ADHD, scams…" value="'+esc(rememberedQuery)+'"></label>'+
 '<nav class="ns-catalogue-filters" aria-label="Filter courses by category">'+
 COURSE_CATEGORIES.map(c=>'<a href="'+(c.id==='all'?'#learn/courses':'#learn/category/'+esc(c.id))+'" class="ns-catalogue-filter"'+(current===c.id?' aria-current="page"':'')+'>'+esc(c.title)+'</a>').join('')+'</nav></div>'+
 '<div class="ns-catalogue-count" role="status" aria-live="polite" data-catalogue-count></div>'+
 '<div class="ns-courses-grid" data-course-results></div>'+
 '<p class="ns-catalogue-empty" data-empty hidden>No courses match that search. Try another word or choose All courses.</p>'+
 '</section>'+
 '<footer class="ns-courses-ending">'+image('ns-character-hiking.webp','ns-courses-ending__character')+
 '<div class="ns-courses-ending__copy"><span class="ns-courses-kicker">LEARN AT YOUR OWN PACE</span>'+
 '<h2>Start with what interests you.</h2><p>Read in order or choose the lessons that interest you. There are no quizzes or scores.</p></div></footer>'+
 '</div></div>';
 const input=root.querySelector('#ns-course-search'),grid=root.querySelector('[data-course-results]'),count=root.querySelector('[data-catalogue-count]'),empty=root.querySelector('[data-empty]');
 const update=()=>{
  rememberedQuery=input.value;
  const result=filterLearnCourses({category:current,query:rememberedQuery});
  const available=Object.keys(getLearnIndex().courses).length;
  const availability=root.querySelector('[data-learn-course-availability]');
  if(availability)availability.textContent=available?available+' courses currently offer readable lessons. Open a course to see its published lessons and any modules still in development.':'Checking lesson availability…';
  grid.innerHTML=result.map(card).join('');
  count.textContent=result.length+' '+(result.length===1?'course':'courses')+' found';
  empty.hidden=!!result.length;
 };
 input.addEventListener('input',update);
 update();
 if(focusCourses)requestAnimationFrame(()=>{
  const section=root.querySelector('#ns-course-catalogue');
  if(!section?.isConnected)return;
  section.scrollIntoView({behavior:'instant',block:'start'});
  section.querySelector('h2')?.setAttribute('tabindex','-1');
  section.querySelector('h2')?.focus({preventScroll:true});
 });
}
// Reading progress is based on the current published lesson versions, not visits.
export function coursePosition(bundle,records={}){
 const units=(bundle?.modules||[]).map((module,index)=>{
  const lessons=module.lessons.map((lesson,lessonIndex)=>({lesson,index:lessonIndex,done:!!getCurrentLearnCompletion(bundle,lesson,records)}));
  return {module,index,lessons,done:lessons.filter(l=>l.done).length,total:lessons.length};
 });
 const total=units.reduce((n,u)=>n+u.total,0),done=units.reduce((n,u)=>n+u.done,0);
 const current=units.find(u=>u.done<u.total)||null;
 const next=current?.lessons.find(l=>!l.done)||null;
 return {units,total,done,percent:total?Math.floor(done/total*100):0,current,next,finished:total>0&&done===total,unitsDone:units.filter(u=>u.total>0&&u.done===u.total).length};
}
const lessonHref=(id,lesson)=>'#learn/lesson/'+encodeURIComponent(id)+'/'+encodeURIComponent(lesson.id);
const progressBar=(done,total,label)=>'<progress class="ns-course-progress-bar" max="'+Math.max(1,total)+'" value="'+done+'" aria-label="'+esc(label)+'"></progress>';
function detail(root,id){
 const course=getLearnCourse(id);if(!course){root.innerHTML='<div class="ns-courses-hub"><div class="ns-courses-inner ns-catalogue-detail"><h1>Course not found</h1><p>This course is not in the catalogue.</p><a href="#learn/courses">Browse all courses →</a></div></div>';return;}
 const bundle=publishedLearnBundle(id),cat=COURSE_CATEGORIES.find(c=>c.id===course.category),records=readLearnProgress();
 const pos=coursePosition(bundle,records),{current,next,finished}=pos;
 const activeUnit=current?.index??(finished?pos.units.findLastIndex(u=>u.total>0):-1);
 const lessonMarkup=bundle&&pos.total?'<div class="ns-catalogue-published">'+
 '<div class="ns-path-intro"><div><h2 id="ns-course-lessons">Course units</h2><p>Select any unit to show its lessons. Read in order or choose what interests you.</p></div><span class="ns-path-unit-count">'+pos.unitsDone+' / '+pos.units.filter(u=>u.total>0).length+' units complete</span></div>'+
 '<div class="ns-atlas-syllabus-search"><label for="ns-atlas-search">Find a lesson</label><input id="ns-atlas-search" type="search" maxlength="100" autocomplete="off" placeholder="Search lesson titles"><span data-match-count role="status"></span></div>'+
 '<div class="ns-course-unit-list">'+pos.units.map(u=>{
  const active=u.index===activeUnit&&!finished,complete=u.total>0&&u.done===u.total;
  const state=!u.total?'unavailable':complete?'complete':active?'current':u.done?'started':'upcoming';
  const label=!u.total?'No published lessons':complete?'Complete':active?'Current unit':u.done?'In progress':'Not started';
  return '<details class="ns-catalogue-module ns-atlas-path-unit ns-progress-unit" data-unit-state="'+state+'" data-unit-kind="'+esc(u.module.kind||'applied')+'"'+(u.index===activeUnit?' open':'')+'><summary><span class="ns-unit-number" aria-hidden="true">'+(complete?'✓':String(u.index+1).padStart(2,'0'))+'</span><span class="ns-unit-text"><span class="ns-unit-meta">UNIT '+(u.index+1)+' · '+label+'</span><strong>'+esc(u.module.title)+'</strong><span class="ns-unit-meter">'+progressBar(u.done,u.total,'Unit '+(u.index+1)+' reading progress')+'<span>'+u.done+' / '+u.total+' read</span></span></span><span class="ns-unit-toggle"><span class="ns-unit-show">Show lessons</span><span class="ns-unit-hide">Hide lessons</span><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span></summary><div class="ns-atlas-path-unit__links">'+
  u.lessons.map(l=>{
   const isNext=l.lesson.id===next?.lesson.id;
   return '<a class="ns-progress-lesson" data-lesson-state="'+(l.done?'done':isNext?'next':'unread')+'" href="'+lessonHref(id,l.lesson)+'"'+(isNext?' aria-current="step"':'')+'><span class="ns-atlas-path-unit__marker" aria-hidden="true">'+(l.done?'✓':String(l.index+1).padStart(2,'0'))+'</span><span class="ns-lesson-label"><strong>'+esc(l.lesson.title)+'</strong><small>Lesson '+(l.index+1)+' of '+u.total+' · '+(l.done?'Read':isNext?'Next lesson':'Not read yet')+'</small></span><span class="ns-lesson-action">'+(l.done?'Read again':isNext?'Continue':'Read')+' <span aria-hidden="true">→</span></span></a>';
  }).join('')+(!u.total?'<p>No reading lessons have been published in this unit yet.</p>':'')+'</div></details>';
 }).join('')+'</div></div>':'<div class="ns-catalogue-coming"><strong>'+(hasPublishedLearnCourse(id)?'Loading published lessons…':'Lessons are being developed')+'</strong><p>Reading lessons will appear here when the material is published.</p><a href="#learn/courses">Explore another course →</a></div>';
 const summary=pos.total?'<div class="ns-course-overview"><div class="ns-overview-heading"><strong>Your course progress</strong><span>'+pos.percent+'%</span></div>'+progressBar(pos.done,pos.total,'Overall course reading progress')+'<p>'+pos.done+' of '+pos.total+' published lessons read</p></div>'+
 (next?'<div class="ns-course-next"><span class="ns-next-kicker">UNIT '+(current.index+1)+' OF '+pos.units.length+' · LESSON '+(next.index+1)+' OF '+current.total+'</span><strong>'+esc(current.module.title)+'</strong><p>Next: '+esc(next.lesson.title)+'</p><a class="ns-learn-detail-start" href="'+lessonHref(id,next.lesson)+'">'+(pos.done?'Continue learning':'Start learning')+' <span aria-hidden="true">→</span></a></div>':'<div class="ns-course-next ns-course-finished"><strong>✓ Course complete</strong><p>You’ve read all currently published lessons. You can revisit any lesson below.</p></div>'):
 '<span class="ns-catalogue-development">'+(hasPublishedLearnCourse(id)?'Loading published lessons…':'In development · No lessons published yet')+'</span>';
 root.innerHTML='<div class="ns-courses-hub"><div class="ns-courses-inner ns-catalogue-detail ns-course-progress-page">'+
 '<a class="ns-catalogue-back" href="#learn/courses">← All courses</a>'+
 '<div class="ns-catalogue-detail-hero"><div class="ns-catalogue-detail-image" data-course-subject="'+esc(course.id)+'">'+courseArt(course)+'</div>'+
 '<div class="ns-catalogue-detail-copy"><span class="ns-courses-kicker">'+esc(cat?.title||'Psychology')+' · COURSE '+String(LEARN_COURSES.indexOf(course)+1).padStart(2,'0')+'</span>'+
 '<h1>'+esc(bundle?.title||course.title)+'</h1><p>'+esc(bundle?.description||course.description)+'</p>'+summary+'</div></div>'+
 '<section class="ns-catalogue-syllabus" aria-label="Course lessons">'+lessonMarkup+'</section>'+
 '<details class="ns-course-themes"><summary>What you’ll explore <span aria-hidden="true">⌄</span></summary><ul>'+course.focus.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul><p>These are course themes; progress only counts lessons that are actually published.</p></details>'+
 '</div></div>';
 const find=root.querySelector('#ns-atlas-search');
 if(find){
  const groups=[...root.querySelectorAll('.ns-atlas-path-unit')],counter=root.querySelector('[data-match-count]');
  let previous=null;
  find.addEventListener('input',()=>{
   const q=find.value.toLocaleLowerCase('en').trim();let matches=0;
   if(q&&!previous)previous=groups.map(g=>g.open);
   groups.forEach((group,index)=>{
    const links=[...group.querySelectorAll('.ns-atlas-path-unit__links a')];let found=0;
    links.forEach(a=>{const hit=!q||a.textContent.toLocaleLowerCase('en').includes(q);a.hidden=!hit;if(hit){matches++;found++;}});
    group.hidden=!!q&&!found;
    if(q&&found)group.open=true;
    if(!q&&previous)group.open=previous[index];
   });
   if(!q)previous=null;
   if(counter)counter.textContent=q?matches+' matching '+(matches===1?'lesson':'lessons'):'';
  });
 }
}
function how(root){
 root.innerHTML='<div class="ns-courses-hub"><div class="ns-courses-inner ns-catalogue-detail"><a class="ns-catalogue-back" href="#learn">← Learn</a><section class="ns-catalogue-how"><span class="ns-courses-kicker">OUR LEARNING METHOD</span><h1>Read a conversation. Understand the psychology.</h1><p>Choose any course and read at your own pace. Each lesson begins with a fictional exchange, followed by an explanation of the process, its context and its limits. There are no games, quizzes or scores.</p><a class="ns-courses-feature__link" href="#learn/courses">Browse courses →</a></section></div></div>';
}
function review(root){
 root.innerHTML='<div class="ns-courses-hub"><div class="ns-courses-inner ns-catalogue-detail"><a class="ns-catalogue-back" href="#learn">← Learn</a><section class="ns-catalogue-how"><h1>Revisit a lesson</h1><p>All lessons remain available to reread whenever you wish. There are no scheduled tests.</p><a class="ns-courses-feature__link" href="#learn/courses">Browse courses →</a></section></div></div>';
}
/** Routes never require a build-time import for new courses. The static index
 * is read after initial paint, then only the selected course JSON is loaded. */
export function renderCourseHub(root,{focusCourses=false,route=[]}={}){
 if(!root)return;
 const ticket=(root.__learnLoadTicket||0)+1;
 root.__learnLoadTicket=ticket;
 const [section='',id='',extra='']=route;
 const current=()=>root.__learnLoadTicket===ticket&&(root.isConnected!==false);
 if(section==='course')detail(root,id);
 else if(section==='how-it-works')how(root);
 else if(section==='review'&&!id)review(root);
 else if(section==='lesson'||section==='review'&&id){
  root.innerHTML='<div class="ns-courses-hub"><div class="ns-courses-inner ns-catalogue-detail" data-lesson-host></div></div>';
  renderLearnLesson(root.querySelector('[data-lesson-host]'),id,extra,{review:section==='review'});
 }else catalogue(root,{category:section==='category'?id:'all',focusCourses});
 // No network on Node/test imports or on static previews.
 if(typeof window==='undefined'||!window.fetch||section==='how-it-works')return;
 const markError=message=>{
  if(!current())return;
  const notice=root.querySelector('.ns-catalogue-development, .ns-catalogue-coming strong, .ns-learn-no-lesson p');
  if(notice)notice.textContent='Could not load published course content: '+message;
 };
 void (async()=>{
  try{
   await loadPublishedLearnIndex({refresh:true});
   if(!current())return;
   if(section==='course'){
    if(hasPublishedLearnCourse(id))await loadPublishedLearnBundle(id);
    if(current())detail(root,id);
   }else if(section==='lesson'||section==='review'&&id){
    if(hasPublishedLearnCourse(id))await loadPublishedLearnBundle(id);
    if(current())renderLearnLesson(root.querySelector('[data-lesson-host]'),id,extra,{review:section==='review'});
   }else if(section==='review'){
    if(current())review(root);
   }else{
    // Refresh only the cards, preserving the active search/filter and scroll.
    const search=root.querySelector('#ns-course-search');
    if(search&&current())search.dispatchEvent(new Event('input',{bubbles:true}));
   }
  }catch(err){markError(err.message);}
 })();
}
