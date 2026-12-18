import './ns-shell.mjs';
import {notebookStartsFirst,attachPublishedClip} from './ns-field-guide-notebook.mjs';
import {mountCharacter,mountTriumphs,mountGrounding,updateLifeBanner,refreshLifeIdentity,directionBetween} from './ns-life-shell.mjs';
import {renderRegulationGame} from './ns-regulation-games.mjs';
import {mountCompassPreview} from './ns-character-preview.mjs';
import {setupHomeUpdates} from './ns-home-updates.mjs';
import {blogDomains,blogDomainIds} from './ns-blog-domains.mjs';
import {mountCultureAtlas} from './ns-cultural-atlas-entry.mjs';
let detachCultureAtlas;
import {renderNSUrgePause} from './ns-urge-pause.mjs';
import {mountQuickToolsHome,attachQuickToolsPage,cleanupQuickToolsPage} from './ns-quick-tools.mjs';
let detachQuickUrge=()=>{};
import { renderLifestyle } from './lifestyle.mjs';
import {installDailyCheckin,updateDailyCheckinButtons} from './ns-daily-checkin.mjs';
import { renderNSFieldGuide, cleanupNSFieldGuide } from './ns-field-guide.mjs?v=living-workspace-20261116';
import {configureCommunity,cleanupCommunity,renderDiscussion,renderMemberProfile,renderMessages,renderDiscussionModeration} from './community-ui.mjs';
import {enhanceToolGuide} from './tool-guidance.mjs';
import {configureStrategy, renderWisbody, read as readStrategy} from './strategy.mjs';
import { accountReady, configureAccountHost, renderAccount, renderPublicProfile, enhanceAccountRoute, accountState, communityConnection, communitySignIn, communityConfirmIdentity } from './accounts.mjs';
import { tools as accountTools } from './tool-catalog.mjs';
import { curriculum, emotions, questions } from "./data.mjs";
import { crashCourseTopics, crashEmergencyTopics } from "./crash-topics.mjs";
import { quoteDeckExtended } from "./quote-content.mjs";
import {
  escapeHTML as esc,
  safeHref,
  safeImage,
  renderBody,
  renderPostBody,
  youtubeID,
  nearestEmotions,
} from "./core.mjs";
import {
  renderHome,
  renderMaps,
  renderHelp,
  renderToolbox,
  renderTool,
  renderCompass,
  renderRoutes,
  renderCommunity,
  renderInstall,
  moodRatingMarkup,
  bindMoodRating,
  moodComparisonMarkup,
} from "./features.mjs";
import {
  renderInteractiveTool,
  renderTeam,
} from "./interactive-tools.mjs";
import { renderPersonalityTest } from "./personality-test.mjs";
import { renderBigFive, renderQuestionnaires, renderSystemsQuestionnaire } from "./questionnaires.mjs";
import { renderLifeNavigation } from "./life-navigation.mjs";
import { renderNSInvestigator } from './ns-investigate.mjs';
import { renderUniversalConsole } from './ns-universal-console.mjs';
import { renderNSProblemGuide } from './ns-problem-guide.mjs';
import {renderPrecisionConsole} from './ns-precision-console.mjs';
import {renderPrecisionGuide} from './ns-precision-guide.mjs';
import {renderJudgementManual} from './ns-judgement-manual.mjs?v=20261114-why';
import {renderMoodManual,renderTopicManual,MOOD_IDS} from './ns-mood-manual.mjs?v=self-image-20261115-v1';
import {THINK_IDS,THINK_BY_ID} from './ns-think-guide-data.mjs?v=think-20261114-v1';
import {HABIT_IDS,HABIT_BY_ID} from './ns-habit-guide-data.mjs?v=habit-20261115-human-v2';
import {BEHAVIOUR_IDS,BEHAVIOUR_BY_ID} from './ns-behaviour-guide-data.mjs?v=behaviour-20261115-v2';
import {CONNECTION_IDS,CONNECTION_BY_ID,CONNECTION_GROUPS} from './ns-connection-guide-data.mjs?v=connection-20261115-v3';
import {FHS_IDS,FHS_BY_ID,FHS_GUIDE_GROUPS} from './ns-fhs-guide-data.mjs?v=society-20261115-v3';
import {WORK_IDS,WORK_BY_ID} from './ns-work-guide-data.mjs?v=work-20261115-v1';
import {CHANGES_IDS,CHANGES_BY_ID} from './ns-changes-guide-data.mjs?v=changes-20261115-v1';
import {CFM_IDS,CFM_BY_ID} from './ns-cfm-manual-data.mjs?v=cfm-20261115-v1';
import {IMAGE_IDS,IMAGE_BY_ID,IMAGE_GUIDE_GROUPS} from './ns-self-image-guide-data.mjs?v=self-image-20261115-v4';
import {FOCUS_IDS,FOCUS_BY_ID} from './ns-focus-guide-data.mjs?v=focus-20261115-voice-v1';
import {DIGITAL_IDS,DIGITAL_BY_ID} from './ns-digital-guide-data.mjs?v=digital-20261115-v2';
import {HEALTH_IDS,HEALTH_BY_ID} from './ns-health-manual-data.mjs?v=health-20261115-v1';
import {ACCESS_IDS,ACCESS_BY_ID} from './ns-access-manual-data.mjs?v=access-20261115-v1';
import {CLINICAL_IDS,CLINICAL_BY_ID} from './ns-clinical-guide-data.mjs?v=clinical-20261114-v1';
import {EXPERIENCE_GUIDES_BY_ID,EXPERIENCE_IDS} from './ns-experiences-guide-data.mjs?v=experiences-20261114-v2';
import {getPreciseProfile} from './ns-precision-content.mjs';
import {renderAtlasConsole} from './ns-atlas-console.mjs';
import {renderAtlasGuide} from './ns-atlas-guide.mjs';
import {renderAtlasTool} from './ns-atlas-tool.mjs';
import {atlasGet} from './ns-atlas-core.mjs';
import {renderNeedsConsole} from './ns-needs-console.mjs';
import {renderIntegratedWorkbook} from './ns-integrated-workbook.mjs';
import {renderNeedsActivity} from './ns-needs-activities.mjs';
import {getNeedsMode} from './ns-needs-catalog.mjs';
import {attachPathGuide,pathGuideForOption} from './ns-pathway-guidebook.mjs';
import {attachSteadyGuidebookToTool,steadyGuide} from './ns-steady-guidebook.mjs';
import {renderReasoningGuide,renderReasoningTool} from './ns-reasoning-bridge.mjs';
import {renderCourseHub} from './ns-learn-courses.mjs?v=csw-20261121b';
import {renderNotebookBlogPost} from './ns-blog-notebook.mjs?v=hello-notebook-20261115-2';
import {mountPublishedTopicEditorial} from './ns-topic-publications.mjs';
configureStrategy(accountState);
configureCommunity({connection:communityConnection,signIn:communitySignIn,confirmIdentity:communityConfirmIdentity});
const main = document.querySelector("main");
const moodGuideIds=new Set(MOOD_IDS);
const experienceGuideIds=new Set(EXPERIENCE_IDS);
const showExperienceGuide=id=>renderTopicManual(main,id,EXPERIENCE_GUIDES_BY_ID.get(id),'experiences');
const clinicalGuideIds=new Set(CLINICAL_IDS);
const showClinicalGuide=id=>renderTopicManual(main,id,CLINICAL_BY_ID.get(id),'clinical');
const thinkGuideIds=new Set(THINK_IDS);
const showThinkGuide=id=>renderTopicManual(main,id,THINK_BY_ID.get(id),'think');
const habitGuideIds=new Set(HABIT_IDS);
const showHabitGuide=id=>renderTopicManual(main,id,HABIT_BY_ID.get(id),'act');
const behaviourGuideIds=new Set(BEHAVIOUR_IDS);
const showBehaviourGuide=id=>renderTopicManual(main,id,BEHAVIOUR_BY_ID.get(id),'behaviour');
const connectionGuideIds=new Set(CONNECTION_IDS);
const connectionRelateIds=new Set(CONNECTION_GROUPS.relate);
const connectionSocialIds=new Set(CONNECTION_GROUPS.social);
const showConnectionGuide=id=>renderTopicManual(main,id,CONNECTION_BY_ID.get(id),connectionRelateIds.has(id)?'relate':connectionSocialIds.has(id)?'social':'connection-related');
const changesGuideIds=new Set(CHANGES_IDS);
const showChangesGuide=id=>renderTopicManual(main,id,CHANGES_BY_ID.get(id),CHANGES_BY_ID.get(id)?.domain||'change');
const workGuideIds=new Set(WORK_IDS);
const showWorkGuide=id=>renderTopicManual(main,id,WORK_BY_ID.get(id),WORK_BY_ID.get(id)?.domain||'work');
const fhsGuideIds=new Set(FHS_IDS);
const fhsFamily=new Set(FHS_GUIDE_GROUPS.family),fhsHarm=new Set(FHS_GUIDE_GROUPS.harm),fhsInequality=new Set(FHS_GUIDE_GROUPS.inequality);
const showFhsGuide=id=>renderTopicManual(main,id,FHS_BY_ID.get(id),fhsFamily.has(id)?'family':fhsHarm.has(id)?'harm':fhsInequality.has(id)?'inequality':'environment');
const cfmGuideIds=new Set(CFM_IDS);
const showCfmGuide=id=>renderTopicManual(main,id,CFM_BY_ID.get(id),CFM_BY_ID.get(id)?.domain||'culture');
const selfImageGuideIds=new Set(IMAGE_IDS);
const selfImageIdentity=new Set(IMAGE_GUIDE_GROUPS.identity),selfImageLgbtq=new Set(IMAGE_GUIDE_GROUPS.lgbtq);
const showSelfImageGuide=id=>renderTopicManual(main,id,IMAGE_BY_ID.get(id),selfImageIdentity.has(id)?'identity':selfImageLgbtq.has(id)?'lgbtq':'appearance');
const bodyGuideIds=new Set(HEALTH_IDS);
const showBodyGuide=id=>renderTopicManual(main,id,HEALTH_BY_ID.get(id),HEALTH_BY_ID.get(id)?.domain||'body');
const accessGuideIds=new Set(ACCESS_IDS);
const showAccessGuide=id=>renderTopicManual(main,id,ACCESS_BY_ID.get(id),ACCESS_BY_ID.get(id)?.domain||'neuro');
const digitalGuideIds=new Set(DIGITAL_IDS);
const showDigitalGuide=id=>renderTopicManual(main,id,DIGITAL_BY_ID.get(id),'digital');
const focusGuideIds=new Set(FOCUS_IDS);
const showFocusGuide=id=>renderTopicManual(main,id,FOCUS_BY_ID.get(id),'focus');
const showWorkbook = options => {
  if(options.topic==='social-anxiety')return renderJudgementManual(main);
  if(moodGuideIds.has(options.topic))return renderMoodManual(main,options.topic);
  if(experienceGuideIds.has(options.topic))return showExperienceGuide(options.topic);if(clinicalGuideIds.has(options.topic))return showClinicalGuide(options.topic);if(thinkGuideIds.has(options.topic))return showThinkGuide(options.topic);if(habitGuideIds.has(options.topic))return showHabitGuide(options.topic);if(behaviourGuideIds.has(options.topic))return showBehaviourGuide(options.topic);if(connectionGuideIds.has(options.topic))return showConnectionGuide(options.topic);if(fhsGuideIds.has(options.topic))return showFhsGuide(options.topic);if(workGuideIds.has(options.topic))return showWorkGuide(options.topic);if(changesGuideIds.has(options.topic))return showChangesGuide(options.topic);if(cfmGuideIds.has(options.topic))return showCfmGuide(options.topic);if(selfImageGuideIds.has(options.topic))return showSelfImageGuide(options.topic);if(focusGuideIds.has(options.topic))return showFocusGuide(options.topic);if(digitalGuideIds.has(options.topic))return showDigitalGuide(options.topic);if(bodyGuideIds.has(options.topic))return showBodyGuide(options.topic);if(accessGuideIds.has(options.topic))return showAccessGuide(options.topic);
  const selected=getNeedsMode(options.mode)?.options.find(item=>item.id===options.option);
  if(selected?.type==='topic'&&selected.target==='social-anxiety')return renderJudgementManual(main);
  if(selected?.type==='topic'&&moodGuideIds.has(selected.target))return renderMoodManual(main,selected.target);
  if(selected?.type==='topic'&&experienceGuideIds.has(selected.target))return showExperienceGuide(selected.target);if(selected?.type==='topic'&&clinicalGuideIds.has(selected.target))return showClinicalGuide(selected.target);if(selected?.type==='topic'&&thinkGuideIds.has(selected.target))return showThinkGuide(selected.target);if(selected?.type==='topic'&&habitGuideIds.has(selected.target))return showHabitGuide(selected.target);if(selected?.type==='topic'&&behaviourGuideIds.has(selected.target))return showBehaviourGuide(selected.target);if(selected?.type==='topic'&&connectionGuideIds.has(selected.target))return showConnectionGuide(selected.target);if(selected?.type==='topic'&&fhsGuideIds.has(selected.target))return showFhsGuide(selected.target);if(selected?.type==='topic'&&workGuideIds.has(selected.target))return showWorkGuide(selected.target);if(selected?.type==='topic'&&changesGuideIds.has(selected.target))return showChangesGuide(selected.target);if(selected?.type==='topic'&&cfmGuideIds.has(selected.target))return showCfmGuide(selected.target);if(selected?.type==='topic'&&selfImageGuideIds.has(selected.target))return showSelfImageGuide(selected.target);if(selected?.type==='topic'&&focusGuideIds.has(selected.target))return showFocusGuide(selected.target);if(selected?.type==='topic'&&digitalGuideIds.has(selected.target))return showDigitalGuide(selected.target);if(selected?.type==='topic'&&bodyGuideIds.has(selected.target))return showBodyGuide(selected.target);if(selected?.type==='topic'&&accessGuideIds.has(selected.target))return showAccessGuide(selected.target);
  return renderIntegratedWorkbook(main,{...options,locked:Boolean(accountState().locked)});
};
installDailyCheckin();
const imageLightbox = document.createElement("dialog");
imageLightbox.className = "site-image-lightbox";
imageLightbox.setAttribute("aria-label", "Full-size image");
imageLightbox.innerHTML = '<button type="button" class="lightbox-close" aria-label="Close full-size image">×</button><img alt="">';
document.body.append(imageLightbox);
imageLightbox.addEventListener("click", (event) => {
  if (event.target === imageLightbox || event.target.closest(".lightbox-close")) imageLightbox.close();
});
main.addEventListener("click", (event) => {
  const link = event.target.closest("[data-image-lightbox]");
  if (!link) return;
  event.preventDefault();
  const image = imageLightbox.querySelector("img");
  image.src = link.href;
  image.alt = link.querySelector("img")?.alt || "";
  imageLightbox.showModal();
});
main.addEventListener("click", (event) => {
  const button = event.target.closest("[data-toc-index]");
  if (!button) return;
  const target = document.getElementById(`ns-heading-${button.dataset.tocIndex}`);
  if (target) {
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});
let posts = [],
  loadError = "",
  selectedEmotion = null,
  answers = Array(8).fill(""),
  questionStep = 0,
  questionMoodBefore = null,
  questionMoodAfter = null;
let libraryState = {
  view: "home",
  query: "",
  type: "",
  topic: "",
  quarter: "",
};
const visibleCurriculum = { ...curriculum, weeks: [] };
const quoteDeckCore = [];
const quoteDeck = [...quoteDeckCore, ...quoteDeckExtended];
const colours = {
  Fear: "#b77553",
  Anger: "#ba5f63",
  Sadness: "#738bb6",
  Surprise: "#5e9e9c",
  Joy: "#a3a546",
  Love: "#bd9158",
};
const typeLabel = {
  blog: "Blog post",
  story: "Story",
  debate: "Debate",
  education: "Educational writing",
  video: "Video",
  resource: "Resource",
  lesson: "Lesson",
  announcement: "Announcement",
  download: "Download",
};
function thumbnailDisplay(p) {
  const ratio = { "16:9": "16 / 9", "4:3": "4 / 3", "1:1": "1 / 1" }[p.thumbnailRatio] || "auto";
  const x = Math.max(0, Math.min(100, Number(p.thumbnailFocalX ?? 50)));
  const y = Math.max(0, Math.min(100, Number(p.thumbnailFocalY ?? 50)));
  const rotate = [0, 90, 180, 270].includes(Number(p.thumbnailRotate)) ? Number(p.thumbnailRotate) : 0;
  return `style="object-fit:cover;aspect-ratio:${ratio};object-position:${x}% ${y}%;transform:rotate(${rotate}deg)"`;
}
const card = (p) =>
  `<article class="card post-card"><a href="#post/${encodeURIComponent(p.id)}">${safeImage(p.thumbnail) ? `<img src="${esc(p.thumbnail)}" alt="${esc(p.thumbnailAlt || "")}" loading="lazy" ${thumbnailDisplay(p)}>` : `<div class="post-placeholder" aria-hidden="true">${p.type === "video" ? "▷" : "Aa"}</div>`}<div class="copy"><span class="badge">${typeLabel[p.type] || "Writing"}</span><h3>${esc(p.title)}</h3><p>${esc(p.excerpt || "")}</p><small>${esc((p.topics || []).join(" · "))}</small><span class="arrow">${p.type === "video" ? "Watch here" : "Read the piece"} →</span></div></a></article>`;
const empty = (text) => `<div class="empty">${esc(text)}</div>`;
function heading(eyebrow, title, lead) {
  return `<div class="section-title"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p class="lead">${lead}</p></div>`;
}
function announcementItems() {
  const now = Date.now();
  return posts
    .filter((post) => {
      if (post.type !== "announcement" || post.status !== "published" || !post.destinations?.includes("home")) return false;
      const start = post.announcementStart ? Date.parse(post.announcementStart) : NaN;
      const end = post.announcementEnd ? Date.parse(post.announcementEnd) : NaN;
      return (!Number.isFinite(start) || start <= now) && (!Number.isFinite(end) || end >= now);
    })
    .sort((a, b) => Number(Boolean(b.announcementPinned)) - Number(Boolean(a.announcementPinned)) || Number(b.announcementPriority || 0) - Number(a.announcementPriority || 0) || String(b.publishedAt || b.updatedAt || "").localeCompare(String(a.publishedAt || a.updatedAt || "")));
}
function announcementRail() {
  const items = announcementItems();
  if (!items.length) return "";
  const slides = items.map((post, index) => {
    const raw = String(post.excerpt || post.intro || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const summary = raw ? (raw.length > 180 ? `${raw.slice(0, 177).trimEnd()}…` : raw) : "A new site update is available.";
    const requestedHref = String(post.announcementLink || "#blog").trim();
    const href = !requestedHref || requestedHref === "#blog" ? `#post/${encodeURIComponent(post.id)}` : safeHref(requestedHref) || "#blog";
    return `<article class="announcement-slide" data-announcement-index="${index}" ${index ? "hidden" : ""}><span class="announcement-kind">${esc(post.announcementLabel || "Update")}</span><div class="announcement-copy"><b>${esc(post.title)}</b><p>${esc(summary)}</p></div><a href="${esc(href)}">Read the update ↗</a></article>`;
  }).join("");
  return `<section class="announcement-rail" aria-label="Site announcements"><div class="announcement-rail-head"><span class="announcement-label">Updates</span><span class="announcement-count">${items.length} active</span></div><div class="announcement-slides">${slides}</div>${items.length > 1 ? `<div class="announcement-controls"><button type="button" data-announcement-prev aria-label="Previous announcement">←</button><span data-announcement-position>1 / ${items.length}</span><button type="button" data-announcement-next aria-label="Next announcement">→</button></div>` : ""}</section>`;
}
function home() {
  main.innerHTML = `<div class="wrap">${announcementRail()}<section class="hero"><div><p class="eyebrow">A practical psychology project</p><h1>Life is complicated.<br><em>People are, too.</em></h1><p class="lead">A place to understand your patterns, explore what matters, and choose what to do next.</p><div class="row"><a class="button" href="#tools">Find a starting point ↗</a><a href="#library">Explore the curriculum →</a></div></div><div class="hero-art"><img src="characters.png" alt="Nobody’s Simple illustrated characters"><small>MORE THAN A LABEL. MORE THAN ONE STORY.</small></div></section><section class="section"><div class="row spaced"><div><p class="eyebrow">A little clarity, right here</p><h2>Meet the moment you’re in.</h2></div><a href="#tools">All interactive tools →</a></div><div class="grid"><a class="card" href="#compass"><span class="index">01 /</span><h3>The emotion compass</h3><p>Move through energy and pleasantness. Find words for the feeling, without forcing a label.</p><span class="arrow">Explore how you feel ↗</span></a><a class="card" href="#questions"><span class="index">02 /</span><h3>From emotion to action</h3><p>Eight questions to separate what happened, what matters, and what you might do next.</p><span class="arrow">Work through a moment ↗</span></a><a class="card" href="#navigator"><span class="index">03 /</span><h3>Make a little room</h3><p>A small starting point when you feel overwhelmed, stuck or disconnected.</p><span class="arrow">Take one small step ↗</span></a></div></section><section class="section"><div class="dark"><p class="eyebrow">Recursive autonomy · 2026–27</p><h2>Learn to see the pattern.<br>Then choose how to respond.</h2><p>One curriculum. Four quarters. Twelve modules. Videos and educational writing, connected in one place.</p><div class="row"><a class="button secondary" href="#library">Open the learning library →</a><span>SEE → TRACE → RESIST → GOVERN</span></div></div></section><section class="section"><div class="row spaced"><div><p class="eyebrow">The blog</p><h2>Ideas to carry with you.</h2></div><a href="#blog">All blog posts →</a></div><div class="grid">${
    posts
      .filter((p) => p.type === "blog")
      .slice(0, 3)
      .map(card)
      .join("") ||
    empty("Original blog posts will appear here as they are published.")
  }</div></section></div>`;
  const rail = main.querySelector(".announcement-rail");
  if (!rail || announcementItems().length < 2) return;
  const slides = [...rail.querySelectorAll("[data-announcement-index]")];
  const position = rail.querySelector("[data-announcement-position]");
  let index = 0;
  const show = (next) => {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== index; });
    if (position) position.textContent = `${index + 1} / ${slides.length}`;
  };
  rail.querySelector("[data-announcement-prev]")?.addEventListener("click", () => show(index - 1));
  rail.querySelector("[data-announcement-next]")?.addEventListener("click", () => show(index + 1));
}
function legacyLibrary() {
  const s = libraryState;
  const formats = [...new Set(["video", "education", ...posts.filter((p) => p.destinations?.includes("library")).map((p) => p.type)])];
  const formatOptions = formats.map((type) => `<option value="${esc(type)}" ${s.type === type ? "selected" : ""}>${esc(typeLabel[type] || "Resource")}</option>`).join("");
  main.innerHTML = `<div class="wrap">${heading("The learning library", "Follow a thread.<br>Build a bigger picture.", "Explore the full curriculum, or find a video or educational piece by topic.")}<div class="tabs" role="group" aria-label="Library view"><button data-view="curriculum" class="${s.view === "curriculum" ? "active" : ""}">Curriculum map</button><button data-view="resources" class="${s.view === "resources" ? "active" : ""}">Videos & writing</button></div><div class="filters"><label>Search lessons and resources<input id="search" type="search" placeholder="Attention, values, belonging…" value="${esc(s.query)}"></label><label>Format<select id="format"><option value="">All formats</option>${formatOptions}</select></label><label>Topic<select id="topic"><option value="">All topics</option>${[
    ...new Set(
      posts
        .filter((p) => p.destinations?.includes("library"))
        .flatMap((p) => p.topics || []),
    ),
  ]
    .sort()
    .map((t) => `<option ${s.topic === t ? "selected" : ""}>${esc(t)}</option>`)
    .join(
      "",
    )}</select></label></div><div class="tabs" role="group" aria-label="Quarter"><button data-quarter="" class="${!s.quarter ? "active" : ""}">All quarters</button>${curriculum.quarters.map((q) => `<button data-quarter="${q.id}" class="${s.quarter === String(q.id) ? "active" : ""}">${q.id}. ${q.name}</button>`).join("")}</div>${loadError ? `<p class="notice error">${esc(loadError)}</p>` : ""}<div id="library-results"></div></div>`;
  main.querySelectorAll("[data-view]").forEach(
    (b) =>
      (b.onclick = () => {
        s.view = b.dataset.view;
        library();
      }),
  );
  main.querySelectorAll("[data-quarter]").forEach(
    (b) =>
      (b.onclick = () => {
        s.quarter = b.dataset.quarter;
        library();
      }),
  );
  ["search", "format", "topic"].forEach((id, i) =>
    document
      .getElementById(id)
      .addEventListener(id === "search" ? "input" : "change", (e) => {
        s[["query", "type", "topic"][i]] = e.target.value;
        libraryResults();
      }),
  );
  libraryResults();
}
function homePage({learningView=null,scrollTo=null,wizardOnly=false}={}) {
  if(learningView !== null) { libraryState.view = ['crash','courses','videos','audios','blog','stories','debates'].includes(learningView) ? learningView : 'home'; libraryState.query = ''; }
  detachCultureAtlas=renderHome(main, posts, {wizardOnly});
  updateDailyCheckinButtons();
  mountQuickToolsHome(main,accountState);
  if(scrollTo) requestAnimationFrame(() => {
    const section = main.querySelector(scrollTo); if(!section)return;
    section.scrollIntoView({block:'start'}); section.setAttribute('tabindex','-1'); section.focus({preventScroll:true});
  });
}
function library(learnRoute=[]) {
  // Course-only Learn is a standalone page. Legacy blog/video library routes
  // are independent and are never advertised as Learn courses.
  if(libraryState.view === 'home' || libraryState.view === 'courses'){
    main.innerHTML='<div class="ns-course-page" aria-label="Nobody’s Simple Courses"><div id="learn-course-hub"></div></div>';
    renderCourseHub(main.querySelector('#learn-course-hub'),{focusCourses:libraryState.view==='courses'||learnRoute[0]==='category',route:learnRoute});
    return;
  }
  main.innerHTML='<div class="wrap standalone-learn"><section id="home-learning" aria-label="Published library"></section></div>';
  renderLearningHub(main.querySelector('#home-learning'));
}
function wisbodyPage() {
  main.innerHTML = '<div class="wrap wisbody-page"><a class="back-link" href="#home">← Home</a><div id="wisbody-full"></div></div>';
  renderWisbody(main.querySelector('#wisbody-full'));
}
function renderLearningHub(root,{embeddedBlog=false}={}) {
  const s = libraryState;
  const view = ["crash", "courses", "videos", "audios", "blog", "stories", "debates"].includes(s.view) ? s.view : "home";
  const account=accountState(),track=account.preferences?.trackLearning&&!account.locked;
  // Explicit bookmarks/completions remain visible even if automatic page history is off.
  const progress=account.locked?{}:readStrategy('ns-account-learning-v2',{});
  const available=posts.filter((post)=>post?.id&&['education','lesson','video'].includes(post.type));
  const byId=new Map(available.map((post)=>[String(post.id),post]));
  const continueEntry=track?Object.entries(progress||{}).filter(([id,p])=>byId.has(id)&&!p?.completed&&p?.lastOpened).sort(([,a],[,b])=>String(b.lastOpened).localeCompare(String(a.lastOpened)))[0]:null;
  const modulePieces=(module)=>available.filter((post)=>(post.modules||[]).includes(module.id)||(post.weeks||[]).some((id)=>curriculum.weeks.find((week)=>week.id===id)?.module===module.id)).sort((a,b)=>{
    const first=(post)=>Math.min(...(post.weeks||[]).filter((id)=>curriculum.weeks.some((week)=>week.id===id&&week.module===module.id)),Infinity);
    return first(a)-first(b)||String(a.publishedAt||a.updatedAt||'').localeCompare(String(b.publishedAt||b.updatedAt||''));
  });
  const videos = posts.filter((post) => post.type === "video");
  const blogs = posts.filter((post) => post.type === "blog");
  const searchItems = (items) => {
    const query = String(s.query || "").trim().toLowerCase();
    if (!query) return items;
    return items.filter((post) => [post.title, post.excerpt, post.intro, ...(post.topics || [])].join(" ").toLowerCase().includes(query));
  };
  const resourceGrid = (items, emptyText) => `<p class="learn-result-count" role="status">${items.length} published piece${items.length === 1 ? "" : "s"}</p><div class="grid learn-content-grid">${items.map(card).join("") || empty(emptyText)}</div>`;
  const lessonTime = (post) => {
    const minutes = Number(post.readingMinutes ?? post.readingTime);
    return Number.isFinite(minutes) && minutes > 0 ? `${Math.round(minutes)} min` : "Time varies";
  };
  const moduleCards = visibleCurriculum.modules.map((module) => {
    const quarter = visibleCurriculum.quarters.find((item) => item.id === module.quarter);
    const pieces=modulePieces(module),done=pieces.filter((post)=>progress?.[post.id]?.completed).length;
    return `<article class="learn-module-card"><p class="eyebrow">Module ${String(module.id).padStart(2, "0")} · ${esc(quarter?.name || "Course")}</p><h3>${esc(module.title)}</h3><p>${esc(module.question)}</p>${pieces.length?`<details class="learn-path"><summary>${pieces.length} published piece${pieces.length===1?'':'s'}${done?` · ${done} marked complete`:''} · View path</summary><p class="fine">Read in order or open any piece. Completion records learning activity, not wellbeing.</p><ol>${pieces.map((post,index)=>{const record=progress?.[post.id],label=record?.completed?'Completed':track&&record?.lastOpened?'Continue':'Available';return `<li><a href="#post/${encodeURIComponent(post.id)}"><span class="learn-path-step" aria-hidden="true">${record?.completed?'✓':index+1}</span><span><strong>${esc(post.title)}</strong><small>${esc(typeLabel[post.type]||'Learning')} · ${label}</small></span><span aria-hidden="true">→</span></a></li>`;}).join('')}</ol></details>`:'<span class="badge">In development</span>'}</article>`;
  }).join("");
  const doors = [
    ["crash", "Crash Courses", "Mini courses", "Short, focused lessons across the kinds of problems people face in real life. Each piece is designed to take five minutes or less.", "↯", "learn-door-crash"],
    ["courses", "Nobody’s Simple Courses", "The full curriculum", "Four quarters and twelve modules exploring people, patterns and the forces that shape our choices.", "▤", "learn-door-courses"],
    ["videos", "Videos", "Watch and think", "YouTube videos brought into the same learning space as the writing and courses.", "▷", "learn-door-videos"],
    ["audios", "Audios", "Listen and learn", "Future guided audio lessons for relaxation, letting go and learning at your own pace.", "♪", "learn-door-audios"],
    ["blog", "Blog", "Longer notes", "Read the essays, arguments and reflections from Nobody’s Simple without leaving Learn.", "Aa", "learn-door-blog"],
    ["stories", "Stories", "Case vignettes", "Explore people’s situations, what they tried and what they found helpful. Personal examples will be shared with care.", "◌", "learn-door-stories"],
    ["debates", "Debates", "Questions with more than one side", "Watch or read structured debates on current topics and difficult questions.", "↔", "learn-door-debates"],
  ];
  const doorMarkup = doors.map(([id, title, kicker, description, icon, className]) => `<button type="button" class="learn-door-card ${className}" data-learn-view="${id}"><span class="learn-door-icon" aria-hidden="true">${icon}</span><span class="eyebrow">${kicker}</span><h2>${title}</h2><p>${description}</p><strong>Open ${title} →</strong></button>`).join("");
  let content = "";
  if (view === "home") {
    content = `${continueEntry?`<section class="learn-continue-card" aria-label="Continue learning"><img src="ns-character-reading.webp" alt="" loading="lazy"><div><p class="eyebrow">Pick up a published piece</p><h3>${esc(byId.get(continueEntry[0]).title)}</h3><p>Your place is saved on this device.</p></div><a class="button" href="#post/${encodeURIComponent(continueEntry[0])}">Continue →</a></section>`:''}<section class="learn-door-grid" aria-label="Learn sections">${doorMarkup}</section>`;
  } else if (view === "crash") {
    const query = String(s.query || "").trim().toLowerCase();
    const publishedLessons = searchItems(posts.filter((post) => post.type === "lesson" || post.type === "education"));
    const domains = crashCourseTopics.map((domain) => ({ ...domain, topics: domain.topics.filter((topic) => !query || `${domain.title} ${topic}`.toLowerCase().includes(query)) })).filter((domain) => domain.topics.length || !query);
    const emergency = crashEmergencyTopics.filter((topic) => !query || topic.toLowerCase().includes(query));
    const availableShelf = `<section class="learn-available-shelf" aria-labelledby="available-learning-title"><div><p class="eyebrow">Available now</p><h3 id="available-learning-title">Published lessons and articles</h3><p>Open a real piece directly. Times are shown only when supplied with the piece.</p></div>${publishedLessons.length ? `<div class="learn-available-list">${publishedLessons.map((post) => `<a href="#post/${encodeURIComponent(post.id)}"><span class="learn-available-icon" aria-hidden="true">↗</span><span><strong>${esc(post.title)}</strong><small>${esc(typeLabel[post.type] || 'Learning')} · ${lessonTime(post)}</small></span><span aria-hidden="true">→</span></a>`).join("")}</div>` : `<p class="learn-available-empty">${query ? 'No published lessons match this search.' : 'No lessons have been published here yet. The topics below are previews, not activities to complete.'}</p>`}</section>`;
    const topicCard = (topic, index, label = "Topic placeholder") => `<article class="learn-crash-card"><span class="learn-crash-card-index">${String(index + 1).padStart(2, "0")}</span><span class="eyebrow">${label}</span><h4>${esc(topic)}</h4><p>Lesson coming later</p></article>`;
    const emergencyMarkup = emergency.length ? `<section class="learn-crash-start"><div><p class="eyebrow">Start here when you need a quick route</p><h3>Life emergency mini-courses</h3><p>Topic placeholders for common immediate questions. Swipe across the cards; lessons will be added later.</p></div><div class="learn-crash-rail" tabindex="0" aria-label="Life emergency mini-course topics">${emergency.map((topic, index) => topicCard(topic, index, "Immediate route")).join("")}</div></section>` : "";
    const domainMarkup = domains.map((domain) => `<article class="learn-crash-domain"><div class="learn-crash-domain-head"><span class="learn-crash-number">${String(crashCourseTopics.findIndex((item) => item.id === domain.id) + 1).padStart(2, "0")}</span><div><p class="eyebrow">${domain.topics.length} topic${domain.topics.length === 1 ? "" : "s"} · swipe to browse</p><h3>${esc(domain.title)}</h3></div></div><div class="learn-crash-rail" tabindex="0" aria-label="${esc(domain.title)} topics">${domain.topics.map((topic, index) => topicCard(topic, index)).join("")}</div></article>`).join("");
    content = `<section class="learn-section-panel"><div class="learn-section-heading learn-door-crash"><div><p class="eyebrow">Published learning and future topics</p><h2>Crash Courses</h2><p>Start with a published piece when available, or browse the planned topics for future 2–5 minute lessons.</p></div><span class="learn-section-icon">↯</span></div><label class="learn-search">Search lessons and topics<input id="learn-search" type="search" value="${esc(s.query)}" placeholder="Try anxiety, boundaries, attention…"></label>${availableShelf}${emergencyMarkup}<div class="learn-crash-domain-grid">${domainMarkup || `<p class="empty">No topics match that search yet.</p>`}</div></section>`;
  } else if (view === "courses") {
    const pathCount=visibleCurriculum.modules.filter((module)=>modulePieces(module).length).length;
    content = `<section class="learn-section-panel"><div class="learn-section-heading learn-door-courses"><div><p class="eyebrow">Four quarters · twelve modules</p><h2>Nobody’s Simple Courses</h2><p>${pathCount?`${pathCount} module${pathCount===1?' has':'s have'} published learning to explore. The remaining modules are previews. Open any available piece; no lessons are locked.`:'Courses are in development. These topics are a preview; lessons are not yet available.'}</p></div><span class="learn-section-icon">▤</span></div><div class="learn-quarter-strip">${visibleCurriculum.quarters.map((quarter) => `<div><span>${quarter.id}</span><strong>${esc(quarter.name)}</strong><small>${esc(quarter.subtitle)}</small></div>`).join("")}</div><div class="learn-module-grid">${moduleCards}</div>${account.signedIn?`<p class="fine">${track?'Learning history is private to your saved space.':'Automatically remember pages you open in You → Learning.'} <a href="#account/learning">Learning settings →</a></p>`:''}</section>`;
  } else if (view === "videos") {
    const items = searchItems(videos);
    content = `<section class="learn-section-panel"><div class="learn-section-heading learn-door-videos"><div><p class="eyebrow">YouTube · watch and think</p><h2>Videos</h2><p>Follow the channel’s conversations and ideas from inside the same learning space.</p></div><span class="learn-section-icon">▷</span></div><label class="learn-search">Search videos<input id="learn-search" type="search" value="${esc(s.query)}" placeholder="Find a video…"></label>${resourceGrid(items, "No videos have been published here yet. New YouTube posts will appear automatically.")}</section>`;
  } else if (view === "audios") {
    content = `<section class="learn-section-panel"><div class="learn-section-heading learn-door-audios"><div><p class="eyebrow">Coming later · listen and learn</p><h2>Audios</h2><p>Guided relaxation, short learning courses and audio reflections will live here when they are ready.</p></div><span class="learn-section-icon">♪</span></div><div class="learn-audio-empty"><span class="learn-audio-empty-icon" aria-hidden="true">◌</span><h3>Audio learning is on the way.</h3><p>No audio courses have been added yet. This shelf is ready for relaxation tracks, letting-go courses and other guided listening.</p></div></section>`;
  } else if (view === "stories") {
    const items = searchItems(posts.filter((post) => post.type === "story"));
    content = `<section class="learn-section-panel"><div class="learn-section-heading learn-door-stories"><div><p class="eyebrow">Case vignettes · practical learning</p><h2>Stories</h2><p>Short case vignettes explore what was happening in someone’s life, what they tried and what they found helpful. Each story is one person’s experience, not a promise that the same approach will work for everyone.</p></div><span class="learn-section-icon">◌</span></div><label class="learn-search">Search stories<input id="learn-search" type="search" value="${esc(s.query)}" placeholder="Find a situation…"></label>${resourceGrid(items, "Stories will appear here once a vignette has been published.")}</section>`;
  } else if (view === "debates") {
    const items = searchItems(posts.filter((post) => post.type === "debate"));
    content = `<section class="learn-section-panel"><div class="learn-section-heading learn-door-debates"><div><p class="eyebrow">Current topics · competing perspectives</p><h2>Debates</h2><p>Explore a focused question, understand the strongest arguments on different sides and decide what you think.</p></div><span class="learn-section-icon">↔</span></div><label class="learn-search">Search debates<input id="learn-search" type="search" value="${esc(s.query)}" placeholder="Find a question…"></label>${resourceGrid(items, "No debates have been published yet. New discussions will appear here when they are ready.")}</section>`;
  } else {
    const items = embeddedBlog ? blogs.slice(0, 3) : searchItems(blogs);
    content = `<section class="learn-section-panel"><div class="learn-section-heading learn-door-blog"><div><p class="eyebrow">Longer notes · arguments · reflections</p><h2>Blog</h2><p>Essays, arguments and reflections to explore at your own pace.</p></div><span class="learn-section-icon">Aa</span></div>${embeddedBlog ? '<a class="button secondary" href="#blogs">Read blogs</a>' : `<label class="learn-search">Search the blog<input id="learn-search" type="search" value="${esc(s.query)}" placeholder="Find a thought…"></label>`}${resourceGrid(items, "No blog posts have been published yet. New writing will appear here automatically.")}</section>`;
  }
  root.innerHTML = embeddedBlog?`<div class="learn-page">${loadError?`<p class="notice error">${esc(loadError)}</p>`:""}<div id="learn-content">${content}</div></div>`:`<div class="learn-page"><section class="learn-page-hero"><div><p class="eyebrow">Learn · context without flattening</p><h2 id="home-learning-title">Learn with Nobody’s Simple.</h2><p class="lead">Read, watch, reflect and build understanding at the pace that fits. Choose one shelf; you do not need to commit to the whole library.</p></div><div class="learn-page-mark" aria-hidden="true">✳</div></section>${view !== "home" ? `<button type="button" class="learn-back" data-learn-view="home">← All Learn sections</button>` : ""}${loadError ? `<p class="notice error">${esc(loadError)}</p>` : ""}<div id="learn-content">${content}</div></div>`;
  root.querySelectorAll("[data-learn-view]").forEach((button) => button.addEventListener("click", () => {
    const view=button.dataset.learnView;
    const next=view==='home'?'#learn':`#learn/${view}`;
    if(location.hash!==next) location.hash=next;
    else {s.view=view;s.query='';renderLearningHub(root);const heading=root.querySelector('#home-learning-title');heading?.setAttribute('tabindex','-1');heading?.focus({preventScroll:true});}
  }));
  const search = root.querySelector("#learn-search");
  if (search) search.addEventListener("input", (event) => { s.query = event.target.value; renderLearningHub(root,{embeddedBlog}); requestAnimationFrame(() => { const input = root.querySelector("#learn-search"); input?.focus(); input?.setSelectionRange(input.value.length, input.value.length); }); });
}

