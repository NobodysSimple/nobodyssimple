import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readingForLesson,readingMarkup,inferThreadMode,personaliseReading} from '../../ns-learn-reading.mjs';
import {buildStrategyBundle} from '../../ns-strategy-curriculum.mjs';
import {getLearnCourse} from '../../ns-learn-catalog-v2.mjs';
const read=path=>JSON.parse(readFileSync(new URL('../../'+path,import.meta.url),'utf8'));
const atlas=read('learn-content/strategy-atlas.json');
const stories=read('learn-content/strategy-featured-cases.json').cases;
test('explicit display mode overrides inference; inner voices and interpersonal speakers differ',()=>{
 const thoughts={turns:[{speaker:'Critical voice',text:'A'},{speaker:'Reflective voice',text:'B'}]};
 assert.equal(inferThreadMode(thoughts),'thoughts');
 assert.equal(inferThreadMode({...thoughts,mode:'messages'},'An internal conversation'),'messages');
 assert.equal(inferThreadMode({turns:[{speaker:'Iris'},{speaker:'Friend'}]}),'messages');
});
test('all published strategy lessons render conversation bubbles and explanatory prose',()=>{
 let count=0,authored=0;
 for(const id of Object.keys(atlas.courses)){
  const bundle=buildStrategyBundle({id,version:1,title:id,modules:[]},{atlas,stories});
  const opening=bundle.modules[0].lessons[0];
  assert.equal(readingForLesson(opening).editorial,'authored',id+' opening');
  for(const lesson of bundle.modules.flatMap(m=>m.lessons)){
   count++;
   const reading=readingForLesson(lesson,'Alex'),html=readingMarkup(lesson,'Alex');
   if(reading.editorial==='authored')authored++;
   assert.ok(reading.threads.every(t=>t.turns.length>=2&&t.turns.every(x=>x.speaker&&x.text)),lesson.id);
   assert.ok(reading.essay.some(b=>b.paragraphs.length),lesson.id);
   assert.match(html,/ns-reading-thread--(?:thoughts|messages)/);
   assert.match(html,/ns-reading-essay/);
   assert.match(html,/ns-reading-options/);
   assert.ok(reading.options.length>=2);
   assert.doesNotMatch(reading.context,/\b(?:college|school|classroom|lecturer|manager|colleague|promotion|supervisor|assignment|job|workplace|shift|customer|student)\b/i);
   assert.doesNotMatch(html,/ns-atlas-lesson__thread|<fieldset|<input|<button/);
  }
 }
 assert.equal(count,1752);
 assert.ok(authored>=45);
});
test('mental camera is an internal dialogue with a substantive and sourced explanation',()=>{
 const lesson={title:'Mental camera image',atlasRecord:{id:'10-003'}};
 const r=readingForLesson(lesson);
 assert.equal(r.threads[0].mode,'thoughts');
 assert.ok(r.essay.flatMap(x=>x.paragraphs).join(' ').split(/\s+/).length>100);
 assert.ok(r.options.length>=2);
 assert.ok(r.sources.some(x=>x.includes('nice.org.uk')));
 const html=readingMarkup(lesson);
 assert.match(html,/ns-reading-thread--thoughts/);
 assert.doesNotMatch(html,/is-other/);
});
test('existing self-worth lessons remain readable and classify inner fallback exchanges correctly',()=>{
 const unit=read('learn-content/contingent-self-worth-unit.json');
 for(const l of [unit.intro,...unit.lessons,...unit.reviews]){
  const r=readingForLesson({...l,authoringType:'contingent-self-worth'});
  assert.ok(r.threads.length&&r.essay.length&&r.options.length,l.id);
  if(l.id==='csw-introduction'||l.id==='csw-lesson-6'||l.id==='csw-review-3')assert.equal(inferThreadMode(r.threads[0],r.context),'thoughts');
 }
});

test('all strategy readings use their canonical course companion and actual thumbnail asset',()=>{
 for(const [id,course] of Object.entries(atlas.courses)){
  const guide=getLearnCourse(id);
  assert.ok(guide,id);
  for(const record of course.strategies){
   const lesson={id:record.id,title:record.title,atlasRecord:record};
   const r=personaliseReading(readingForLesson(lesson,guide),lesson,guide);
   for(const t of r.threads){
    assert.ok(t.turns.some(x=>x.role==='companion'),record.id);
    assert.ok(t.turns.filter(x=>x.role==='companion').every(x=>x.speaker.startsWith(guide.companionName)),record.id);
    if(t.mode==='thoughts')assert.ok(t.turns.every(x=>x.role==='companion'),record.id);
    else assert.ok(t.turns.some(x=>x.role==='other'),record.id);
   }
   const html=readingMarkup(lesson,guide);
   assert.match(html,/ns-reading-avatar--companion/);
   assert.ok(html.includes(guide.companionPortrait?guide.mascot:'--cast-x:'+guide.companionX+'%;--cast-y:'+guide.companionY+'%'));
  }
 }
});
test('supporting person speaking first does not become the course companion',()=>{
 const record=atlas.courses.manipulation.strategies.find(x=>x.id==='02-X002');
 const guide=getLearnCourse('manipulation'),lesson={id:record.id,title:record.title,atlasRecord:record};
 const r=personaliseReading(readingForLesson(lesson,guide),lesson,guide);
 assert.equal(r.threads[0].turns[0].role,'other');
 assert.equal(r.threads[0].turns[1].speaker,'Ari');
 assert.equal(r.threads[0].turns[1].role,'companion');
});
test('self-worth readings follow Poppy and preserve supporting roles',()=>{
 const unit=read('learn-content/contingent-self-worth-unit.json'),guide=getLearnCourse('self-esteem');
 for(const l of [unit.intro,...unit.lessons,...unit.reviews]){
  const lesson={...l,authoringType:'contingent-self-worth'};
  const r=personaliseReading(readingForLesson(lesson,guide),lesson,guide);
  assert.ok(r.threads.every(t=>t.turns.some(x=>x.role==='companion'&&x.speaker.startsWith('Poppy'))));
  if(l.id==='csw-lesson-7')assert.equal(r.threads[0].turns[0].role,'other');
 }
});
test('course detail removes separate companion textbox',()=>{
 const source=readFileSync(new URL('../../ns-learn-courses.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(source,/YOUR COURSE COMPANION|class="ns-catalogue-tutor"/);
});
