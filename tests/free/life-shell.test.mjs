import test from 'node:test';
import assert from 'node:assert/strict';
import {bannerMarkup,characterMarkup,directionBetween,saveTriumph,triumphRecords,groundingMarkup,savedMilestones,levelFromMilestones,returnMarkup,communityMarkup} from '../../ns-life-shell.mjs';
import {readWorkspace} from '../../ns-field-guide-workspace-data.mjs';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
test('character is the hub, with thirteen domains, one class and real directions',()=>{const html=characterMarkup(readWorkspace(storage()).data);assert.equal((html.match(/class="life-slot"/g)||[]).length,13);assert.equal((html.match(/data-life-domain="class"/g)||[]).length,1);for(const r of ['#guide','#lifestyle','#grounding','#navigate'])assert.equal(html.split('href="'+r+'"').length,2);assert.match(html,/<dialog/);});
test('banner switches to the existing canonical destinations',()=>{const html=bannerMarkup({nickname:'<script>'});for(const r of ['#blog','#learn','#triumphs','#home'])assert.ok(html.includes('href="'+r+'"'));assert.doesNotMatch(html,/<script>/);assert.equal(directionBetween('#home','#guide'),'left');assert.equal(directionBetween('#home','#lifestyle'),'right');assert.equal(directionBetween('#home','#grounding'),'down');assert.equal(directionBetween('#grounding','#home'),'up');});
test('triumphs are private user-authored records, not scores',()=>{const s=storage();const r=saveTriumph(s,'gratitude','A moment','A friend listened');assert.equal(r.visibility,'private');assert.equal(triumphRecords(readWorkspace(s).data).length,1);assert.throws(()=>saveTriumph(s,'unknown','x','y'));assert.throws(()=>saveTriumph(s,'achievement','',''));});
test('grounding links to existing optional activities and does not autoplay',()=>{const html=groundingMarkup();for(const r of ['#tool/grounding','#lifestyle/focus','#stim-space','#wisbody'])assert.ok(html.includes('href="'+r+'"'));assert.doesNotMatch(html,/autoplay/);});

test('milestones count actual completion records, not attempts or reviews',()=>{const s=storage();s.setItem('ns-account-learning-v2',JSON.stringify({a:{type:'learn-completion',courseId:'c',lessonId:'a'},b:{type:'learn-completion',courseId:'c',lessonId:'a'},c:{type:'learn-review',courseId:'c',lessonId:'b'}}));s.setItem('ns-lifestyle-practice-v1',JSON.stringify({history:[{taskId:'x',completedAt:'2026-12-07T10:00:00Z'},{taskId:'y'}]}));assert.deepEqual(savedMilestones(s),{lessons:1,practices:1});});

test('activity level counts completed work only, five activities per level',()=>{assert.deepEqual(levelFromMilestones({lessons:4,practices:3}),{level:2,progress:2,total:7});assert.equal(levelFromMilestones().level,1);assert.equal(levelFromMilestones({lessons:-5}).level,1);});
test('directional pages have the inverse return arrow and community has both sections',()=>{for(const [r,d] of [['guide','right'],['lifestyle','left'],['grounding','up']]){assert.match(returnMarkup('#'+r),new RegExp('life-return-'+d));assert.match(returnMarkup('#'+r),/href="#home"/);}assert.equal(returnMarkup('#home'),'');for(const r of ['learn','triumphs','blog','discussion','post','account'])assert.match(returnMarkup('#'+r),/life-return-right/);assert.equal(communityMarkup('#blog'),'');assert.equal(communityMarkup('#discussion'),'');assert.match(communityMarkup('#discussion/example'),/href="#blog"/);});

test('header identity, settings and sensible destinations use the existing activity level and routes',()=>{
 const html=bannerMarkup({nickname:'Test',signedIn:true},'#messages',{banner:'waves',hat:'beanie'},{lessons:9,practices:1});
 assert.match(html,/Power level 3/);assert.match(html,/life-brand-portrait/);assert.match(html,/Test/);
 assert.match(html,/aria-label="Settings"/);assert.match(html,/href="#account\/appearance"/);assert.match(html,/href="#account\/privacy"/);
 for(const route of ['#questionnaires','#account/maps','#classic-home'])assert.ok(!html.includes('href="'+route+'"'));
 const nav=html.match(/<nav class="life-top-tabs"[^>]*>(.*?)<\/nav>/s)[1];
 assert.deepEqual([...nav.matchAll(/href="#([^"]+)"/g)].map(x=>x[1]),['home','guide','learn','triumphs','blog','messages']);
 assert.match(nav,/Notepad/);assert.match(nav,/href="#messages" aria-current="page"/);
 assert.match(bannerMarkup({locked:true,nickname:'Locked'},'#home',{}, {lessons:999}),/Power level Locked/);
});
test('Daily check-in precedes the secondary challenge and banner is customisable',()=>{
 const html=characterMarkup(readWorkspace(storage()).data);assert.ok(html.indexOf('data-ns-open-checkin')<html.indexOf('href="#navigate"'));assert.match(html,/data-life-gear="banner"/);assert.match(html,/Notepad/);
});
