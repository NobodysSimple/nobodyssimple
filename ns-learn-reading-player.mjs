import {getLearnContent} from './ns-learn-content-v2.mjs?v=csw-20261121b';
import {getLearnCourse} from './ns-learn-catalog-v2.mjs';
import {readingMarkup,readingAvatar} from './ns-learn-reading.mjs';
import {depthReadingMarkup,attachDepthHomework} from './ns-learn-depth.mjs';
import {readLearnProgress,getCurrentLearnCompletion,saveReadingCompletion} from './ns-learn-progress-v2.mjs?v=csw-20261121b';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const publishedLearnBundle=id=>getLearnCourse(id)?getLearnContent(id):null;
export function renderReadingLesson(root,courseId,lessonId){
 if(!root)return;
 const bundle=publishedLearnBundle(courseId),course=getLearnCourse(courseId),home='#learn/course/'+encodeURIComponent(courseId);
 const lessons=bundle?.modules.flatMap(m=>m.lessons)||[],index=lessons.findIndex(l=>l.id===lessonId),lesson=lessons[index];
 if(!lesson){root.innerHTML='<section class="ns-learn-no-lesson"><a href="'+home+'">← Back to course</a><h1>'+(bundle?'Lesson not found':'Opening lesson…')+'</h1><p>'+(bundle?'This lesson is not available at that address.':'Loading published reading material.')+'</p></section>';return;}
 const module=bundle.modules.find(m=>m.lessons.includes(lesson));
 const href=l=>'#learn/lesson/'+encodeURIComponent(courseId)+'/'+encodeURIComponent(l.id);
 const done=!!getCurrentLearnCompletion(bundle,lesson,readLearnProgress());
 root.innerHTML='<div class="ns-reading-page"><nav class="ns-reading-nav"><a href="'+home+'">← '+e(bundle.title)+'</a></nav><header class="ns-reading-header"><p class="ns-courses-kicker">'+e(module?.title||'Course lesson')+'</p><h1>'+e(lesson.title)+'</h1><p>'+(lesson.atlasRecord?.id==='01-022'?'Choose the side of the exchange you want to understand, then explore the theory and practise a response.':'Read the exchange, then explore the psychology behind it.')+'</p></header>'+(depthReadingMarkup(lesson,course,readingAvatar)||readingMarkup(lesson,course))+'<footer class="ns-reading-footer"><button type="button" class="ns-courses-button" data-reading-done '+(done?'disabled':'')+'>'+(done?'✓ Read':'Mark as read')+'</button><span role="status" data-reading-status></span><nav aria-label="Other lessons">'+(index>0?'<a href="'+href(lessons[index-1])+'">← Previous lesson</a>':'<a href="'+home+'">← Course contents</a>')+(index+1<lessons.length?'<a href="'+href(lessons[index+1])+'">Next lesson →</a>':'<a href="'+home+'">Course contents →</a>')+'</nav></footer></div>';
 attachDepthHomework(root);
 root.querySelector('[data-reading-done]').addEventListener('click',ev=>{const result=saveReadingCompletion(bundle,lesson);const status=root.querySelector('[data-reading-status]');if(result.ok){ev.target.textContent='✓ Read';ev.target.disabled=true;status.textContent='Reading progress saved.';}else status.textContent=result.error;});
}
