// Long-form reading pages. No score, no mandatory tasks, no stored personal answers.
import {narcissismDepth,literature} from './learn-content/narcissism-depth.mjs';
import {reputationRepairModels} from './learn-content/reputation-repair-models.mjs';
import {reputationPerspectiveMarkup,attachReputationPerspectives} from './ns-reputation-perspectives.mjs';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p=x=>'<p>'+esc(x)+'</p>';
const label=x=>'<p class="ns-courses-kicker">'+esc(x)+'</p>';
const section=(title,body,cls='')=>'<section class="ns-depth-section '+cls+'"><h2>'+esc(title)+'</h2>'+body+'</section>';
const headings=(items)=>items.map(([title,body])=>'<section><h3>'+esc(title)+'</h3>'+p(body)+'</section>').join('');
const modelFlow=steps=>'<ol class="ns-theory-flow">'+steps.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol>';
const modelBranches=branches=>'<div class="ns-theory-fork">'+branches.map(b=>'<div class="ns-theory-branch"><h4>'+esc(b.label)+'</h4>'+modelFlow(b.steps)+(b.outcome?p(b.outcome):'')+'</div>').join('')+'</div>';
export function reputationTheoryMarkup(){
 const d=reputationRepairModels;
 return p(d.intro)+d.models.map(m=>'<section class="ns-theory-model"><h3>'+esc(m.title)+'</h3><p class="ns-theory-name">'+esc(m.theory)+'</p>'+m.body.map(p).join('')+'<figure class="ns-theory-diagram"><figcaption>Applied to the birthday conversation</figcaption>'+(m.flow?modelFlow(m.flow):modelBranches(m.contrast))+'</figure><div class="ns-theory-sources">'+m.sources.map(([name,url])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+' ↗</a>').join('')+'</div></section>').join('')+
 '<section class="ns-theory-model ns-theory-integrated"><h3>'+esc(d.integrationTitle)+'</h3>'+p(d.integrationIntro)+'<figure class="ns-theory-diagram"><figcaption>A possible feedback loop, with an alternative route</figcaption>'+modelFlow([d.trigger,d.appraisal])+modelBranches(d.branches)+'</figure>'+p(d.integrationEnd)+'<p class="ns-theory-note">'+esc(d.note)+'</p></section>';
}
export function depthForLesson(lesson){return narcissismDepth[lesson.atlasRecord?.id]||null;}
export function depthReadingMarkup(lesson,guide,avatar){
 const d=depthForLesson(lesson);if(!d)return null;
 if(lesson.atlasRecord?.id==='01-022')return reputationPerspectiveMarkup(d,guide,avatar,reputationTheoryMarkup());
 const name='Lyra';
 const bubble=(turn,inner)=>{const [speaker,body]=turn;const main=inner||speaker===name;return '<li class="ns-reading-bubble'+(!inner&&!main?' is-other':'')+'"><div class="ns-reading-speaker-meta">'+avatar(main?'companion':'other',guide)+'<span class="ns-reading-speaker">'+esc(inner?name+' · '+speaker:speaker)+'</span></div>'+p(body)+'</li>';};
 const thread=(turns,inner=false)=>'<ol class="ns-reading-thread ns-reading-thread--'+(inner?'thoughts':'messages')+'" aria-label="'+(inner?'Inner dialogue':'Text messages')+'">'+turns.map(t=>bubble(t,inner)).join('')+'</ol>';
 const moments=d.moments.map(([title,quote,body],i)=>'<section class="ns-depth-moment"><h3>'+esc('Moment '+(i+1)+' · '+title)+'</h3><blockquote>'+esc(quote)+'</blockquote>'+p(body)+'</section>').join('');
 const diagram='<figure class="ns-depth-cycle"><figcaption>One way the process may develop</figcaption><ol>'+d.cycle.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></figure>';
 const evidence=d.evidence.map(([id,findings,limits])=>{const s=literature[id];if(!s)throw new Error('Unknown research reference '+id);return '<section class="ns-depth-evidence">'+label(s.name)+'<h3>'+esc(s.title)+'</h3>'+p(findings)+'<h4>What this can tell us</h4>'+p(limits)+'<a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">Read the paper or abstract ↗</a></section>';}).join('');
 const table='<div class="ns-depth-table"><table><thead><tr><th>Situation</th><th>What you might notice</th><th>What you could try</th></tr></thead><tbody>'+d.transfer.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const hw=d.homework,id=lesson.atlasRecord.id.toLowerCase();
 const exercise='<section class="ns-depth-section ns-depth-homework" data-learn-homework="'+esc(id)+'">'+label('OPTIONAL HOMEWORK')+'<h2>Something to practise</h2><h3>'+esc(hw.title)+'</h3>'+p(hw.purpose)+p('You can skip any question. Your answers stay in this open page and are cleared when you leave. Pinning saves only a shortcut to this exercise.')+'<div class="ns-depth-fields">'+hw.prompts.map(([title,hint],i)=>'<label for="ns-hw-'+esc(id)+'-'+i+'"><strong>'+esc(title)+'</strong><span>'+esc(hint)+'</span><textarea id="ns-hw-'+esc(id)+'-'+i+'" rows="3" autocomplete="off" spellcheck="true"></textarea></label>').join('')+'</div>'+p(hw.finish)+'<button class="ns-depth-reset" type="button" data-homework-reset>Clear my answers</button><p class="ns-reading-small" role="status" data-homework-status></p></section>';
 return '<div class="ns-depth-reading"><header class="ns-depth-intro"><h2>'+esc(d.headline)+'</h2>'+p(d.intro)+'</header>'+
 '<section class="ns-reading-conversation">'+label('1 · THE CONVERSATION')+'<h2>A moment in Lyra’s life</h2>'+p(d.context)+thread(d.dialogue)+(d.thoughts?.length?'<h3>A little later, inside Lyra’s mind</h3>'+thread(d.thoughts,true):'')+'<p class="ns-reading-small">Fictional dialogue written to illustrate the psychological process.</p></section>'+
 '<article class="ns-reading-essay ns-depth-essay">'+section('2. The psychology behind the conversation',p(d.psychology))+
 section('3. Breaking down the conversation',moments+diagram)+
 (lesson.atlasRecord?.id==='01-022'?section('4. Theoretical models of this process',reputationTheoryMarkup(),'ns-theory-section'):section('4. What does the scientific literature tell us?',evidence+p(d.synthesis)))+
 section('5. Is this what you are experiencing?',headings(d.alternatives))+
 section('6. What could Lyra actually do?',headings(d.strategies),'ns-reading-options')+
 section('7. What a different conversation might look like',p(d.followContext)+thread(d.follow)+ '<h3>What has changed?</h3>'+p(d.followAnalysis))+
 section('8. Recognising the same pattern elsewhere',table)+
 section('9. A moment to remember','<blockquote class="ns-depth-reflection">'+esc(d.reflection)+'</blockquote>'+p(d.reflectionNote))+
 exercise+'</article></div>';
}
export function attachDepthHomework(root){
 attachReputationPerspectives(root);
 for(const hw of root.querySelectorAll('[data-learn-homework]'))hw.querySelector('[data-homework-reset]').addEventListener('click',()=>{for(const x of hw.querySelectorAll('textarea'))x.value='';hw.querySelector('[data-homework-status]').textContent='Answers cleared.';});
}