function libraryResults() {
  const s = libraryState;
  const query = s.query.toLowerCase();
  const content = posts.filter(
    (p) =>
      p.destinations?.includes("library") &&
      (!s.type || p.type === s.type) &&
      (!s.topic || p.topics?.includes(s.topic)) &&
      (!query ||
        [p.title, p.excerpt, ...(p.topics || [])]
          .join(" ")
          .toLowerCase()
          .includes(query)) &&
      (!s.quarter ||
        (p.weeks || []).some(
          (w) =>
            curriculum.weeks.find((x) => x.id === w)?.quarter === +s.quarter,
        ) ||
        (p.modules || []).some(
          (m) =>
            curriculum.modules.find((x) => x.id === m)?.quarter === +s.quarter,
        )),
  );
  const target = document.getElementById("library-results");
  if (s.view === "resources") {
    target.innerHTML = `<p class="fine" role="status">${content.length} published resource${content.length === 1 ? "" : "s"}</p><div class="grid">${content.map(card).join("") || empty("No published resources match these filters. New videos and writing will appear here when added.")}</div>`;
    return;
  }
  const linked = (w) => content.filter((p) => p.weeks?.includes(w.id));
  const visible = (w) =>
    (!query && !s.type && !s.topic) ||
    linked(w).length ||
    content.some((p) => p.modules?.includes(w.module)) ||
    (!s.type &&
      !s.topic &&
      [w.title, curriculum.modules.find((m) => m.id === w.module)?.title || ""]
        .join(" ")
        .toLowerCase()
        .includes(query));
  const weekHTML = (w) => {
    const items = linked(w);
    return `<div class="week"><small>${String(w.id).padStart(2, "0")}</small><b>${esc(w.title)}</b><span class="badge ${items.length ? "" : "planned"}">${items.length ? items.length + " resource" + (items.length === 1 ? "" : "s") : "Planned"}</span>${items.length ? `<div class="week-content">${items.map((p) => `<a href="#post/${encodeURIComponent(p.id)}">${p.type === "video" ? "▷" : "↳"} ${esc(p.title)} <small>· ${typeLabel[p.type]}</small></a>`).join("")}</div>` : ""}</div>`;
  };
  const quarterHTML = curriculum.quarters
    .filter((q) => !s.quarter || +s.quarter === q.id)
    .map((q) => {
      const weeks = curriculum.weeks.filter(
        (w) => w.quarter === q.id && visible(w),
      );
      if (!weeks.length) return "";
      return `<details class="quarter" ${s.quarter || query || s.type || s.topic || q.id === 1 ? "open" : ""}><summary><span class="qno">0${q.id}</span><div><small>QUARTER ${q.id} · ${esc(q.subtitle)}</small><h3>${q.name}</h3><small>${esc(q.description)}</small></div></summary>${curriculum.modules
        .filter((m) => m.quarter === q.id)
        .map((m) => {
          const mw = weeks.filter((w) => w.module === m.id);
          const extras = content.filter(
            (p) =>
              p.modules?.includes(m.id) &&
              !p.weeks?.some(
                (w) =>
                  curriculum.weeks.find((z) => z.id === w)?.module === m.id,
              ),
          );
          return !mw.length && !extras.length
            ? ""
            : `<section class="module"><p class="eyebrow">Module ${String(m.id).padStart(2, "0")}</p><h3>${esc(m.title)}</h3><p>${esc(m.question)}</p>${mw.map(weekHTML).join("")}${extras.map((p) => `<p><a href="#post/${encodeURIComponent(p.id)}">${esc(p.title)} →</a></p>`).join("")}</section>`;
        })
        .join("")}${weeks
        .filter((w) => !w.module)
        .map(
          (w) =>
            `<section class="module"><p class="eyebrow">${q.id === 4 ? "Final capstone" : "Quarterly synthesis lab"}</p>${weekHTML(w)}</section>`,
        )
        .join("")}</details>`;
    })
    .join("");
  target.innerHTML = `<p class="fine">2026–27 · 4 quarters · 12 modules · 48 lessons + 4 synthesis checkpoints.<br>“Planned” means no resource has been published for that lesson yet.</p>${quarterHTML || empty("No lessons match these filters. Try another search or switch to Videos & writing.")}<p class="fine">The curriculum is a learning sequence; lesson titles are questions to investigate.</p>`;
}
function blogLibrary(domain) {
  const selected = blogDomains.some(item => item.id === domain) ? domain : "";
  const entries = posts.filter(post => post.type === "blog").map(post => ({
    post, domains: blogDomainIds(post),
    searchText: [post.title, post.excerpt, post.intro, ...(post.topics || [])].join(" ").toLowerCase()
  }));
  main.innerHTML = `<div class="wrap life-blog-library">
    <header class="life-blog-library-heading"><a href="#blog">← Back to Community</a><h1>Blog library</h1>
      <p>Read the latest writing or browse by life domain.</p></header>
    <div class="life-blog-library-filters">
      <div><label for="blog-domain">Life domain</label><select id="blog-domain"><option value="">All blogs</option>${blogDomains.map(({id,title}) =>
        `<option value="${id}"${id === selected ? " selected" : ""}>${esc(title)} (${entries.filter(entry => entry.domains.includes(id)).length})</option>`).join("")}</select></div>
      <div><label for="blog-search">Search blogs</label><input id="blog-search" type="search" placeholder="Search by title or topic"></div>
      <p id="blog-count" role="status"></p>
    </div>
    ${loadError ? `<p class="notice error">${esc(loadError)}</p>` : ""}
    <div class="grid learn-content-grid" id="blog-posts"></div>
  </div>`;
  const filter = main.querySelector('#blog-domain');
  const search = main.querySelector('#blog-search');
  const count = main.querySelector('#blog-count');
  const results = main.querySelector('#blog-posts');
  function update() {
    const query = search.value.trim().toLowerCase();
    const visible = entries.filter(({ domains, searchText }) =>
      (!filter.value || domains.includes(filter.value)) && searchText.includes(query));
    count.textContent = `${visible.length} published ${visible.length === 1 ? "blog" : "blogs"}`;
    results.innerHTML = visible.map(({ post }) => card(post)).join("") ||
      empty(filter.value || query ? "No blogs match. Try All blogs or a different search." : "No blogs have been published yet.");
  }
  filter.onchange = () => {
    history.replaceState(history.state, "", filter.value ? `#blogs/${filter.value}` : "#blogs");
    update();
  };
  search.oninput = update;
  update();
}
function blog() {
  libraryState.view = "blog";
  libraryState.query = "";
  main.innerHTML='<div class="life-community-page"><section id="life-forum" aria-label="Community forum"></section><section id="life-blog" class="wrap life-blog-section" aria-label="Blog"></section><section id="life-culture-map" class="wrap life-blog-section" aria-label="Cultural atlas"></section><section id="life-questionnaires" aria-label="Questionnaires"></section></div>';
  // Mount both canonical renderers in independent roots. Forum refreshes cannot erase the blog.
  renderDiscussion(main.querySelector('#life-forum'));
  renderLearningHub(main.querySelector('#life-blog'),{embeddedBlog:true});
  detachCultureAtlas=mountCultureAtlas(main.querySelector('#life-culture-map'));
  renderQuestionnaires(main.querySelector('#life-questionnaires'),{embedded:true});
}
function post(id) {
  const p = posts.find((p) => p.id === id);
  if (!p) {
    main.innerHTML = `<div class="wrap">${heading("Not found", "This piece isn’t here.", "It may have been unpublished, or the address may be incomplete.")}<a href="#library">Back to the library →</a></div>`;
    return;
  }
  if (p.type === "blog") {
    renderNotebookBlogPost(main, p, posts);
    attachPublishedClip(main,p,accountState);
    document.title = `${p.seoTitle || p.title} · Nobody’s Simple`;
    const blogDescription = document.querySelector('meta[name="description"]');
    if (blogDescription) blogDescription.content = p.seoDescription || p.excerpt || "Psychology for choosing what to do next.";
    return;
  }
  const hasVideoBlock = p.blocks?.some((block) => block.type === "youtube");
  const theme = ["cream", "sage", "dark"].includes(p.theme) ? p.theme : "cream";
  const hero = ["standard", "minimal", "image", "video"].includes(p.hero) ? p.hero : "standard";
  main.innerHTML = `<div class="wrap"><a href="#library">← Back to Learn</a><article class="article theme-${theme} hero-${hero}"><p class="eyebrow">${typeLabel[p.type] || "Writing"} · ${esc((p.topics || []).join(" · "))}</p><h1>${esc(p.title)}</h1><p class="lead">${esc(p.intro || p.excerpt || "")}</p>${p.type === "video" && !hasVideoBlock ? `<div class="video-gate"><h3>Watch right here.</h3><p>Playing this video connects to YouTube.</p><button class="button secondary" id="play-video">▶ Play video</button></div>` : safeImage(p.thumbnail) ? `<img class="full" src="${esc(p.thumbnail)}" alt="${esc(p.thumbnailAlt || "")}" ${thumbnailDisplay(p)}>` : ""}<div class="article-body">${renderPostBody(p, posts)}</div>${p.modules?.length ? `<p class="fine">In ${p.modules.map((id) => esc(curriculum.modules.find((m) => m.id === id)?.title || "")).join(" · ")}</p>` : ""}</article></div>`;
  document.title = `${p.seoTitle || p.title} · Nobody’s Simple`;
  const description = document.querySelector('meta[name="description"]');
  if (description) description.content = p.seoDescription || p.excerpt || "Psychology for choosing what to do next.";
  const play = document.getElementById("play-video");
  if (play)
    play.onclick = () => {
      const id = youtubeID(p.youtube);
      if (!id) return;
      const iframe = document.createElement("iframe");
      iframe.className = "video";
      iframe.title = p.title;
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      play.parentElement.replaceWith(iframe);
    };
}
function toolsPage() {
  main.innerHTML = `<div class="wrap">${heading("Interactive systems", "A place to work<br>through the moment.", "Start with a feeling, a difficult decision, or the smallest possible next step.")}<div class="grid"><a class="card" href="#compass"><span class="index">01</span><h3>Emotion compass</h3><p>Explore 107 distinct emotion words across pleasantness and energy.</p><span class="arrow">Open compass →</span></a><a class="card" href="#questions"><span class="index">02</span><h3>From emotion to action</h3><p>Your eight-question reflection, from what feels true to the kind of challenge you face.</p><span class="arrow">Begin reflection →</span></a><a class="card" href="#navigator"><span class="index">03</span><h3>Make a little room</h3><p>Three short paths for overwhelming or uncertain moments.</p><span class="arrow">Choose a starting point →</span></a></div></div>`;
}
function compass() {
  let x = selectedEmotion?.x || 0,
    y = selectedEmotion?.y || 0;
  main.innerHTML = `<div class="wrap">${heading("01 / The emotion compass", "Give the feeling<br>a little more language.", "Drag across the graph, use the sliders, or choose a word that fits.")}<div class="tool-layout"><div class="compass-shell"><svg class="compass" viewBox="0 0 520 520" role="group" aria-label="Emotion compass: pleasantness horizontally and energy vertically"><defs><linearGradient id="wash"><stop stop-color="#ecd5cc"/><stop offset="1" stop-color="#e0e8c8"/></linearGradient></defs><rect x="38" y="38" width="444" height="444" rx="12" fill="url(#wash)"/><path d="M38 260H482 M260 38V482" stroke="#82907b" stroke-width="1"/><path d="M38 149H482 M38 371H482 M149 38V482 M371 38V482" stroke="#8b9a7e" stroke-dasharray="2 7" opacity=".35"/><text class="axis" x="260" y="20" text-anchor="middle">HIGH ENERGY ↑</text><text class="axis" x="260" y="509" text-anchor="middle">↓ LOW ENERGY</text><text class="axis" x="45" y="277">UNPLEASANT</text><text class="axis" x="475" y="277" text-anchor="end">PLEASANT</text>${emotions.map((e) => `<circle class="dot" data-emotion="${e.id}" cx="${260 + e.x * 2.08}" cy="${260 - e.y * 2.08}" r="4" fill="${colours[e.family]}"><title>${esc(e.label)} · ${e.family}</title></circle>`).join("")}<g id="marker" pointer-events="none"><circle r="13" fill="none" stroke="#233d32" stroke-width="2"/><circle r="4" fill="#233d32"/><path d="M-20 0H-15 M15 0H20 M0 -20V-15 M0 15V20" stroke="#233d32"/></g></svg><div class="coordinates"><label>Pleasantness <output id="x-out"></output><input id="pleasantness" type="range" min="-100" max="100" value="${x}" aria-label="Pleasantness: unpleasant to pleasant"></label><label>Energy <output id="y-out"></output><input id="energy" type="range" min="-100" max="100" value="${y}" aria-label="Energy: low to high"></label></div></div><aside class="reading card"><p class="eyebrow">A word to try on</p><div id="emotion-reading" aria-live="polite"></div><p class="fine">Nearby possibilities</p><div class="emotion-list" id="nearby"></div><p class="fine" style="margin-top:20px">The same feeling can have different energy for different people. These positions are starting points, not a measurement or diagnosis.</p><a class="button" href="#questions">Reflect on this feeling →</a></aside></div><section class="section"><p class="eyebrow">Every word from your wheel</p><h2>Find your own fit.</h2><p class="fine">All 108 positions from the Junto emotion & feeling wheel: 107 distinct words. “Dismayed” appears under both Sadness and Surprise.</p><label class="field">Search the emotion vocabulary<input type="search" id="emotion-search" placeholder="Try hopeful, anxious, tranquil…"></label><div id="vocabulary"></div></section></div>`;
  const select = (e) => {
    selectedEmotion = e;
    x = e.x;
    y = e.y;
    update(e);
  };
  const update = (forced) => {
    const near = nearestEmotions(emotions, x, y);
    selectedEmotion = forced || near[0];
    document
      .getElementById("marker")
      .setAttribute(
        "transform",
        `translate(${260 + x * 2.08} ${260 - y * 2.08})`,
      );
    document.getElementById("pleasantness").value = x;
    document.getElementById("energy").value = y;
    document.getElementById("x-out").value = `${x}`;
    document.getElementById("y-out").value = `${y}`;
    document
      .querySelectorAll(".dot")
      .forEach((d) =>
        d.classList.toggle(
          "selected",
          d.dataset.emotion === selectedEmotion.id,
        ),
      );
    document.getElementById("emotion-reading").innerHTML =
      `<h2>${esc(selectedEmotion.label)}</h2><p>${esc(selectedEmotion.family)}${selectedEmotion.parent ? " / " + esc(selectedEmotion.parent) : ""}</p><span class="badge">${forced ? "Your chosen word" : "Nearest starting point"}</span>`;
    document.getElementById("nearby").innerHTML = near
      .map(
        (e) =>
          `<button data-id="${e.id}" class="${selectedEmotion.id === e.id ? "active" : ""}">${esc(e.label)}</button>`,
      )
      .join("");
    document
      .getElementById("nearby")
      .querySelectorAll("button")
      .forEach(
        (b) =>
          (b.onclick = () =>
            select(emotions.find((e) => e.id === b.dataset.id))),
      );
  };
  document.getElementById("pleasantness").oninput = (e) => {
    x = +e.target.value;
    update();
  };
  document.getElementById("energy").oninput = (e) => {
    y = +e.target.value;
    update();
  };
  const svg = main.querySelector("svg");
  let dragging = false;
  const move = (e) => {
    const point = svg.createSVGPoint();
    point.x = e.clientX;
    point.y = e.clientY;
    const p = point.matrixTransform(svg.getScreenCTM().inverse());
    x = Math.max(-100, Math.min(100, Math.round((p.x - 260) / 2.08)));
    y = Math.max(-100, Math.min(100, Math.round((260 - p.y) / 2.08)));
    update();
  };
  svg.onpointerdown = (e) => {
    dragging = true;
    svg.setPointerCapture(e.pointerId);
    move(e);
  };
  svg.onpointermove = (e) => {
    if (dragging) move(e);
  };
  svg.onpointerup = () => (dragging = false);
  svg.onpointercancel = () => (dragging = false);
  const vocab = () => {
    const query = document.getElementById("emotion-search").value.toLowerCase();
    document.getElementById("vocabulary").innerHTML =
      Object.keys(colours)
        .map((f) => {
          const words = emotions.filter(
            (e) =>
              e.family === f &&
              [e.label, e.family, e.parent]
                .join(" ")
                .toLowerCase()
                .includes(query),
          );
          return words.length
            ? `<h3>${f}</h3><div class="emotion-list">${words.map((e) => `<button data-id="${e.id}" aria-label="${esc(e.label + " · " + e.family + (e.parent ? " · " + e.parent : ""))}">${esc(e.label)}</button>`).join("")}</div>`
            : "";
        })
        .join("") ||
      '<p class="notice">No wheel labels match. Try a related word, or explore the families above.</p>';
    document
      .getElementById("vocabulary")
      .querySelectorAll("button")
      .forEach(
        (b) =>
          (b.onclick = () => {
            select(emotions.find((e) => e.id === b.dataset.id));
            document
              .getElementById("emotion-reading")
              .scrollIntoView({ block: "center", behavior: "smooth" });
          }),
      );
  };
  document.getElementById("emotion-search").oninput = vocab;
  vocab();
  update(selectedEmotion);
}
const prompts = [
  "Describe what happened and what you directly noticed. You can distinguish an observation from something that feels true.",
  "What meaning, prediction or assumption have you added? What else could explain it?",
  "What might feel threatened or important: safety, dignity, connection, fairness, or something else? It is okay not to know.",
  "Name the values pulling in different directions. What does each one ask of you?",
  "Given this situation, which value deserves to guide the next step? Why?",
  "Choose one specific action small enough to take today.",
  "Consider both possibilities without judging yourself. Moving away from discomfort can sometimes be protective.",
  "For example: uncertainty, a practical obstacle, a relationship conflict, a value trade-off, a structural constraint, or something else.",
];
function questioning() {
  if (questionMoodBefore === null) {
    main.innerHTML = `<div class="wrap question-layout"><a href="#tools">← All tools</a><p class="eyebrow" style="margin-top:30px">02 / From emotion to action</p>${moodRatingMarkup({ id: "question-mood-before", outputId: "question-mood-before-value", buttonId: "question-mood-start", heading: "How are you feeling before you begin?", intro: "Slide to mark your overall mood. This starting point stays in this tab while you work through the questions.", buttonText: "Begin reflection →" })}</div>`;
    bindMoodRating(main, {
      id: "question-mood-before",
      outputId: "question-mood-before-value",
      buttonId: "question-mood-start",
      onSubmit: (value) => {
        questionMoodBefore = value;
        questioning();
      },
    });
    return;
  }
  const complete = questionStep === 8;
  main.innerHTML = `<div class="wrap question-layout"><a href="#tools">← All tools</a><p class="eyebrow" style="margin-top:30px">02 / From emotion to action</p>${selectedEmotion ? `<p class="badge">Starting with ${esc(selectedEmotion.label)}</p>` : ""}<div class="progress" aria-label="Reflection steps">${questions.map((q, i) => `<button data-step="${i}" class="${i <= questionStep ? "active" : ""}" aria-label="Question ${i + 1}: ${esc(q)}" ${i === questionStep ? 'aria-current="step"' : ""}></button>`).join("")}</div>${complete ? `<div class="question-panel"><h2>Your reflection.</h2><p>You can return to any question and change your answer.</p><div class="review">${questions.map((q, i) => `<section><h3>${i + 1}. ${esc(q)}</h3><p>${esc(answers[i] || "Not answered")}</p></section>`).join("")}</div>${questionMoodAfter === null ? moodRatingMarkup({ id: "question-mood-after", outputId: "question-mood-after-value", buttonId: "question-mood-compare", heading: "How are you feeling now?", intro: "After completing your reflection, slide to mark your overall mood again.", buttonText: "Show my mood change →" }) : `${moodComparisonMarkup(questionMoodBefore, questionMoodAfter)}<div class="row"><button class="button" id="export-reflection">Download reflection</button><button class="button secondary" id="restart">Start again</button></div>`}</div>` : `<div class="question-panel"><p class="eyebrow">Question ${questionStep + 1} of 8</p><h2 id="question-title">${esc(questions[questionStep])}</h2><p>${esc(prompts[questionStep])}</p><textarea id="answer" aria-labelledby="question-title" placeholder="Write what comes to mind…">${esc(answers[questionStep])}</textarea><div class="question-nav"><button class="button secondary" id="previous" ${questionStep === 0 ? "disabled" : ""}>← Previous</button><button class="button" id="next">${questionStep === 7 ? "Review reflection" : "Next question"} →</button></div></div>`}<div class="notice"><p>Your answers stay in this tab unless you choose to save a draft on this device. They are never sent to the website owner.</p><div class="row"><button class="chip" id="save-reflection">Save on this device</button><button class="chip" id="load-reflection">Load saved draft</button><button class="chip" id="clear-reflection">Clear saved draft</button></div><p id="reflection-status" role="status" class="fine"></p></div></div>`;
  if (complete && questionMoodAfter === null) {
    bindMoodRating(main, {
      id: "question-mood-after",
      outputId: "question-mood-after-value",
      buttonId: "question-mood-compare",
      onSubmit: (value) => {
        questionMoodAfter = value;
        questioning();
        main
          .querySelector(".mood-comparison")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      },
    });
  }
  const storeAnswer = () => {
    const input = document.getElementById("answer");
    if (input) {
      if (answers[questionStep] !== input.value) questionMoodAfter = null;
      answers[questionStep] = input.value;
    }
  };
  main.querySelectorAll("[data-step]").forEach(
    (b) =>
      (b.onclick = () => {
        storeAnswer();
        questionStep = +b.dataset.step;
        questioning();
      }),
  );
  const input = document.getElementById("answer");
  if (input) {
    input.oninput = storeAnswer;
    document.getElementById("next").onclick = () => {
      storeAnswer();
      questionStep++;
      questioning();
    };
    document.getElementById("previous").onclick = () => {
      storeAnswer();
      questionStep--;
      questioning();
    };
  } else {
    if (questionMoodAfter !== null)
      document.getElementById("export-reflection").onclick = () =>
        download(
          "my-reflection.txt",
          `${questions
            .map((q, i) => `${i + 1}. ${q}\n${answers[i] || "Not answered"}`)
            .join("\n\n")}\n\nMood before reflection: ${questionMoodBefore} / 10\nMood after reflection: ${questionMoodAfter} / 10\nMood rating change: ${questionMoodAfter - questionMoodBefore} points`,
        );
    const restart = document.getElementById("restart");
    if (restart) restart.onclick = () => {
      if (confirm("Clear the answers in this tab and begin again?")) {
        answers = Array(8).fill("");
        questionStep = 0;
        questionMoodBefore = null;
        questionMoodAfter = null;
        questioning();
      }
    };
  }
  const status = (t) =>
    (document.getElementById("reflection-status").textContent = t);
  document.getElementById("save-reflection").onclick = () => {
    try {
      localStorage.setItem(
        "ns-reflection",
        JSON.stringify({
          answers,
          step: questionStep,
          moodBefore: questionMoodBefore,
          moodAfter: questionMoodAfter,
        }),
      );
      status(
        "Saved on this device. Anyone using this browser profile could load it.",
      );
    } catch {
      status("This browser could not save the draft.");
    }
  };
  document.getElementById("load-reflection").onclick = () => {
    try {
      const d = JSON.parse(localStorage.getItem("ns-reflection"));
      if (!d || !Array.isArray(d.answers) || d.answers.length !== 8)
        return status("No saved draft found.");
      if (
        answers.some(Boolean) &&
        !confirm("Replace the current answers with your saved draft?")
      )
        return;
      answers = d.answers.map(String);
      questionStep = Math.max(0, Math.min(8, +d.step || 0));
      questionMoodBefore = Number.isInteger(d.moodBefore)
        ? Math.max(0, Math.min(10, d.moodBefore))
        : null;
      questionMoodAfter = Number.isInteger(d.moodAfter)
        ? Math.max(0, Math.min(10, d.moodAfter))
        : null;
      questioning();
    } catch {
      status("The saved draft could not be read.");
    }
  };
  document.getElementById("clear-reflection").onclick = () => {
    try {
      localStorage.removeItem("ns-reflection");
      status(
        "Saved draft removed. The answers currently in this tab are unchanged.",
      );
    } catch {
      status("Could not access saved drafts.");
    }
  };
}
function download(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function navigatorPage() {
  main.innerHTML = `<div class="wrap question-layout">${heading("03 / Make a little room", "One small next step.", "Choose the closest fit. You can change your answer.")}<div id="navigator-mood-gate">${moodRatingMarkup({ id: "navigator-mood-before", outputId: "navigator-mood-before-value", buttonId: "navigator-mood-start", heading: "How are you feeling before you begin?", intro: "Slide to mark your overall mood. This starting point stays in this tab while you try a small step.", buttonText: "Choose a path →" })}</div><section id="navigator-content" hidden><div class="tabs"><button data-path="overwhelmed" class="active">Too much at once</button><button data-path="stuck">Stuck between options</button><button data-path="disconnected">Disconnected or far away</button></div><div class="card" id="path"></div></section></div>`;
  let moodBefore = 5;
  const paths = {
    overwhelmed: [
      "Make the moment smaller",
      [
        "Name the one pressure that is loudest.",
        "Choose one thing that can wait.",
        "Pick a manageable two-minute action.",
      ],
    ],
    stuck: [
      "Make the decision more visible",
      [
        "Write down the options you are considering.",
        "Name the value each option serves.",
        "Choose one small, reversible way to learn more.",
      ],
    ],
    disconnected: [
      "Reconnect with your surroundings",
      [
        "Notice three things you can see nearby.",
        "Choose a comfortable physical anchor, such as your feet on the floor.",
        "Consider one person or familiar activity you could reconnect with.",
      ],
    ],
  };
  const show = (key) => {
    const [title, steps] = paths[key];
    document.getElementById("path").innerHTML =
      `<h2>${title}</h2>${steps.map((s) => `<label class="path-step" style="display:block"><input type="checkbox">${s}</label>`).join("")}<a class="button" href="#questions">Explore the situation further →</a><div class="navigator-mood-finish">${moodRatingMarkup({ id: "navigator-mood-after", outputId: "navigator-mood-after-value", buttonId: "navigator-mood-compare", heading: "How are you feeling now?", intro: "After trying a step, slide to mark your overall mood again.", buttonText: "Show my mood change →" })}<div id="navigator-mood-comparison" hidden></div></div>`;
    bindMoodRating(main, {
      id: "navigator-mood-after",
      outputId: "navigator-mood-after-value",
      buttonId: "navigator-mood-compare",
      onSubmit: (moodAfter) => {
        const comparison = main.querySelector("#navigator-mood-comparison");
        comparison.innerHTML = moodComparisonMarkup(moodBefore, moodAfter);
        comparison.hidden = false;
        comparison.scrollIntoView({ behavior: "smooth", block: "center" });
      },
    });
    main
      .querySelectorAll("[data-path]")
      .forEach((b) => b.classList.toggle("active", b.dataset.path === key));
  };
  bindMoodRating(main, {
    id: "navigator-mood-before",
    outputId: "navigator-mood-before-value",
    buttonId: "navigator-mood-start",
    onSubmit: (value) => {
      moodBefore = value;
      main.querySelector("#navigator-mood-gate").hidden = true;
      main.querySelector("#navigator-content").hidden = false;
      main
        .querySelectorAll("[data-path]")
        .forEach((b) => (b.onclick = () => show(b.dataset.path)));
      show("overwhelmed");
    },
  });
}
function about() {
  main.innerHTML = `<div class="wrap about-copy">${heading("About Nobody’s Simple", "Nobody is a type.<br>Or a single story.", "Psychological ideas should help us see our situations more clearly.")}<p>Nobody’s Simple brings together original writing, a structured learning curriculum, videos and practical reflection tools.</p><p>The curriculum moves through four questions: What am I seeing? What keeps this pattern going? What outside forces shape my choices? What should guide the next step?</p><div class="row"><a class="button" href="#library">Explore the curriculum</a><a href="https://www.youtube.com/@nobodyssimple" target="_blank" rel="noopener noreferrer">Visit the YouTube channel ↗</a></div><img class="banner-strip" src="banner.png" alt="Nobody’s Simple — Psychology for choosing what to do next"></div>`;
}
function install() {
  main.innerHTML = `<div class="wrap about-copy">${heading("Keep it close", "Use it like an app.", "Add Nobody’s Simple to your home screen for quick access.")}<div class="card"><h3>On iPhone or iPad</h3><p>Open this website in Safari. Tap Share, then Add to Home Screen.</p><h3>On Android</h3><p>Open this website in Chrome. Open the browser menu, then choose Install app or Add to Home screen.</p><h3>On desktop</h3><p>Use your browser’s install icon if it offers one.</p><p class="fine">Previously visited pages and tools can work offline. Videos and publishing need an internet connection. New writing appears when you reconnect and refresh.</p></div></div>`;
}
function renderStimSpace() {
  main.innerHTML = `<div class="wrap stim-space-page"><a class="back-link" href="#tools">← Back to the toolbox</a><section class="page-intro"><p class="eyebrow">Sensory & focus</p><h1>Stim Space</h1><p class="lead">A playful digital space for movement, touch, sound and visual stimulation. Pause, switch or leave whenever you like.</p></section><iframe class="stim-space-frame" title="Stim Space sensory playground" src="nd-play.html?embedded=1" loading="eager"></iframe><p class="fine stim-space-note">Stim Space is part of Nobody’s Simple. Your saved sensory recipes stay in this browser.</p></div>`;
}
function renderSystemsPage() {
  try {
    renderSystemsQuestionnaire(main);
  } catch (error) {
    console.error("Systems questionnaire could not be opened", error);
    main.innerHTML = `<div class="wrap about-copy questionnaire-load-error"><p class="eyebrow">Questionnaires</p><h1>This questionnaire could not open.</h1><p>Refresh once and try again. Your existing questionnaires and the rest of Nobody’s Simple are still available.</p><div class="row"><a class="button" href="#questionnaires">Back to questionnaires</a><a href="#home">Back to the main screen</a></div></div>`;
  }
}
let detachLife=()=>{};
function route() {
  main.querySelector('[data-life-focus-host]')?._nsSimplyFocusCleanup?.();
  main._lifestyleAbort?.abort();
  detachLife();detachLife=()=>{};
  cleanupQuickToolsPage();
  detachQuickUrge();detachQuickUrge=()=>{};
  cleanupNSFieldGuide();
  cleanupCommunity();
  detachCultureAtlas?.();detachCultureAtlas=undefined;
  main.onclick = null;
  const routeParts = location.hash.slice(1).split("/");
  const [name,id] = routeParts;
  if(name==='guide'&&id==='urge-pause'){location.replace('#urge-pause');return;}
  if(name==='guide'&&id==='quick-tools'){location.replace('#home');return;}
  // Retired feature: old bookmarks and shared links do not reopen it.
  if(name==='hypothesis'){location.replace('#home');return;}
  if(name==='lab'||name==='journey'){location.replace('#home');return;}
  const safeRoutePart = raw => {try{return decodeURIComponent(raw||'');}catch{return '';}};
  if (name === "maps" || (name === "tool" && id === "maps")) { location.replace("#account/maps"); return; }
  const currentName = name || "home";
  document.body.dataset.lifeRoute=currentName;
  document.body.removeAttribute('data-starting');
  updateLifeBanner(accountState(),location.hash);
  setupHomeUpdates(posts);
  if(name === "routes" || name === "route") { location.replace("#home"); return; }
  if(accountState().locked && ['wisbody','tool','route-tool','play','guided','questions','compass','personality','systems','big-five','stim-space'].includes(name)){
    main.innerHTML='<div class="wrap"><h1>Your saved work is locked</h1><p>Confirm your identity in Account before opening an activity that can read or save private work.</p><a class="button" href="#account">Open account to unlock</a></div>';return;
  }
  const startRoutes = new Set(["help", "navigate", "questions", "navigator", "compass"]);
  document.querySelector("[data-more-menu]")?.removeAttribute("open");
  document.querySelectorAll("[data-route-link]").forEach((a) => {
    const linkName = (a.hash || "").slice(1).split("/")[0];
    const active =
      currentName === linkName ||
      (["library","blog","writing","watch","wisbody","support"].includes(currentName) && linkName === "home") ||
      (currentName === "wisbody" && linkName === "library") ||
      (["personality", "big-five", "systems"].includes(currentName) && linkName === "questionnaires") ||
      (startRoutes.has(currentName) && linkName === "home") ||
      (currentName === "investigate" && linkName === "home") ||
      (["need","route-tool","route-topic","route-activity","route-atlas"].includes(currentName) && linkName === "home") ||
      (currentName === "steady-tool" && linkName === "home") ||
      (currentName === "problem" && linkName === "home") ||
      (["workbook","workbook-topic"].includes(currentName) && linkName === "home") ||
      (["learn", "writing", "watch"].includes(currentName) && linkName === "library") ||
      (["tool", "play", "guided"].includes(currentName) && linkName === "tools") ||
      (currentName === "post" && linkName === "blog");
    if (active) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  (
    ({
      home: () => {if(id==='remember'||id==='reviews')detachLife=mountCompassPreview(main,accountState,id);else detachLife=mountCharacter(main,accountState,localStorage,{compassPreview:id==='preview'});},
      "": () => {detachLife=mountCharacter(main,accountState);},
      "classic-home": () => homePage({learningView:"home"}),
      triumphs: () => {detachLife=mountTriumphs(main,accountState);},
      grounding: () => {detachLife=mountGrounding(main,accountState);},
      'urge-pause': () => {detachQuickUrge=renderNSUrgePause(main)||(()=>{});},
      guide: () => renderNSFieldGuide(main, routeParts.slice(1).map(safeRoutePart), accountState(), accountState),
      help: () => renderNeedsConsole(main),
      navigate: () => {
        const bits=routeParts.slice(1).map(safeRoutePart);
        if(bits[0]==='atlas'&&bits[1]&&atlasGet(bits[1]))showWorkbook({topic:bits[1]});
        else if(bits[0]==='atlas')renderNeedsConsole(main,bits);
        else renderNeedsConsole(main,bits);
      },
      workbook: () => showWorkbook({mode:safeRoutePart(id),option:safeRoutePart(routeParts[2])}),
      "workbook-topic": () => showWorkbook({topic:safeRoutePart(id)}),
      need: () => {
        const target=safeRoutePart(id);
        if(routeParts[2]==='try'&&target.startsWith('process-')){renderNeedsActivity(main,target);return;}
        if(target==='support-safety'){renderNeedsActivity(main,target);return;}
        const match=getNeedsMode('regulate')?.options.find(x=>x.target===target);
        const mode=match?'regulate':target.startsWith('process-')?'process':null;
        const found=match||(mode&&getNeedsMode(mode)?.options.find(x=>x.target===target));
        if(found)showWorkbook({mode,option:found.id});
        else renderNeedsActivity(main,target);
      },
      "route-activity": () => {
        const mode=safeRoutePart(id),choice=safeRoutePart(routeParts[2]),target=safeRoutePart(routeParts[3]);
        const selected=getNeedsMode(mode)?.options.find(x=>x.id===choice&&x.type==='activity'&&x.target===target);
        if(!selected||!pathGuideForOption(mode,choice)){location.hash='#navigate';return;}
        if(target==='support-safety'){renderNeedsActivity(main,target,{mode,option:choice});return;}
        showWorkbook({mode,option:choice});
      },
      "route-tool": () => {
        const mode=safeRoutePart(id),choice=safeRoutePart(routeParts[2]),target=safeRoutePart(routeParts[3]);
        const selected=getNeedsMode(mode)?.options.find(x=>x.id===choice&&x.type==='tool'&&x.target===target);
        if(!selected||!pathGuideForOption(mode,choice)){location.hash='#navigate';return;}
        showWorkbook({mode,option:choice});
      },
      "route-topic": () => {
        const mode=safeRoutePart(id),choice=safeRoutePart(routeParts[2]),target=safeRoutePart(routeParts[3]);
        const selected=getNeedsMode(mode)?.options.find(x=>x.id===choice&&x.type==='topic'&&x.target===target);
        if(!selected||!pathGuideForOption(mode,choice)||!atlasGet(target)){location.hash='#navigate';return;}
        showWorkbook({mode,option:choice});
      },
      "route-atlas": () => {
        const mode=safeRoutePart(id),choice=safeRoutePart(routeParts[2]);
        const selected=getNeedsMode(mode)?.options.find(x=>x.id===choice&&x.type==='atlas');
        if(!selected||!pathGuideForOption(mode,choice)){location.hash='#navigate/atlas';return;}
        showWorkbook({mode,option:choice});
      },
      problem: () => {const key=safeRoutePart(id);if(key==='social-anxiety')renderJudgementManual(main);else if(moodGuideIds.has(key))renderMoodManual(main,key);else if(experienceGuideIds.has(key))showExperienceGuide(key);else if(clinicalGuideIds.has(key))showClinicalGuide(key);else if(thinkGuideIds.has(key))showThinkGuide(key);else if(habitGuideIds.has(key))showHabitGuide(key);else if(behaviourGuideIds.has(key))showBehaviourGuide(key);else if(connectionGuideIds.has(key))showConnectionGuide(key);else if(fhsGuideIds.has(key))showFhsGuide(key);else if(workGuideIds.has(key))showWorkGuide(key);else if(changesGuideIds.has(key))showChangesGuide(key);else if(cfmGuideIds.has(key))showCfmGuide(key);else if(selfImageGuideIds.has(key))showSelfImageGuide(key);else if(focusGuideIds.has(key))showFocusGuide(key);else if(digitalGuideIds.has(key))showDigitalGuide(key);else if(bodyGuideIds.has(key))showBodyGuide(key);else if(accessGuideIds.has(key))showAccessGuide(key);else if(atlasGet(key))renderReasoningGuide(main,key);else renderNSProblemGuide(main,key);},
      investigate: () => {const previous=safeRoutePart(id);const key=previous==='feelings'?'overwhelm':previous==='relationships'?'arguments':previous;
        location.replace('#'+(key&&atlasGet(key)?'problem/'+key:'navigate'));},
      library: () => {
        if(id === 'quotes'){wisbodyPage();return;}
        // Preserve external links to the public blog and other published media,
        // but retire the curriculum and obsolete debate/crash shelves.
        if(!id||id==='courses'){location.replace(id==='courses'?'#learn/courses':'#learn');return;}
        if(['crash','debates'].includes(id)){location.replace('#learn');return;}
        libraryState.view=id;libraryState.query='';library();
      },
      learn: () => {
        // Course catalogue: independent, linkable courses, not a mandatory
        // syllabus. Old Journey content and progress remain untouched.
        const bits=routeParts.slice(1).map(safeRoutePart);
        const [kind]=bits;
        const valid=!kind||(kind==='courses'&&bits.length===1)||
          (kind==='category'&&bits.length===2)||
          (kind==='course'&&bits.length===2)||
          (kind==='how-it-works'&&bits.length===1)||
          (kind==='lesson'&&bits.length===3)||
          (kind==='review'&&(bits.length===1||bits.length===3));
        if(!valid){location.replace('#learn');return;}
        libraryState.view=kind==='courses'?'courses':'home';
        libraryState.query='';
        library(bits);
      },
      blog,
      blogs: () => blogLibrary(safeRoutePart(id)),
      writing: blog,
      tools: () => {
        // The separate, uncontextualised tools catalogue is retired. Old
        // #tools bookmarks enter the supported choice-led navigation instead.
        location.replace('#navigate');
      },
      tool: () => {
        const toolId = safeRoutePart(id);
        if(toolId.startsWith('atlas-')&&atlasGet(toolId.slice(6))){renderReasoningTool(main,toolId.slice(6));}
        else {renderTool(main, toolId);enhanceToolGuide(main, toolId);attachSteadyGuidebookToTool(main,toolId);}
      },
      "steady-tool": () => {
        const guideId=safeRoutePart(id);
        const toolId=safeRoutePart(routeParts[2]||'');
        if(!steadyGuide(guideId)){location.hash='#navigate/regulate';return;}
        const match=getNeedsMode('regulate')?.options.find(x=>x.target===guideId);
        if(match)showWorkbook({mode:'regulate',option:match.id});
        else {renderTool(main,toolId);enhanceToolGuide(main,toolId);attachSteadyGuidebookToTool(main,toolId,guideId);}
      },
      play: () => {
        const toolId = safeRoutePart(id);
        if (toolId.startsWith('game-')) renderRegulationGame(main, toolId.slice(5));
        else renderInteractiveTool(main, toolId);
      },
      guided: () => renderLifeNavigation(main, safeRoutePart(id)),
      team: () => renderTeam(main),
      simplyfocus: () => location.replace('#lifestyle/focus'),
      lifestyle: () => renderLifestyle(main, safeRoutePart(id)),
      "stim-space": renderStimSpace,
      questionnaires: () => renderQuestionnaires(main),
      "big-five": () => renderBigFive(main),
      systems: renderSystemsPage,
      personality: () => renderPersonalityTest(main),
      compass: () =>
        renderCompass(main, emotions, (e) => (selectedEmotion = e)),
      questions: questioning,
      navigator: navigatorPage,
      about,
      install: () => renderInstall(main),
      community: () => renderCommunity(main, "feedback"),
      volunteer: () => renderCommunity(main, "volunteer"),
      wisbody: wisbodyPage,
      account: () => renderAccount(main, id || "home"),
      profile: () => renderMemberProfile(main, safeRoutePart(id)),
      discussion: () => id ? renderDiscussion(main, safeRoutePart(id)) : blog(),
      messages: () => renderMessages(main, safeRoutePart(id)),
      "discussion-moderation": () => renderDiscussionModeration(main),
      maps: () => renderAccount(main, "maps"),
      watch: () => {
        libraryState.view = "videos";
        libraryState.query = "";
        library();
      },
      post: () => post(safeRoutePart(id)),
    })[name] || (() => homePage({learningView:"home"}))
  )();
  enhanceAccountRoute(main, currentName, safeRoutePart(id));
  if (name === 'problem' || name === 'workbook-topic') void mountPublishedTopicEditorial(main,safeRoutePart(name === 'problem'? id : routeParts[1]));
  window.scrollTo(0, 0);
  attachQuickToolsPage(main,location.hash,accountState);
  const title =
    name === "blogs" ? "Blog library" : name === "learn" && (id === "lesson" || id === "path")
      ? (main.querySelector("h1")?.textContent?.trim() || "Learn")
      : name === "navigate"
      ? "Find your next step"
      : name === "workbook" || name === "workbook-topic"
      ? (main.querySelector('h1')?.textContent?.trim() || 'Interactive field guide')
      : name === "help"
      ? "Find your next step"
      : ["need","steady-tool","route-activity","route-tool","route-topic","route-atlas"].includes(name)
      ? (main.querySelector('h1')?.textContent?.trim() || 'Your next step')
      : name === "support"
      ? "Get help"
      : name === "questionnaires"
      ? "Questionnaires"
      : name === "big-five"
      ? "Big Five questionnaire"
      : name === "systems"
      ? "Systems questionnaire"
      : name === "personality"
      ? "Nobody’s Simple Personality Test"
      : name === "simplyfocus"
      ? "SimplyFocus"
      : name === "stim-space"
      ? "Stim Space"
      : name === "team"
        ? "Meet the team"
        : name === "play"
          ? main.querySelector("#interactive-title")?.textContent || "Interactive tool"
          : name && name !== "home"
            ? name.charAt(0).toUpperCase() + name.slice(1)
            : "";
  document.title = `${title ? title + " · " : ""}Nobody’s Simple`;
  const appLabels = {
    home: "Character",
    "classic-home": "Original Home",
    triumphs: "Triumphs",
    grounding: "Sanctuary",
    lifestyle: "Work",
    guide: "My Notepad",
    help: "Home",
    navigate: "Home",
    workbook: "Interactive field guide",
    "workbook-topic": "Interactive field guide",
    need: "Your next step",
    "steady-tool": "Your next step",
    "route-activity": "Your next step",
    "route-tool": "Your next step",
    "route-topic": "Your psychological guide",
    "route-atlas": "Find a topic",
    investigate: "Investigate & Learn",
    problem: "Your Psychological Guide",
    tools: "Tools",
    library: "Home",
    learn: "Learn",
    blog: "Community",
    blogs: "Blog library",
    writing: "Home",
    account: "Account",
    profile: "Profile",
    discussion: "Discussion board",
    messages: "Messages",
    "discussion-moderation": "Community moderation",
    maps: "My Maps",
    support: "Get help",
    simplyfocus: "Work",
    "stim-space": "Stim Space",
    questionnaires: "Questionnaires",
    "big-five": "Questionnaires",
    systems: "Questionnaires",
    personality: "Questionnaires",
    community: "Feedback",
    volunteer: "Get involved",
    team: "Meet the team",
    install: "Save as an app",
    compass: "Emotion Compass",
    questions: "Work something out",
    navigator: "Navigate my life",
  };
  const pageLabel = ["tool","route-tool"].includes(name)
    ? main.querySelector(".tool-heading h1, .tool-page h1")?.textContent?.trim() || "Tool"
    : name === "play"
      ? main.querySelector("#interactive-title")?.textContent?.trim() || "Interactive tool"
      : appLabels[currentName] || (title || "Nobody’s Simple");
  const pageKicker = (currentName === "home" || startRoutes.has(currentName))
    ? "Today"
    : ["help", "navigate", "need", "steady-tool", "workbook", "workbook-topic", "route-activity","route-tool","route-topic","route-atlas", "questions", "navigator", "compass"].includes(currentName)
      ? "Start here"
    : currentName === "problem" ? "Understand a problem"
    : currentName === "investigate" ? "Understand a problem"
    : currentName === "lifestyle" ? "Your work space"
    : currentName === "guide" ? "Your private notes"
    : ["tools", "tool", "play", "guided", "simplyfocus", "questionnaires", "big-five", "systems", "personality"].includes(currentName)
        ? "Explore"
        : currentName === "support"
          ? "Real-world support"
          : "Nobody’s Simple";
  const pageLabelNode = document.querySelector("[data-app-page-label]");
  const pageKickerNode = document.querySelector("[data-app-page-kicker]");
  if (pageLabelNode) pageLabelNode.textContent = pageLabel;
  if (pageKickerNode) pageKickerNode.textContent = pageKicker;
}
const editorialRequest = new AbortController();
const editorialDeadline = setTimeout(() => editorialRequest.abort(), 3500);
try {
  const r = await fetch("content.json", { cache: "no-store", signal: editorialRequest.signal });
  if (!r.ok) throw Error();
  const data = await r.json();
  if (!Array.isArray(data.posts)) throw Error();
  posts = data.posts
    .filter((p) => p.status === "published")
    .sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
} catch {
  loadError =
    "Published content could not be loaded. Check your connection and refresh; the curriculum and tools remain available.";
} finally {
  clearTimeout(editorialDeadline);
}
await accountReady;
window.addEventListener('ns:account-profile-change',()=>refreshLifeIdentity(accountState()));
window.addEventListener('ns:journey-refresh',()=>refreshLifeIdentity(accountState()));
configureAccountHost({maps:renderMaps, tools:accountTools.map(x=>({...x,href:x.href||`#tool/${encodeURIComponent(x.id)}`})), posts});
if((!location.hash||location.hash==="#home")&&notebookStartsFirst())history.replaceState(null,"","#guide");
// This is an in-page jump. Changing the fragment would dispatch the app router.
document.querySelector('a.skip[href="#main"]')?.addEventListener('click', event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView({block:'start'});
});
let lastLifeHash=location.hash||'#home',lifeTransition=null;
// Header disclosure menus are mutually exclusive; Escape and outside clicks dismiss them.
document.addEventListener('click',ev=>{const clicked=ev.target.closest('.life-header-menu');for(const menu of document.querySelectorAll('.life-header-menu[open]'))if(menu!==clicked||ev.target.closest('a[href]'))menu.open=false;});
document.addEventListener('keydown',ev=>{if(ev.key!=='Escape')return;const menu=document.querySelector('.life-header-menu[open]');if(menu){menu.open=false;menu.querySelector('summary')?.focus();}});
window.addEventListener("hashchange",()=>{
 const next=location.hash||'#home',dir=directionBetween(lastLifeHash,next);lastLifeHash=next;
 const prefs=accountState().preferences||{},reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||prefs.motion==='reduce'||prefs.lowStim;
 if(lifeTransition){lifeTransition.skipTransition();lifeTransition=null;}
 document.documentElement.dataset.lifeDirection=dir||'none';
 if(dir&&!reduce&&typeof document.startViewTransition==='function'){
   const t=document.startViewTransition(()=>route());lifeTransition=t;
   t.finished.catch(()=>{}).finally(()=>{if(lifeTransition===t)lifeTransition=null;});
 }else{route();if(dir&&!reduce&&main.animate){const shift=dir==='left'?'translateX(-32px)':dir==='right'?'translateX(32px)':dir==='down'?'translateY(32px)':'translateY(-32px)';main.animate([{opacity:.65,transform:shift},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});}}
});
route();
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("sw.js").catch(() => {});
