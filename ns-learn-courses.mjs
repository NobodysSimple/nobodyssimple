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
function detail(root,id){
 const course=getLearnCourse(id);if(!course){root.innerHTML='<div class="ns-courses-hub"><div class="ns-courses-inner ns-catalogue-detail"><h1>Course not found</h1><p>This course is not in the catalogue.</p><a href="#learn/courses">Browse all courses →</a></div></div>';return;}
 const bundle=publishedLearnBundle(id),cat=COURSE_CATEGORIES.find(c=>c.id===course.category);
 const records=readLearnProgress();
 const completed=bundle?learnCourseProgress(bundle,records):null;
 const allLessons=bundle?bundle.modules.flatMap(m=>m.lessons):[];
 const nextLesson=allLessons.find(l=>!getCurrentLearnCompletion(bundle,l,records))||allLessons[0];
 const nextHref=nextLesson?'#learn/lesson/'+encodeURIComponent(id)+'/'+encodeURIComponent(nextLesson.id):'#learn/courses';
 const activeModule=bundle?.modules.findIndex(m=>m.lessons.some(l=>l.id===nextLesson?.id))??0;
 const lessonMarkup=bundle?'<div class="ns-catalogue-published">'+
 '<p class="ns-catalogue-published__status">'+completed.done+' of '+completed.total+' lessons read</p>'+
 (bundle.strategyCurriculum?'<div class="ns-atlas-syllabus-search"><label for="ns-atlas-search">Find a particular technique</label><input id="ns-atlas-search" type="search" maxlength="100" autocomplete="off" placeholder="e.g. gaslighting, reassurance, boundaries"><span data-match-count>'+completed.total+' lessons in this course</span></div>':'')+
 (nextLesson?'<a class="ns-atlas-next-skill" href="'+nextHref+'"><span>✿ '+(completed.done?'CONTINUE YOUR PATH':nextLesson.authoringType==='contingent-self-worth'?'START YOUR UNIT':'START READING')+'</span><strong>'+esc(nextLesson.title)+'</strong><small>'+(nextLesson.authoringType==='contingent-self-worth'?'Read the story and its explanation →':'Conversation and psychological explanation →')+'</small></a>':'')+
 bundle.modules.map((m,i)=>'<details class="ns-catalogue-module ns-atlas-path-unit" data-unit-kind="'+(m.kind==='authored'?'authored':m.kind==='review'?'review':m.kind==='strategy'?'strategy':m.kind==='foundation'?'foundation':'applied')+'"'+(i===activeModule?' open':'')+'><summary><span class="ns-catalogue-unit__phase">'+(m.kind==='authored'?'AUTHORED PSYCHOLOGY UNIT':m.kind==='review'?'READING RECAPS':m.kind==='strategy'?'STRATEGY COLLECTION':m.kind==='foundation'?'FOUNDATIONS':'APPLIED CASE')+'</span><strong>Unit '+(i+1)+' · '+esc(m.title)+'</strong><small>'+m.lessons.filter(l=>!!getCurrentLearnCompletion(bundle,l,records)).length+' / '+m.lessons.length+' read</small></summary><div class="ns-atlas-path-unit__links">'+
 m.lessons.map(l=>'<a href="#learn/lesson/'+encodeURIComponent(id)+'/'+encodeURIComponent(l.id)+'"'+(l.id===nextLesson?.id?' aria-current="step"':'')+'><span class="ns-atlas-path-unit__marker" aria-hidden="true">'+(getCurrentLearnCompletion(bundle,l,records)?'✓':'○')+'</span>'+esc(l.title)+' <span aria-hidden="true">→</span></a>').join('')+'</div></details>').join('')+'</div>':
 '<div class="ns-catalogue-coming"><strong>Lessons are being developed</strong>'+
 '<p>This is a course outline. Reading lessons will appear when the material is published.</p>'+
 '<a href="#learn/courses">Explore another course →</a></div>';
 root.innerHTML='<div class="ns-courses-hub"><div class="ns-courses-inner ns-catalogue-detail">'+
 '<a class="ns-catalogue-back" href="#learn/courses">← All courses</a>'+
 '<div class="ns-catalogue-detail-hero"><div class="ns-catalogue-detail-image" data-course-subject="'+esc(course.id)+'">'+courseArt(course)+'</div>'+
 '<div class="ns-catalogue-detail-copy"><span class="ns-courses-kicker">'+esc(cat?.title||'Psychology')+' · COURSE '+String(LEARN_COURSES.indexOf(course)+1).padStart(2,'0')+'</span>'+
 '<h1>'+esc(bundle?.title||course.title)+'</h1><p>'+esc(bundle?.description||course.description)+'</p>'+
 (bundle?'<div class="ns-learn-detail-progress"><span><strong>'+completed.done+'</strong> of '+completed.total+' lessons read</span><span class="ns-learn-detail-progress__bar" role="progressbar" aria-label="Course completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(completed.total?completed.done/completed.total*100:0)+'"><i style="width:'+Math.round(completed.total?completed.done/completed.total*100:0)+'%"></i></span></div><a class="ns-learn-detail-start" href="'+nextHref+'"><span aria-hidden="true">▶</span> '+(completed.done?'Continue learning':'Start learning')+' <span aria-hidden="true">→</span></a>':'<span class="ns-catalogue-development">'+(hasPublishedLearnCourse(id)?'Loading published lessons…':'In development · No lessons published yet')+'</span>')+
 '<div class="ns-catalogue-tutor"><span class="ns-courses-kicker">YOUR COURSE COMPANION</span>'+
 '<strong>'+esc(course.companionName)+'</strong><span>“'+esc(course.companionQuote)+'”</span>'+
 '<small>Meet the course companion. Read alongside '+esc(course.companionName)+' as you explore how people reason through difficult situations.</small>'+
 '</div></div></div>'+
 '<div class="ns-catalogue-detail-columns"><section class="ns-catalogue-outline"><span class="ns-courses-kicker">PLANNED LEARNING THEMES</span>'+
 '<h2>What you’ll explore</h2><p>'+(bundle?.authoredUnitCount?'Begin with the complete contingent self-worth unit. The other strategy lessons remain here whenever you want to explore a new process.':bundle?.strategyCurriculum?'Each strategy has its own reading lesson, organised by theme.':'The foundations are available to read. Later units build on these themes.')+'</p>'+
 '<div class="ns-catalogue-focus">'+course.focus.map((t,i)=>'<div><span>'+String(i+1).padStart(2,'0')+'</span><strong>'+esc(t)+'</strong></div>').join('')+'</div></section>'+
 '<section class="ns-catalogue-outline"><span class="ns-courses-kicker">THE COURSE JOURNEY</span><h2>How you’ll learn</h2>'+
 '<p>'+(bundle?.authoredUnitCount?'Follow a continuing story, with an explanation of the psychological processes behind each exchange.':bundle?.strategyCurriculum?'Read a fictional conversation, then explore the psychological process, alternative explanations and possible responses.':'Each course introduces concepts through conversations and explanations.')+'</p>'+
 '<div class="ns-catalogue-phases"><span>Read the conversation</span><span>Understand the psychology</span></div>'+
 '<a href="#learn/how-it-works">See our learning method →</a></section></div>'+
 '<section class="ns-catalogue-syllabus"><h2>Course lessons</h2>'+lessonMarkup+'</section>'+
 '<div class="ns-catalogue-detail-bottom"><a href="#learn/courses">← Browse other courses</a></div>'+
 '</div></div>';
 const find=root.querySelector('#ns-atlas-search');
 if(find){
  const groups=[...root.querySelectorAll('.ns-atlas-path-unit')];
  const counter=root.querySelector('[data-match-count]');
  find.addEventListener('input',()=>{
   const q=find.value.toLocaleLowerCase('en').trim();
   let matches=0;
   groups.forEach(group=>{
    const links=[...group.querySelectorAll('.ns-atlas-path-unit__links a')];
    let found=0;
    links.forEach(a=>{const hit=!q||a.textContent.toLocaleLowerCase('en').includes(q);a.hidden=!hit;if(hit){matches++;found++;}});
    group.hidden=!found;
    if(q&&found)group.open=true;
   });
   if(counter)counter.textContent=matches+' '+(matches===1?'lesson':'lessons')+' found';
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
