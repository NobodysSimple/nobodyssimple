import {renderStrategyHome} from './strategy.mjs';
import { escapeHTML as esc, nearestEmotions, safeHref, safeImage } from "./core.mjs";
import { profileFor, stateItems } from "./emotion-profiles.mjs";
import { tools, toolGroups, situations, situationSubparts } from "./tool-catalog.mjs";
import { interactiveCardMarkup, interactiveHrefFor, interactiveTools, recommendInteractiveTools } from "./interactive-tools.mjs";
import { renderSensoryRecipe } from "./sensory-recipe.mjs";
import { renderSocialBattery } from "./social-battery.mjs";
import { renderLoadBalancer } from "./load-balancer.mjs";
import { renderMaskingMap } from "./masking-map.mjs";

// Keep short, memorable tool names. The descriptions explain what each does.
const toolTitleAliases = {
  "state-check": "Body & State Check",
  "body-check": "Body Check",
  "mixed-feelings": "Mixed Feelings",
  "emotion-timeline": "Emotion Timeline",
  "emotion-check-in": "Feelings Check-In",
  "brain-dump": "Brain Dump",
  "thought-map": "Thought Map",
  "reality-map": "Reality Map",
  "cbt-journal": "CBT Journal",
  "assumption-finder": "Assumption Finder",
  "rumination": "Rumination Check",
  "quick-reset": "Sensory Reset",
  "grounding": "Grounding",
  "sensory-profile": "Sensory Profile",
  "sensory-recipe": "Sensory Recipe",
  "social-battery": "Social Battery",
  "load-balancer": "Load Balancer",
  "transition": "Transition Planner",
  "start-starter": "Start Barrier",
  "motivation-map": "Motivation Map",
  "friction": "Friction Finder",
  "small-step": "Small Step",
  "if-then": "If–Then Plan",
  "decision-map": "Decision Map",
  "future-perspectives": "Future Perspectives",
  "premortem": "Pre-Mortem",
  "commitment": "Decision Review",
  "pattern-map": "Pattern Map",
  "function-finder": "Function Finder",
  "pattern-experiment": "Pattern Experiment",
  "conversation-map": "Conversation Map",
  "needs-clarifier": "Needs Clarifier",
  "boundary-builder": "Boundary Builder",
  "conflict-map": "Conflict Map",
  "repair": "Repair Plan",
  "values-discovery": "Values Discovery",
  "identity-map": "Identity Map",
  "possible-selves": "Possible Selves",
  "personal-rules": "Personal Rules",
  "contradictions": "Two Truths",
  "life-areas": "Life Areas",
  "gratitude": "Appreciation",
  "difficult-day": "Difficult Day",
  "weekly-review": "Weekly Review",
  "claim-checker": "Claim Checker",
  "evidence-strength": "Evidence Guide",
  "argument-map": "Argument Map",
  "stim-space": "Stim Space",
  "worry-sort": "Worry Sort",
  "masking-map": "Masking Map",
  "environment-design": "Environment Design",
  "reward-design": "Reward Design",
  "progress-evidence": "Progress Evidence",
  "conflict-pattern": "Conflict Pattern",
  "positive-memory": "Positive Memory",
  "competing-models": "Alternative Explanations",
  "uncertainty-calibration": "Confidence Check",
  "emotion-compass": "Emotion Compass",
  "regulation-picker": "Regulation Picker",
  "breathing-pacer": "Breathing Pacer",
  "muscle-release": "Muscle Release",
  "infinite-pattern": "Infinite Pattern",
  "control-zones": "Control Zones",
  "perspective-wheel": "Perspective Wheel",
  "trigger-chain-builder": "Trigger Chain",
  "pattern-loop-simulator": "Pattern Loop",
  "cost-benefit-balance": "Cost–Benefit",
  "value-conflict-balance": "Values Balance",
  "friction-finder": "Friction Finder",
  "task-shrinker": "Task Shrinker",
  "urgent-important-matrix": "Priority Matrix",
  "energy-budget": "Energy Budget",
  "thought-defusion": "Thought Defusion",
  "urge-surfing": "Urge Surfing",
  "safe-enough-scale": "Safety Scale",
  "self-compassion-perspective": "Self-Compassion",
  "savouring-timer": "Savouring Timer",
  "choice-pause": "Choice Pause",
  "social-script-builder": "Social Scripts",
  "anger-pause": "Anger Pause",
  "resentment-load": "Fair Load",
  "shame-context": "Shame Check",
  "guilt-responsibility": "Guilt Check",
  "jealousy-request": "Jealousy Plan",
  "rejection-response": "Rejection Reset",
  "grief-date": "Grief Plan",
  "low-mood-reconnect": "Low Mood Plan",
  "panic-preparation": "Panic Plan",
  "disappointment-reset": "Disappointment Reset",
  "loneliness-contact": "Connection Plan",
  "perfection-finish": "Good Enough",
  "shutdown-card": "Shutdown Card",
  "meltdown-plan": "Meltdown Plan",
  "burnout-adjustments": "Burnout Reset",
  "time-reality": "Time Reality",
  "memory-offload": "Memory Offload",
  "impulse-pause": "Impulse Pause",
  "change-preview": "Change Preview",
  "processing-request": "Processing Request",
  "reading-access": "Reading Access",
  "coordination-plan": "Coordination Plan",
  "appointment-brief": "Appointment Brief",
  "care-balance": "Care Balance",
};
for (const item of [...tools, ...interactiveTools]) {
  if (toolTitleAliases[item.id]) item.title = toolTitleAliases[item.id];
}

const yt = "https://www.youtube.com/@nobodyssimple";
const forms = {
  feedback:
    "https://docs.google.com/forms/d/e/1FAIpQLSdrMFICnfVKFyEMVYW0wnj0_XWKCM8i89s9lZ1ixFLN5od_bw/viewform",
  appFeedback:
    "https://docs.google.com/forms/d/e/1FAIpQLSfQLjiIGB16nCsxHJ-eRGGqeqbDFOEGFV9QBSjn0ZVDfQmfyg/viewform?usp=header",
  volunteer:
    "https://docs.google.com/forms/d/e/1FAIpQLSewCnWbRoRvElX6a6ZcbByvjJu6yRuHTIAWipQr5sb3gb7p_Q/viewform",
};
const mapKey = "ns-personal-maps-v1";
const card = (tool) =>
  `<a class="card feature-card tone-${esc(toolGroups.find((g) => g[0] === tool.group)?.[2] || "mint")}" href="${esc(tool.href || `#tool/${encodeURIComponent(tool.id)}`)}"><span class="feature-mark" aria-hidden="true">✳</span><span class="eyebrow">${esc(toolGroups.find((g) => g[0] === tool.group)?.[1] || "Tool")}</span><h3>${esc(tool.title)}</h3><p>${esc(tool.short)}</p><span class="arrow">Open tool <span aria-hidden="true">↗</span></span></a>`;
const area = (eyebrow, title, intro) =>
  `<section class="page-intro"><p class="eyebrow">${esc(eyebrow)}</p><h1>${title}</h1><p class="lead">${intro}</p></section>`;
const loadMaps = () => {
  try {
    const v = JSON.parse(localStorage.getItem(mapKey) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};
function saveMap(entry) {
  const maps = loadMaps();
  maps.unshift({
    ...entry,
    id: crypto.randomUUID(),
    savedAt: new Date().toISOString(),
    status: "New observation",
  });
  localStorage.setItem(mapKey, JSON.stringify(maps.slice(0, 250)));
}
export function moodRatingMarkup({
  id,
  outputId,
  buttonId,
  heading = "How are you feeling right now?",
  intro = "Slide to mark your overall mood, as you define it.",
  buttonText = "Continue",
} = {}) {
  return `<section class="mood-checkin-card"><p class="eyebrow">A quick check-in</p><h3>${esc(heading)}</h3><p>${esc(intro)}</p><label class="mood-slider-label" for="${esc(id)}"><span>Overall mood</span><output id="${esc(outputId)}" for="${esc(id)}">5 / 10</output></label><input id="${esc(id)}" class="mood-slider" type="range" min="0" max="10" step="1" value="5" aria-label="Overall mood, from very low or unpleasant to very good or pleasant"><div class="mood-scale"><span>Very low / unpleasant</span><span>Very good / pleasant</span></div><p class="mood-instruction">Move the slider to choose a rating.</p><button class="button" id="${esc(buttonId)}" type="button" disabled>${esc(buttonText)}</button></section>`;
}
export function bindMoodRating(root, { id, outputId, buttonId, onSubmit }) {
  const slider = root.querySelector(`#${id}`),
    output = root.querySelector(`#${outputId}`),
    button = root.querySelector(`#${buttonId}`);
  if (!slider || !output || !button) return;
  const update = () => {
    const value = `${slider.value} / 10`;
    output.value = value;
    output.textContent = value;
    button.disabled = false;
  };
  let activePointerId = null;
  const setValueFromPointer = (event) => {
    const bounds = slider.getBoundingClientRect();
    const inset = Math.min(12, bounds.width / 2);
    const travel = Math.max(1, bounds.width - inset * 2);
    const ratio = Math.max(
      0,
      Math.min(1, (event.clientX - bounds.left - inset) / travel),
    );
    const minimum = Number(slider.min) || 0;
    const maximum = Number(slider.max) || 10;
    const stepValue = Number(slider.step);
    const step = Number.isFinite(stepValue) && stepValue > 0 ? stepValue : 1;
    const value = minimum + Math.round((ratio * (maximum - minimum)) / step) * step;
    slider.value = String(Math.max(minimum, Math.min(maximum, value)));
    update();
  };
  slider.addEventListener("input", update);
  slider.addEventListener("change", update);
  slider.addEventListener("pointerdown", (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    activePointerId = event.pointerId;
    try {
      slider.focus({ preventScroll: true });
    } catch {
      slider.focus();
    }
    if (typeof slider.setPointerCapture === "function") {
      try {
        slider.setPointerCapture(event.pointerId);
      } catch {
        // Keep coordinate-based dragging available if capture is unsupported.
      }
    }
    event.preventDefault();
    setValueFromPointer(event);
  });
  slider.addEventListener("pointermove", (event) => {
    if (event.pointerId === activePointerId) setValueFromPointer(event);
  });
  slider.addEventListener("pointerup", (event) => {
    if (event.pointerId !== activePointerId) return;
    setValueFromPointer(event);
    activePointerId = null;
    slider.dispatchEvent(new Event("change", { bubbles: true }));
  });
  slider.addEventListener("pointercancel", () => (activePointerId = null));
  slider.addEventListener("keydown", (event) => {
    if (
      [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "Home",
        "End",
        "PageUp",
        "PageDown",
      ].includes(event.key)
    )
      update();
  });
  slider.addEventListener("click", () => (button.disabled = false));
  button.addEventListener("click", () => { window.dispatchEvent(new CustomEvent("ns:mood", {detail:{value:Number(slider.value)}})); onSubmit(Number(slider.value)); });
}
export function moodComparisonMarkup(before, after) {
  const first = Math.max(0, Math.min(10, Math.round(Number(before) || 0))),
    last = Math.max(0, Math.min(10, Math.round(Number(after) || 0))),
    change = last - first,
    summary = change > 0 ? `Up ${change} ${change === 1 ? "point" : "points"}` : change < 0 ? `Down ${Math.abs(change)} ${change === -1 ? "point" : "points"}` : "No change";
  return `<section class="mood-comparison" aria-label="Mood check-in comparison"><p class="eyebrow">Your mood check-in</p><div class="mood-score-row"><span>Before</span><div class="mood-track" role="meter" aria-label="Mood rating before" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${first}"><span style="width:${first * 10}%"></span></div><b>${first} / 10</b></div><div class="mood-score-row"><span>After</span><div class="mood-track" role="meter" aria-label="Mood rating after" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${last}"><span style="width:${last * 10}%"></span></div><b>${last} / 10</b></div><p class="mood-change">${summary}</p><p class="fine">This compares your two ratings; it cannot tell you what caused a change.</p></section>`;
}
function renderHomeDashboardLegacy(root, posts) {
  const latest = (posts || []).filter((p) => p.type === "blog").slice(0, 3);
  root.innerHTML = `<div class="home-wrap"><section class="cover-hero"><img class="cover-image" src="banner.png" alt="Nobody’s Simple — Psychology for choosing what to do next"><div class="cover-cta"><p class="eyebrow">A practical psychology project</p><p>Start with the moment you’re in. Find one thing that might help.</p><a class="button bright" href="#help">Help me figure out what I need <span aria-hidden="true">↗</span></a></div></section><div class="quick-actions"><a href="#help"><span>01</span><b>Help me figure out what I need</b><small>Three tailored starting points</small></a><a href="#compass"><span>02</span><b>Name the feeling or state</b><small>Emotions, energy and body cues</small></a><a href="#library"><span>03</span><b>Follow a learning thread</b><small>52 weeks · four quarters</small></a><a href="#account/maps"><span>04</span><b>My Maps</b><small>Return to notes saved on this device</small></a></div>
 <section class="personality-promo" aria-labelledby="personality-promo-title"><span class="personality-promo-icon" aria-hidden="true">✳</span><div><p class="eyebrow">Questionnaires · explore without a fixed type</p><h2 id="personality-promo-title">A useful guide, not a fixed type.</h2><p>Choose between the Nobody’s Simple Personality Test and a separate Big Five questionnaire. Both are reflective tools, not clinical or proven psychometric tests.</p></div><div class="personality-promo-action"><span>2 ROUTES · SITUATIONS OR FIVE DIMENSIONS</span><a class="button" href="#questionnaires">Open questionnaires ↗</a></div></section>
 <section class="install-ribbon"><div class="round-icon">↗</div><div><p class="eyebrow">Keep it close</p><h2>Add Nobody’s Simple to your home screen</h2><p>Your web app—one tap away, no app store required.</p></div><a href="#install" class="button">Install the app <span aria-hidden="true">→</span></a><button type="button" class="icon-button" data-install-prompt aria-label="Install Nobody’s Simple">↓</button></section>
 <section class="channel-hero"><div><p class="eyebrow">The Nobody’s Simple channel</p><h2>Watch the ideas take shape.</h2><p>Animated psychology, complicated questions and useful ways to choose what to do next.</p></div><a class="channel-cta" href="${yt}" target="_blank" rel="noopener noreferrer"><span class="play-button">▶</span><span><small>VISIT THE CHANNEL</small><strong>Watch on YouTube</strong></span><span aria-hidden="true">↗</span></a></section>
 <section class="editorial-section new-offerings"><div class="section-head"><div><p class="eyebrow">New ways into the project</p><h2>Play or meet the person behind it.</h2></div></div><div class="grid"><a class="card new-offering play-offering" href="#tools"><span class="index">NO WRITING / 01</span><h3>Try something interactive.</h3><p>Tap, move, sort, listen or explore a visual activity in your own way.</p><span class="arrow">Browse interactive tools ↗</span></a><a class="card new-offering team-offering" href="#team"><span class="index">MEET THE TEAM / 02</span><h3>One person, many threads.</h3><p>Meet Drew and the research, support work and promises behind Nobody’s Simple.</p><span class="arrow">Read our story ↗</span></a></div></section>\n <section class="editorial-section"><div class="section-head"><div><p class="eyebrow">A living field guide</p><h2>More than one way into a moment.</h2></div><a class="text-link" href="#tools">Explore the toolbox ↗</a></div><div class="grid feature-grid">${["emotion-check-in", "state-check", "reality-map", "small-step"].map((id) => card(tools.find((t) => t.id === id))).join("")}</div></section>
 <section class="journey-banner"><div><p class="eyebrow">Recursive autonomy · 2026–27</p><h2>Notice the pattern.<br>Decide what should guide you.</h2><p>Four quarters. Twelve modules. A course framework ready to build over time.</p><a class="button light-button" href="#library">Explore the curriculum →</a></div><div class="journey-stamp">SEE <span>✳</span> TRACE <span>✳</span><br>RESIST <span>✳</span> GOVERN</div></section>
 <section class="editorial-section blog-preview"><div class="section-head"><div><p class="eyebrow">Inside Learn</p><h2>Notes from Nobody’s Simple.</h2></div><a class="text-link" href="#blog">All blog posts ↗</a></div><div class="grid">${latest.length ? latest.map((p) => `<a class="card post-card" href="#post/${encodeURIComponent(p.id)}">${p.thumbnail ? `<img src="${esc(p.thumbnail)}" alt="${esc(p.thumbnailAlt || "")}" loading="lazy">` : `<div class="post-placeholder" aria-hidden="true">Aa</div>`}<div class="copy"><span class="badge">${esc((p.topics || []).join(" · ") || "A note")}</span><h3>${esc(p.title)}</h3><p>${esc(p.excerpt || "")}</p><span class="arrow">Read the piece →</span></div></a>`).join("") : `<div class="empty">The blog is ready for your first post in Staff login.</div>`}</div></section>
 <section class="community-ribbon"><div><p class="eyebrow">Built with people, not just for people</p><h2>Shape what we make next.</h2><p>Suggest a topic, challenge an idea or help make the project more useful.</p></div><div class="row"><a class="button bright" href="#community">Share feedback</a><a class="button outline-light" href="#volunteer">Volunteer with us</a></div></section><section class="home-app-banner"><div><span class="eyebrow">A web app, on your phone</span><h2>Carry a calmer next step.</h2><p>Add it to your home screen. No app-store account or download fee.</p></div><a href="#install" class="button bright">How to add the app ↗</a></section></div>`;
  root.querySelector("[data-install-prompt]").onclick = () =>
    document.getElementById("install")?.scrollIntoView({ behavior: "smooth" });
}

function activeAnnouncements(posts) {
  const nowTime = Date.now();
  return (posts || [])
    .filter((post) => post.type === "announcement" && post.status === "published")
    .filter((post) => (!post.announcementStart || new Date(post.announcementStart).valueOf() <= nowTime) && (!post.announcementEnd || new Date(post.announcementEnd).valueOf() >= nowTime))
    .sort((a, b) => Number(Boolean(b.announcementPinned)) - Number(Boolean(a.announcementPinned)) || Number(b.announcementPriority || 0) - Number(a.announcementPriority || 0) || String(b.updatedAt || b.publishedAt || "").localeCompare(String(a.updatedAt || a.publishedAt || "")))
    .slice(0, 6);
}
function announcementSummary(post) {
  // The rail is intentionally a teaser. The complete announcement stays on
  // the published post route, so a long block or body must never spill onto
  // the home screen.
  const raw = String(post.excerpt || post.intro || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!raw) return "A new site update is available.";
  return raw.length > 180 ? `${raw.slice(0, 177).trimEnd()}…` : raw;
}
function announcementHref(post) {
  const value = String(post.announcementLink || "#blog").trim();
  if (!value || value === "#blog") return `#post/${encodeURIComponent(post.id)}`;
  return value.startsWith("#") ? value : safeHref(value) || "#blog";
}
function announcementRail(posts) {
  const items = activeAnnouncements(posts);
  if (!items.length) return `<section class="announcement-rail announcement-empty" aria-label="Updates"><span class="announcement-label">UPDATES</span><p>New notes and site changes will appear here.</p><a href="#blog">Read the latest notes</a></section>`;
  return `<section class="announcement-rail" data-announcement-rail aria-label="Updates"><div class="announcement-rail-head"><span class="announcement-label">UPDATES</span><span class="announcement-count">${items.length} update${items.length === 1 ? "" : "s"}</span></div><div class="announcement-slides">${items.map((post, index) => { const href = announcementHref(post); const external = /^https?:/i.test(href); return `<article class="announcement-slide" data-announcement-slide ${index ? "hidden" : ""}><span class="announcement-kind">${esc(post.announcementLabel || post.category || "Update")}</span><div class="announcement-copy"><b>${esc(post.title || "Site update")}</b><p>${esc(announcementSummary(post))}</p></div><a href="${esc(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>Read the update ↗</a></article>`; }).join("")}</div>${items.length > 1 ? `<div class="announcement-controls"><button type="button" data-announcement-prev aria-label="Previous update">Previous</button><span data-announcement-position>1 / ${items.length}</span><button type="button" data-announcement-next aria-label="Next update">Next</button></div>` : ""}</section>`;
}
function renderHomeLegacy(root, posts) {
  const allPosts = posts || [];
  const latestBlog = allPosts.find((post) => post.type === "blog");
  const latestVideo = allPosts.find((post) => post.type === "video");
  const maps = loadMaps();
  const continueSection = maps.length ? `<section class="home-section home-continue"><div class="home-section-head"><div><p class="eyebrow">Continue</p><h2>Pick up where you stopped.</h2></div><a href="#account/maps">Open My Maps</a></div><div class="continue-grid"><a class="continue-card" href="#account/maps"><span class="continue-icon">↗</span><div><b>${esc(maps[0].title || "Saved map")}</b><p>${esc(maps[0].status || "Saved note")} · ${new Date(maps[0].savedAt).toLocaleDateString()}</p></div><strong>Open</strong></a><a class="continue-card" href="#help"><span class="continue-icon">✳</span><div><b>Find another starting point</b><p>Tell us what is happening and what would help.</p></div><strong>Start</strong></a></div></section>` : `<section class="home-section home-first-visit"><p class="eyebrow">New here?</p><h2>Start with one clear question.</h2><p>Use quick help, a tool or the learning library. You do not need to know the right label first.</p><a class="button" href="#help">Find my starting point</a></section>`;
  const contentCard = (post, verb) => post ? `<a class="latest-card" href="#post/${encodeURIComponent(post.id)}">${post.thumbnail && safeImage(post.thumbnail) ? `<img src="${esc(post.thumbnail)}" alt="${esc(post.thumbnailAlt || "")}" loading="lazy">` : `<span class="latest-placeholder" aria-hidden="true">${post.type === "video" ? "▶" : "Aa"}</span>`}<div><span class="eyebrow">${post.type === "video" ? "Latest video" : "Latest note"}</span><h3>${esc(post.title)}</h3><p>${esc(post.excerpt || post.intro || "")}</p><strong>${verb}</strong></div></a>` : `<div class="latest-card latest-empty"><span class="eyebrow">${verb === "Watch" ? "Videos" : "Notes"}</span><h3>New content will appear here.</h3><p>Check back when the next update is published.</p></div>`;
  root.innerHTML = `<div class="home-wrap home-app">${announcementRail(allPosts)}<section class="home-masthead"><img src="banner.png" alt="Nobody’s Simple illustrated landscape"><div><p class="eyebrow">Psychology for real life</p><h1>What would help today?</h1><p>Understand what is happening. Find a useful next step.</p></div></section><section class="home-section home-doors" aria-labelledby="home-doors-title"><div class="home-section-head"><div><p class="eyebrow">Start here</p><h2 id="home-doors-title">Choose what you need.</h2></div><a href="#help">Quick help</a></div><div class="home-door-grid"><a class="home-door door-now" href="#help"><span>RIGHT NOW</span><h3>Help me right now</h3><p>I feel stressed, stuck, overwhelmed or confused.</p><strong>Find a tool</strong></a><a class="home-door door-map" href="#help"><span>WORK SOMETHING OUT</span><h3>Help me work something out</h3><p>I need help with a decision, relationship, career or life problem.</p><strong>Find my starting point</strong></a><a class="home-door door-explore" href="#tools"><span>LOOK AROUND</span><h3>I want to explore</h3><p>Read, watch, learn, play or try a reflection.</p><strong>Explore</strong></a></div><p class="home-shortcut">Not sure? <a href="#help">Tell me what is going on</a> · 2 minutes to start</p></section>${continueSection}<section class="home-section home-quick"><div class="home-section-head"><div><p class="eyebrow">Quick help</p><h2>Small tools for this moment.</h2><p>Short activities with clear instructions.</p></div><a href="#tools">Browse all tools</a></div><div class="home-quick-grid"><a href="#compass"><b>Understand a feeling</b><span>Emotion Compass</span></a><a href="#tool/brain-dump"><b>Clear my head</b><span>Mental Load tools</span></a><a href="#tool/quick-reset"><b>Calm my body</b><span>Quick Reset</span></a><a href="#questions"><b>Choose a next step</b><span>Emotion to Action</span></a></div></section><section class="home-section home-understand"><div class="home-section-head"><div><p class="eyebrow">Understand yourself</p><h2>A guide, not a label.</h2><p>Explore your patterns, then decide what you want to do with them.</p></div></div><div class="understand-grid"><a href="#personality"><b>Psychological Profile</b><span>Build a detailed personal guide.</span><strong>Start</strong></a><a href="#compass"><b>My Patterns</b><span>Notice feelings, body states and repeated loops.</span><strong>Explore</strong></a><a href="#account/maps"><b>My Maps</b><span>Keep notes and experiments on this device.</span><strong>Open</strong></a></div></section><section class="home-section home-latest"><div class="home-section-head"><div><p class="eyebrow">Latest</p><h2>New from Nobody’s Simple.</h2></div><a href="#blog">All notes</a></div><div class="latest-grid">${contentCard(latestBlog, "Read")} ${contentCard(latestVideo, "Watch")}</div></section><section class="home-section home-learn"><div><p class="eyebrow">Learn and explore</p><h2>Understand psychology well enough to think for yourself.</h2><p>Follow the curriculum, use the interactive playground, or make a soundscape.</p><div class="home-link-row"><a class="button" href="#library">Open Learn</a><a class="button secondary" href="#lifestyle/focus">Open SimplyFocus</a><a class="button secondary" href="#tools">Play and explore</a></div></div></section><section class="home-section home-why"><div><p class="eyebrow">Why this exists</p><h2>People are complicated. Advice should not flatten them.</h2><p>Nobody’s Simple helps you understand what is happening, find the right kind of help and choose what to do next.</p><a href="#blog">Read the story</a></div></section><section class="home-section home-community"><div><p class="eyebrow">Help shape the project</p><h2>Share feedback or get involved.</h2><p>Tell us what works, what does not and what would help next.</p></div><div class="home-link-row"><a class="button" href="#community">Send feedback</a><a class="button secondary" href="#volunteer">Volunteer</a><a class="button secondary" href="#install">Install the app</a></div></section></div>`;
  const consoleCta = root.querySelector(".home-masthead h1");
  if (consoleCta) consoleCta.insertAdjacentHTML("afterend", '<a class="button home-console-cta" href="#help">Open the navigation console ↗</a>');
  const rightNow = root.querySelector(".door-now");
  const workItOut = root.querySelector(".door-map");
  if (rightNow) { rightNow.href = "#tool/quick-reset"; rightNow.querySelector("strong").textContent = "Start with a quick reset"; }
  if (workItOut) { workItOut.href = "#questions"; workItOut.querySelector("strong").textContent = "Work through the moment"; }
  const latestLink = root.querySelector(".home-latest .home-section-head > a");
  if (latestLink) latestLink.textContent = "Blog";
  const kofiSection = document.createElement("section");
  kofiSection.className = "home-section kofi-support";
  kofiSection.setAttribute("aria-labelledby", "kofi-support-title");
  kofiSection.innerHTML = `<div class="kofi-spark kofi-spark-one" aria-hidden="true"></div><div class="kofi-spark kofi-spark-two" aria-hidden="true"></div><div class="kofi-profile"><div class="kofi-profile-art"><img src="kofi-profile.png" alt="A small character bowing with gratitude"></div><div class="kofi-copy"><p class="eyebrow">Support the project</p><h2 id="kofi-support-title">Help keep Nobody’s Simple growing.</h2><p>If this platform has helped you, you can tip to support the time, tools and hosting behind it.</p></div></div><a class="button kofi-button" href="https://ko-fi.com/nobodyssimple" target="_blank" rel="noopener noreferrer">Tip on Ko-fi <span aria-hidden="true">↗</span></a>`;
  root.querySelector(".home-app")?.append(kofiSection);
  const rail = root.querySelector("[data-announcement-rail]");
  if (rail) {
    const slides = [...rail.querySelectorAll("[data-announcement-slide]")];
    let index = 0;
    const show = (next) => { index = (next + slides.length) % slides.length; slides.forEach((slide, i) => { slide.hidden = i !== index; }); const position = rail.querySelector("[data-announcement-position]"); if (position) position.textContent = `${index + 1} / ${slides.length}`; };
    rail.querySelector("[data-announcement-prev]")?.addEventListener("click", () => show(index - 1));
    rail.querySelector("[data-announcement-next]")?.addEventListener("click", () => show(index + 1));
  }
}

export function renderHome(root, posts = [], options = {}) {
  return renderStrategyHome(root, posts, announcementRail(posts), {...options, renderConsole: pane => renderHelp(pane, {home:true})});
}

export function renderHelp(root, options = {}) {
  const primaryChoices = [
    { key: "feel", label: "Feeling something", examples: "upset, numb, angry or anxious", icon: "♡", sourceIds: ["feel"] },
    { key: "think", label: "Thinking too much", examples: "worry, confusion or spiralling", icon: "⌁", sourceIds: ["think"] },
    { key: "body", label: "Body feels off", examples: "tired, overloaded or restless", icon: "≈", sourceIds: ["body"] },
    { key: "act", label: "Need to act", examples: "tasks, choices or getting started", icon: "→", sourceIds: ["decision", "start"] },
    { key: "relate", label: "Dealing with someone", examples: "conflict, boundaries or relationships", icon: "∞", sourceIds: ["relate"] },
    { key: "unsure", label: "Not sure", examples: "explore gently from here", icon: "?", sourceIds: ["unsure"] },
  ];
  const primaryIds = new Set(["feel", "think", "body", "relate", "unsure"]);
  const moreChoices = situations
    .filter((situation) => !primaryIds.has(situation.id))
    .map((situation) => ({
      key: situation.id,
      label: situation.label,
      examples: situation.examples,
      icon: "✦",
      sourceIds: [situation.id],
    }));
  const allChoices = [...primaryChoices, ...moreChoices];
  const choiceFor = (key) => allChoices.find((choice) => choice.key === key);
  const subpartsMarkup = (choice) => {
    if (choice.sourceIds.length !== 1) return "";
    const parent = choice.sourceIds[0];
    const parts = situationSubparts[parent] || [];
    if (!parts.length) return "";
    return `<details class="console-narrow-options" data-subparts-for="${esc(choice.key)}" hidden><summary>Make this more specific <span>(optional)</span></summary><div class="console-subpart-grid">${parts.map((part) => `<label class="console-subpart-card"><input class="console-choice-input" type="checkbox" name="subpart" value="${esc(parent)}:${esc(part.id)}"><span><b>${esc(part.label)}</b><small>${esc(part.examples)}</small></span><i aria-hidden="true">✓</i></label>`).join("")}</div></details>`;
  };
  const choiceMarkup = (choice, extraClass = "") => `<div class="console-option ${extraClass}"><label class="console-situation-card"><input class="console-choice-input" type="checkbox" name="situation" value="${esc(choice.key)}"><span class="console-choice-icon" aria-hidden="true">${choice.icon}</span><span class="console-choice-copy"><b>${esc(choice.label)}</b><small>${esc(choice.examples)}</small></span><i class="console-choice-tick" aria-hidden="true">✓</i></label>${subpartsMarkup(choice)}</div>`;
  const goals = [
    ["understand", "Understand it", "make more sense of what is happening"],
    ["calmer", "Feel steadier", "settle or regulate first"],
    ["organise", "Organise it", "sort thoughts, demands or information"],
    ["decide", "Make a choice", "compare options or priorities"],
    ["action", "Start something", "reduce friction and take one step"],
    ["communicate", "Handle a conversation", "prepare a request, boundary or repair"],
  ];
  const energyLevels = [
    ["0", "Very little", "Keep the first step as small as possible."],
    ["1", "Some", "A short reflection or practical step may fit."],
    ["2", "Plenty", "You can choose a fuller activity if you want to."],
  ];
  root.innerHTML = `<div class="wrap home-console-wrap"><header class="console-dialogue"><div class="console-character-frame"><img id="console-character" src="ns-character-guide.webp" alt="" width="240" height="280"></div><div class="console-speech"><p class="eyebrow">Help me choose</p><h2 id="console-question" tabindex="-1">What’s happening?</h2><p id="console-prompt" aria-live="polite">Choose anything that feels close. More than one is okay.</p><ol class="console-progress" aria-label="Your progress"><li aria-current="step">Moment</li><li>What helps</li><li>Energy</li></ol><form id="navigator-form" class="navigator-layout console-form"><section class="console-stage" data-console-stage="0"><fieldset><legend class="sr-only">Select the situations that fit</legend><div class="console-primary-grid console-all-situations">${allChoices.map((choice) => choiceMarkup(choice, "primary")).join("")}</div><a class="console-investigate-link" href="#investigate"><span aria-hidden="true">◇</span><span><strong>I want to learn about a problem</strong><small>Explore why it may be happening through a guided investigation and tailored resources.</small></span><span aria-hidden="true">→</span></a></fieldset></section><section class="console-stage" data-console-stage="1" hidden><fieldset><legend class="sr-only">What would help?</legend><p class="console-stage-hint">Choose one, or continue without choosing.</p><div class="console-goal-grid">${goals.map(([value, label, description]) => `<label class="console-goal-card"><input class="console-choice-input" type="radio" name="goal" value="${value}"><span><b>${esc(label)}</b><small>${esc(description)}</small></span><i aria-hidden="true">✓</i></label>`).join("")}</div></fieldset></section><section class="console-stage" data-console-stage="2" hidden><fieldset><legend class="sr-only">How much energy is available?</legend><div class="console-energy-options">${energyLevels.map(([value, label, description]) => `<label class="console-energy-card"><input class="console-choice-input" type="radio" name="energy" value="${value}" ${value === "1" ? "checked" : ""}><span><b>${label}</b><small>${description}</small></span><i aria-hidden="true">✓</i></label>`).join("")}</div></fieldset><label class="interactive-opt-in"><input type="checkbox" name="includeInteractive" checked><span><b>Also show hands-on activities</b><small>Options you can tap, move or sort instead of writing.</small></span></label></section><section class="console-stage console-results-stage" data-console-stage="3" hidden><div id="recommendations" class="recommendations" aria-live="polite"></div><button type="button" class="button secondary" data-console-back-to-energy>← Change my answers</button></section><div class="console-step-actions"><button type="button" class="button secondary" data-console-back hidden>← Back</button><span class="fine" data-console-step-label>Step 1 of 3</span><button type="button" class="button" data-console-next>Continue →</button></div><p class="fine">Your selections are not saved. Finished maps and drafts follow your Account settings.</p></form></div></header><section class="not-sure-panel"><p class="eyebrow">Prefer to explore</p><h3>Need something quick?</h3><p>Open the Emotion Compass or browse all tools on your own.</p><a class="button bright" href="#compass">Open Emotion Compass →</a></section></div>`;

  const form = root.querySelector("#navigator-form");
  const stages = [...form.querySelectorAll("[data-console-stage]")];
  const questions = ["What’s happening?", "What would help?", "How much energy do you have?", "Choose a starting point"];
  const prompts = [
    "Choose anything that feels close. More than one is okay.",
    "Pick the kind of help you want. You can skip this.",
    "A rough guess is enough. We’ll keep the first step manageable.",
    "Start with one option. The alternatives are there if it does not fit.",
  ];
  const poses = ["guide", "thinking", "sitting", "compass"];
  let currentStage = 0;

  const showStage = (next, focus = true) => {
    currentStage = Math.max(0, Math.min(3, next));
    stages.forEach((stage, index) => { stage.hidden = index !== currentStage; });
    const character = root.querySelector("#console-character");
    character.classList.remove("pose-changed");
    character.src = `ns-character-${poses[currentStage]}.webp`;
    if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      void character.offsetWidth;
      character.classList.add("pose-changed");
    }
    root.querySelector("#console-question").textContent = questions[currentStage];
    root.querySelector("#console-prompt").textContent = prompts[currentStage];
    root.querySelectorAll(".console-progress li").forEach((item, index) => {
      item.toggleAttribute("data-complete", index < currentStage);
      if (currentStage < 3 && index === currentStage) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    });
    const back = form.querySelector("[data-console-back]");
    const nextButton = form.querySelector("[data-console-next]");
    back.hidden = currentStage === 0 || currentStage === 3;
    nextButton.hidden = currentStage === 3;
    form.querySelector("[data-console-step-label]").textContent = currentStage === 3 ? "Your starting point" : `Step ${currentStage + 1} of 3`;
    nextButton.textContent = currentStage === 2 ? "See my starting point →" : "Continue →";
    if (focus) root.querySelector("#console-question").focus();
  };
  const syncSubparts = (input) => {
    const panel = form.querySelector(`[data-subparts-for="${input.value}"]`);
    if (!panel) return;
    panel.hidden = !input.checked;
    if (!input.checked) panel.querySelectorAll("input").forEach((part) => { part.checked = false; });
  };
  form.querySelectorAll("[name=situation]").forEach((input) => {
    input.addEventListener("change", () => syncSubparts(input));
    syncSubparts(input);
  });
  form.querySelector("[data-console-back]").onclick = () => showStage(currentStage - 1);
  form.querySelector("[data-console-next]").onclick = () => { if (currentStage === 0 && form.querySelector('[name="situation"][value="learn"]')?.checked) { location.hash = "#investigate"; return; } currentStage < 2 ? showStage(currentStage + 1) : form.requestSubmit(); };
  form.querySelector("[data-console-back-to-energy]").onclick = () => showStage(2);
  showStage(0, false);

  form.onsubmit = (event) => {
    event.preventDefault();
    const selectedChoices = [...form.querySelectorAll("[name=situation]:checked")]
      .map((input) => choiceFor(input.value))
      .filter(Boolean);
    const chosen = [...new Map(selectedChoices.flatMap((choice) => choice.sourceIds)
      .map((id) => situations.find((situation) => situation.id === id))
      .filter(Boolean)
      .map((situation) => [situation.id, situation])).values()];
    const chosenSubparts = [...form.querySelectorAll("[name=subpart]:checked")]
      .map((input) => {
        const [parent, id] = input.value.split(":");
        const part = (situationSubparts[parent] || []).find((item) => item.id === id);
        return part ? { ...part, parent } : null;
      })
      .filter(Boolean);
    const goal = form.elements.goal?.value || "understand";
    const energy = Number(form.elements.energy.value);
    const gentle = energy === 0;
    const showInteractive = form.elements.includeInteractive.checked;
    const selectedTags = [...new Set([
      ...chosen.map((item) => item.id),
      ...chosenSubparts.flatMap((item) => item.tags || []),
    ])];
    const interactivePicks = recommendInteractiveTools(goal, selectedTags, gentle ? 0 : energy);
    const pool = [];
    const addTool = (id) => {
      const tool = tools.find((item) => item.id === id);
      if (tool && !pool.some((item) => item.id === tool.id)) pool.push(tool);
    };
    chosen.forEach((situation) => situation.tools.forEach(addTool));
    chosenSubparts.forEach((part) => (part.tools || []).forEach(addTool));
    if (!chosen.length) ["state-check", "brain-dump", "quick-reset"].forEach(addTool);
    const goalTools = {
      calmer: ["quick-reset", "grounding", "load-balancer"],
      organise: ["brain-dump", "thought-map", "reality-map"],
      decide: ["decision-map", "values-discovery", "uncertainty-calibration"],
      communicate: ["conversation-map", "needs-clarifier", "boundary-builder"],
      action: ["small-step", "friction", "if-then"],
      understand: ["state-check", "emotion-check-in", "pattern-map"],
    };
    const boost = goalTools[goal] || goalTools.understand;
    const light = new Set(["quick-reset", "grounding", "state-check", "small-step", "needs-clarifier", "emotion-check-in", "worry-sort"]);
    boost.forEach(addTool);
    if (gentle) ["quick-reset", "grounding", "small-step"].forEach(addTool);
    const rank = (tool) =>
      (chosenSubparts.some((part) => part.tools.includes(tool.id)) ? 10 : 0) +
      (boost.includes(tool.id) ? 7 : 0) +
      (chosen.some((situation) => situation.tools.includes(tool.id)) ? 4 : 0) +
      (gentle ? (light.has(tool.id) ? 13 : -6) : 0);
    const picks = pool.sort((a, b) => rank(b) - rank(a)).slice(0, 3);
    const primary = picks[0] || tools.find((tool) => tool.id === "state-check");
    const alternatives = picks.slice(1);
    const selectedText = selectedChoices.map((choice) => choice.label);
    const goalLabel = goals.find(([value]) => value === goal)?.[1] || "Understand it";
    const reasonParts = [];
    const matchedPart = chosenSubparts.find((part) => part.tools.includes(primary.id));
    if (matchedPart) reasonParts.push(`You narrowed this to “${matchedPart.label}”.`);
    else if (selectedText.length) reasonParts.push(`You selected ${selectedText.map((text) => `“${text}”`).join(" and ")}.`);
    if (boost.includes(primary.id)) reasonParts.push(`It is a good first move when you want to ${goalLabel.toLowerCase()}.`);
    if (gentle && light.has(primary.id)) reasonParts.push("It starts small because you chose very little energy.");
    const reason = reasonParts.join(" ") || "It is a short way to notice what is happening before deciding what comes next.";
    const recommendations = root.querySelector("#recommendations");
    recommendations.innerHTML = `<p class="eyebrow">Your suggested start</p><article class="console-recommended-start"><span class="console-recommendation-number" aria-hidden="true">01</span><div><h2>${esc(primary.title)}</h2><p>${esc(primary.short)}</p><small>Why this might fit: ${esc(reason)}</small><a class="button" href="#tool/${encodeURIComponent(primary.id)}">Start ${esc(primary.title)} →</a></div></article>${alternatives.length ? `<details class="console-alternatives"><summary>Also consider ${alternatives.length} alternative${alternatives.length === 1 ? "" : "s"}</summary><div>${alternatives.map((tool) => `<a class="console-alternative-card" href="#tool/${encodeURIComponent(tool.id)}"><span><b>${esc(tool.title)}</b><small>${esc(tool.short)}</small></span><i aria-hidden="true">→</i></a>`).join("")}</div></details>` : ""}${showInteractive && interactivePicks.length ? `<details class="console-interactive-alternatives"><summary>Try a hands-on activity instead</summary><div class="interactive-recommendation-grid">${interactivePicks.slice(0, 2).map((tool, index) => interactiveCardMarkup(tool, index)).join("")}</div></details>` : ""}<p class="fine">You can also <a href="#tools">browse the full toolbox</a>.</p>`;
    showStage(3, false);
    recommendations.setAttribute("tabindex", "-1");
    recommendations.focus({ preventScroll: true });
    recommendations.scrollIntoView({
      behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  };
}


function renderToolboxLegacy(root, filter = "") {
  root.innerHTML = `<div class="wrap">${area("A toolbox, not a test", "Find a tool by the kind of help you want.", "Nothing here knows you better than you know yourself. Try one prompt, skip anything that does not fit, and save only what you choose.")}<div class="toolbox-controls"><label class="field">Search tools<input id="tool-search" type="search" placeholder="e.g. tired, decision, relationship…"></label><div class="tabs" id="tool-tabs">${[["all", "Everything"], ...toolGroups.filter((g) => g[0] !== "maps").map((g) => [g[0], g[1]])].map(([id, label]) => `<button type="button" class="chip ${id === "all" ? "active" : ""}" data-group="${id}">${esc(label)}</button>`).join("")}</div></div><div id="tool-groups">${toolGroups
    .filter((g) => g[0] !== "maps")
    .map((g) => {
      const list = tools.filter((t) => t.group === g[0] && t.id !== "maps");
      return `<section class="tool-group" data-category="${g[0]}"><div class="section-head"><div><p class="eyebrow">${esc(g[1])}</p><h2>${esc(g[1])}</h2></div><span class="fine">${list.length} tools</span></div><div class="grid">${list.map(card).join("")}</div></section>`;
    })
    .join(
      "",
    )}</div><div id="interactive-tools-slot"></div><section class="section"><div class="card tone-slate"><p class="eyebrow">Saved only on this device</p><h2>My Maps</h2><p>Revisit observations and patterns you chose to keep. Your notes are not uploaded or synced.</p><a class="button" href="#account/maps">Open My Maps →</a></div></section></div>`;
  let active = "all";
  const update = () => {
    const q = root.querySelector("#tool-search").value.toLowerCase();
    root.querySelectorAll(".tool-group").forEach((section) => {
      const showGroup = active === "all" || active === section.dataset.category;
      let any = false;
      section.querySelectorAll(".feature-card").forEach((a) => {
        const show = showGroup && a.textContent.toLowerCase().includes(q);
        a.hidden = !show;
        if (show) any = true;
      });
      section.hidden = !any;
    });
  };
  root.querySelector("#tool-search").oninput = update;
  root.querySelectorAll("[data-group]").forEach(
    (b) =>
      (b.onclick = () => {
        active = b.dataset.group;
        root
          .querySelectorAll("[data-group]")
          .forEach((x) => x.classList.toggle("active", x === b));
        update();
      }),
  );
}

export const libraryCollections = [
  { id: "feel", label: "Feel & notice", description: "Understand emotions, body signals and inner experience.", prompt: "Notice what is happening inside.", keys: ["feel"] },
  { id: "calm", label: "Calm & sensory", description: "Work with sensory load, grounding, energy and regulation.", prompt: "Find a steadier sensory footing.", keys: ["calm", "sensory", "energy"] },
  { id: "think", label: "Think & organise", description: "Untangle thoughts, uncertainty, mental clutter and interpretations.", prompt: "Make the tangled parts easier to see.", keys: ["think", "journal", "patterns"] },
  { id: "choose", label: "Choose & act", description: "Compare options, reduce friction and move towards a next step.", prompt: "Move from stuck to one workable step.", keys: ["decide", "choose", "action"] },
  { id: "relate", label: "Relate & repair", description: "Prepare conversations, understand interactions and protect boundaries.", prompt: "Work with connection, boundaries and repair.", keys: ["relate"] },
  { id: "identity", label: "Self-understanding", description: "Explore values, identity, motives and changing needs.", prompt: "Explore the patterns that make you you.", keys: ["identity"] },
  { id: "learn", label: "Learn & reflect", description: "Practise noticing patterns, perspective and useful psychological ideas.", prompt: "Turn experience into useful learning.", keys: ["learn", "reflect"] },
];

const libraryTime = (item) => {
  if (item.source === "interactive") {
    if (["range", "wave", "scene", "savour", "memory", "match", "probability", "bias", "intensity", "meter"].includes(item.mode)) return "Quick";
    if (["alternatives", "scripts", "quadrant", "radar", "masking", "balance"].includes(item.mode)) return "Deep dive";
    return "2–5 min";
  }
  return (item.fields || []).length > 4 ? "Deep dive" : (item.fields || []).length <= 2 ? "Quick" : "2–5 min";
};

const libraryCollectionFor = (item) => {
  const group = item.group === "journal" ? "think" : item.group === "patterns" ? "think" : item.group === "reflect" ? "learn" : item.group === "sensory" || item.group === "energy" ? "calm" : item.group === "choose" || item.group === "action" ? "choose" : item.group;
  return libraryCollections.find((collection) => collection.keys.includes(group))?.id || "think";
};

export const libraryItems = () => [
  ...tools.filter((item) => item.id !== "maps").map((item) => ({
    ...item,
    source: "writing",
    format: "Reflection",
    href: item.href || `#tool/${encodeURIComponent(item.id)}`,
    collection: libraryCollectionFor(item),
    time: libraryTime(item),
    searchText: `${item.title} ${item.short} ${(item.tags || []).join(" ")}`.toLowerCase(),
  })),
  ...interactiveTools.map((item) => ({
    ...item,
    source: "interactive",
    format: "Interactive",
    href: interactiveHrefFor(item),
    collection: libraryCollectionFor(item),
    time: libraryTime(item),
    searchText: `${item.title} ${item.short} ${(item.situations || []).join(" ")} ${(item.goals || []).join(" ")}`.toLowerCase(),
  })),
];

const librarySubcollectionRules = {
  feel: [
    ["feel-name", "Name the feeling", "Choose words for the emotional experience and how it changes.", /emotion compass|mixed feelings|closer feelings|emotion matching|personal weather/],
    ["feel-timeline", "Track how it changes", "Look at when a feeling appears, shifts or settles across an experience.", /emotion timeline/],
    ["feel-body", "Notice body signals", "Use sensations and state changes as information without forcing an explanation.", /body|state check/],
    ["feel-needs", "Find what may matter", "Explore needs, appreciation and the parts of experience that deserve attention.", /needs compass|gratitude|savour|memory/],
  ],
  calm: [
    ["calm-ground", "Ground the present", "Reconnect with the room, the senses and what is happening now.", /quick sensory reset|orient to the present|5-senses|safe-enough/],
    ["calm-regulate", "Release and regulate", "Try a small, deliberate way to shift activation or make it more workable.", /regulation picker|breathing|muscle|urge surfing/],
    ["calm-load", "Read overload and energy", "Notice capacity, social demand and the point where input becomes too much.", /overload|load-balancer|intensity thermometer|energy budget|social battery/],
    ["calm-profile", "Build your sensory setup", "Understand the conditions, textures and supports that fit your nervous system.", /sensory profile|sensory recipe|masking & adaptation/],
    ["calm-stim", "Sensory play and stimulation", "Choose or shape input when your system needs movement, texture, sound or visual pattern.", /stim space|sensory stimulation|sensory mixer|infinite pattern|nobody radio/],
    ["calm-recover", "Recover after demand", "Make a gentler landing after effort, change or overload.", /recovery menu/],
  ],
  think: [
    ["think-certainty", "Gauge certainty", "Mark what you know, what you suspect and where the picture is still open.", /certainty|uncertainty game/],
    ["think-clarify", "Clarify what happened", "Separate events and interpretations so the situation is easier to see.", /brain dump|what happened|facts \/ interpretation|control \/ influence/],
    ["think-story", "Make sense of the story", "Look at the thoughts, assumptions and rules shaping the first explanation.", /thought map|cbt journal|assumption|internal rules/],
    ["think-worry", "Work with worry", "Unhook from repetitive thinking and decide whether something needs action or space.", /thinking-loop|worry|defusion/],
    ["think-patterns", "See patterns in action", "Trace triggers, loops and contexts that keep a response going.", /pattern mapper|pattern experiment|context map|maintenance loop|what keeps the loop going|trigger chain|pattern loop/],
    ["think-function", "Understand what a response does", "Explore the function, cost and bias of a thought or behaviour.", /function finder|cost & benefit map|cognitive bias|uncertainty game/],
    ["think-perspective", "Shift attention and perspective", "Try another angle without pretending the first view was meaningless.", /perspective wheel|attention spotlight/],
    ["think-review", "Review and write", "Use a short record to make experience more usable over time.", /difficult day|weekly review|free journal|thought & feeling journal/],
    ["think-appreciate", "Notice what is worth keeping", "Give attention to specific moments, memories and sources of appreciation.", /gratitude|specific appreciation|positive memory|attention mission/],
  ],
  choose: [
    ["choose-start", "Start and shrink the task", "Reduce friction until the next action is small enough to begin.", /why can.?t i start|smallest useful step|task shrinker|friction finder|choice pause/],
    ["choose-plan", "Plan the conditions", "Turn an intention into a sequence, environment or if–then plan.", /goal builder|if.?then|priority sorter|urgent \/ important|transition planner|transition bridge/],
    ["choose-motivation", "Find workable motivation", "Notice what might make effort more meaningful, rewarding or possible.", /motivation mixer|make effort rewarding|energy budget|collect evidence of progress/],
    ["choose-values", "Values and direction", "Use what matters to you as one source of guidance when the options pull different ways.", /values compass/],
    ["choose-compare", "Compare the options", "Lay out trade-offs, consequences and reversibility before choosing.", /decision map|future perspectives|decision balance|cost \/ benefit|reversibility|value conflict/],
    ["choose-commit", "Commit with room to learn", "Make a decision without pretending you can predict everything in advance.", /pre-mortem|reopening a decision|control \/ influence|worry parking/],
    ["choose-environment", "Shape the environment", "Change the surrounding conditions so the useful action has less resistance.", /design the environment/],
  ],
  relate: [
    ["relate-talk", "Have the conversation", "Prepare words, perspective and distance for a real interaction.", /conversation mapper|social script|perspective switch|relationship distance/],
    ["relate-boundaries", "Boundaries and needs", "Work out what matters, what is available and what you want to communicate.", /boundary|needs clarifier/],
    ["relate-repair", "Repair and conflict", "Understand a rupture and choose a proportionate next move.", /conflict|repair|apology|repeated conflict/],
  ],
  identity: [
    ["identity-values", "Values and identity", "Explore what feels important, coherent and genuinely yours.", /values discovery|values compass|identity map|possible selves|life areas/],
    ["identity-rules", "Rules and origins", "Notice inherited rules and the experiences that gave them their force.", /personal rules|origin map|why ladder|both can be true|where did this rule come from/],
    ["identity-adapt", "Adaptation and self-compassion", "Understand protection, masking, contradiction and kinder ways of relating to yourself.", /masking|self-compassion|contradictions|motivation map/],
  ],
  learn: [
    ["learn-evidence", "Check evidence and claims", "Practise looking at support, alternatives and the strength of a conclusion.", /claim checker|evidence guide|correlation|base-rate|counterexample/],
    ["learn-models", "Build and compare explanations", "Make the moving parts of an explanation visible and compare what each predicts.", /argument map|compare explanations|mechanism builder|build a mechanism|life balance radar/],
    ["learn-experiment", "Test and learn", "Use a small experiment or calibration step to learn from what actually happens.", /behavioural experiment|calibrate uncertainty/],
  ],
};

const librarySubcollectionsFor = (groupId, items) => {
  const rules = librarySubcollectionRules[groupId] || [[`${groupId}-tools`, "Explore these tools", "A focused set of tools to browse.", /.*/]];
  const buckets = rules.map(([id, label, description]) => ({ id, label, description, items: [] }));
  items.forEach((item) => {
    const text = item.title.toLowerCase();
    const ruleIndex = rules.findIndex(([, , , pattern]) => pattern.test(text));
    buckets[ruleIndex < 0 ? buckets.length - 1 : ruleIndex].items.push(item);
  });
  return buckets.filter((bucket) => bucket.items.length).map((bucket) => ({
    ...bucket,
    items: bucket.items.sort((a, b) => a.title.localeCompare(b.title)),
  }));
};

const readLibraryList = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
};

const writeLibraryList = (key, values) => {
  try { localStorage.setItem(key, JSON.stringify(values.slice(0, 24))); } catch { /* local-only preference */ }
};

/* One theme-card level, followed directly by the tools in that theme. */
function renderFlatToolLibrary(root) {
  const allItems = libraryItems();
  const favouriteKey = "ns-tool-favourites-v1";
  const recentKey = "ns-tool-recent-v1";
  const historyKey = () => `ns-tool-history-enabled-v1:${window.nsAccountHistoryScope||'guest'}`;
  const historyEnabled = () => localStorage.getItem(historyKey()) === 'true';
  const state = { query: "", time: "all", format: "all", view: "groups", selectedGroup: null };
  let favourites = readLibraryList(favouriteKey);
  let recent = historyEnabled() ? readLibraryList(recentKey) : [];
  const find = (id) => allItems.find((item) => item.id === id);
  const titleFor = (item) => item.title;
  const libraryIcon = (item) => {
    if (item.format === "Interactive") return "✦";
    return ({ feel: "◌", calm: "≈", think: "⌁", choose: "→", relate: "∞", identity: "✳", learn: "◇" })[item.collection] || "•";
  };
  const matches = (item) =>
    (!state.query || item.searchText.includes(state.query.toLowerCase())) &&
    (state.time === "all" || item.time === state.time) &&
    (state.format === "all" || item.format === state.format);
  const visibleItems = () => allItems.filter(matches);
  const favouriteButton = (item) => `<button type="button" class="library-favourite ${favourites.includes(item.id) ? "active" : ""}" data-library-favourite="${esc(item.id)}" aria-label="${favourites.includes(item.id) ? "Unpin" : "Pin"} ${esc(titleFor(item))}" title="${favourites.includes(item.id) ? "Unpin" : "Pin"} this tool">${favourites.includes(item.id) ? "⌖" : "◇"}</button>`;
  const itemMarkup = (item, compact = false) => `<article class="library-tool-item ${compact ? "compact" : ""}"><a class="library-tool-link" href="${esc(item.href)}" data-library-open="${esc(item.id)}"><span class="library-tool-icon" aria-hidden="true">${libraryIcon(item)}</span><span class="library-tool-copy"><span class="library-tool-title">${esc(titleFor(item))}</span><span class="library-tool-description">${esc(item.short)}</span><span class="library-tool-meta">${esc(item.time)} · ${esc(item.format)}</span></span><span class="library-tool-arrow" aria-hidden="true">↗</span></a>${favouriteButton(item)}</article>`;
  const directoryMarkup = (items) => {
    const sorted = [...items].sort((a, b) => titleFor(a).localeCompare(titleFor(b)));
    let previous = "";
    return sorted.map((item) => {
      const letter = titleFor(item).trim().charAt(0).toUpperCase();
      const heading = letter !== previous ? `<div class="library-directory-letter">${esc(letter)}</div>` : "";
      previous = letter;
      return heading + itemMarkup(item, true);
    }).join("");
  };
  const groupedMarkup = (items) => libraryCollections.map((group, index) => {
    const groupItems = items.filter((item) => item.collection === group.id).sort((a, b) => titleFor(a).localeCompare(titleFor(b)));
    if (!groupItems.length) return "";
    return `<section class="library-tool-group" id="tool-group-${esc(group.id)}" aria-labelledby="tool-group-title-${esc(group.id)}"><div class="library-tool-group-head"><span class="library-tool-group-number">${String(index + 1).padStart(2, "0")}</span><div><p class="eyebrow">Tool shelf ${String(index + 1).padStart(2, "0")}</p><h2 id="tool-group-title-${esc(group.id)}">${esc(group.label)}</h2><p>${esc(group.description)}</p></div><strong>${groupItems.length}</strong></div><div class="library-tool-list">${groupItems.map((item) => itemMarkup(item)).join("")}</div></section>`;
  }).join("");
  const themeMarkup = (items) => `<section class="library-theme-picker"><div class="library-theme-picker-head"><p class="eyebrow">Choose a theme</p><h2>What would you like to work with?</h2><p>Open a theme to see its tools directly.</p></div><div class="library-theme-grid">${libraryCollections.map((group) => {
    const count = items.filter((item) => item.collection === group.id).length;
    return `<button type="button" class="library-theme-card theme-${esc(group.id)}" data-library-theme-card="${esc(group.id)}"><span class="library-theme-card-copy"><strong>${esc(group.label)}</strong><small>${esc(group.description)}</small></span><span class="library-theme-card-count">${count} tool${count === 1 ? "" : "s"}</span><span class="library-theme-card-arrow" aria-hidden="true">→</span></button>`;
  }).join("")}</div></section>`;
  const utilityMarkup = () => {
    const saved = favourites.map(find).filter(Boolean);
    const used = recent.map(find).filter(Boolean);
    return `${saved.length ? `<section class="library-shelf"><div class="library-shelf-head"><div><p class="eyebrow">Your pinned shelf</p><h2>Pinned tools</h2></div><span>${saved.length}</span></div><div class="library-shelf-list">${saved.slice(0, 5).map((item) => itemMarkup(item, true)).join("")}</div></section>` : ""}${used.length ? `<section class="library-recent"><span class="eyebrow">Recently used</span><div>${used.slice(0, 6).map((item) => `<a href="${esc(item.href)}" data-library-open="${esc(item.id)}">${esc(titleFor(item))}</a>`).join("")}</div></section>` : ""}`;
  };
  const render = () => {
    const items = visibleItems();
    const searching = Boolean(state.query.trim());
    const body = searching
      ? `<section class="library-results"><div class="library-results-head"><div><p class="eyebrow">Search results</p><h2>${items.length} tool${items.length === 1 ? "" : "s"} matching “${esc(state.query)}”</h2></div><button type="button" class="chip" data-library-clear>Clear search</button></div><div class="library-directory">${directoryMarkup(items) || `<p class="library-empty">No tools matched. Try a broader word such as “feel”, “focus” or “decision”.</p>`}</div></section>`
      : state.view === "directory"
        ? `<section class="library-results"><div class="library-results-head"><div><p class="eyebrow">Compact directory</p><h2>${items.length} tools, A–Z</h2></div></div><div class="library-directory">${directoryMarkup(items)}</div></section>`
        : state.selectedGroup
          ? `<section class="library-grouped-results"><button type="button" class="library-theme-back" data-library-back>← All themes</button>${groupedMarkup(items.filter((item) => item.collection === state.selectedGroup)) || `<p class="library-empty">No tools match these filters in this theme.</p>`}</section>`
          : themeMarkup(items);
    root.innerHTML = `<div class="wrap tools-library-page"><section class="tools-library-hero"><div><p class="eyebrow">Browse at your own pace</p><h1>Tools Library</h1><p class="lead">${allItems.length} practical tools. Choose a theme, then open a tool directly from its illustrated list.</p><a class="tools-library-choose" href="#home">Not sure what you need? Use Help Me Choose →</a></div><div class="tools-library-mark" aria-hidden="true"><span>✳</span><i>+</i><span>◌</span></div></section><section class="library-controls"><label class="library-search"><span class="sr-only">Search tools</span><span aria-hidden="true">⌕</span><input id="library-search-input" type="search" value="${esc(state.query)}" placeholder="Search by problem or purpose… e.g. overthinking, sensory, decision"></label><div class="library-filter-row"><div class="library-filter-group"><span>Time</span><div>${[["all", "Any"], ["Quick", "Under 2 min"], ["2–5 min", "2–5 min"], ["Deep dive", "Deep dive"]].map(([value, label]) => `<button type="button" class="chip ${state.time === value ? "active" : ""}" data-library-time="${esc(value)}">${esc(label)}</button>`).join("")}</div></div><div class="library-filter-group"><span>Format</span><div>${[["all", "All"], ["Reflection", "Reflection"], ["Interactive", "Interactive"]].map(([value, label]) => `<button type="button" class="chip ${state.format === value ? "active" : ""}" data-library-format="${esc(value)}">${esc(label)}</button>`).join("")}</div></div></div><div class="library-view-row"><span>View</span><button type="button" class="chip ${state.view === "groups" ? "active" : ""}" data-library-view="groups">Themes</button><button type="button" class="chip ${state.view === "directory" ? "active" : ""}" data-library-view="directory">Compact A–Z</button><span class="library-view-note">Pin a tool with ◇</span></div><label class="library-history-optin"><input type="checkbox" data-library-history ${historyEnabled()?'checked':''}> Keep recent tools on this device</label></section>${utilityMarkup()}<div id="library-content">${body}</div><section class="library-footer-card"><div><p class="eyebrow">Keep what helps</p><h2>My Maps</h2><p>Revisit observations and patterns you chose to keep. Saving and optional syncing follow your Account settings.</p></div><a class="button" href="#account/maps">Open My Maps →</a></section></div>`;
    root.querySelector("#library-search-input")?.addEventListener("input", (event) => {
      state.query = event.target.value;
      render();
      requestAnimationFrame(() => {
        const input = root.querySelector("#library-search-input");
        if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
      });
    });
  };
  root.onchange = (event) => {
    if (event.target.matches('[data-library-history]')) {
      localStorage.setItem(historyKey(), event.target.checked ? 'true' : 'false');
      recent = event.target.checked ? readLibraryList(recentKey) : [];
      render();
      root.querySelector('[data-library-history]')?.focus();
    }
  };
  root.onclick = (event) => {
    const theme = event.target.closest("[data-library-theme-card]");
    if (theme) { state.selectedGroup = theme.dataset.libraryThemeCard; render(); root.querySelector(".library-theme-back")?.focus(); return; }
    if (event.target.closest("[data-library-back]")) { const previous = state.selectedGroup; state.selectedGroup = null; render(); root.querySelector(`[data-library-theme-card="${previous}"]`)?.focus(); return; }
    const favourite = event.target.closest("[data-library-favourite]");
    if (favourite) {
      event.preventDefault();
      const id = favourite.dataset.libraryFavourite;
      favourites = favourites.includes(id) ? favourites.filter((item) => item !== id) : [id, ...favourites];
      writeLibraryList(favouriteKey, favourites);
      render();
      return;
    }
    const open = event.target.closest("[data-library-open]");
    if (open) {
      if (historyEnabled()) {
        const id = open.dataset.libraryOpen;
        recent = [id, ...recent.filter((item) => item !== id)].slice(0, 8);
        writeLibraryList(recentKey, recent);
      }
      return;
    }
    const clear = event.target.closest("[data-library-clear]");
    if (clear) { state.query = ""; render(); return; }
    const timeButton = event.target.closest("[data-library-time]");
    if (timeButton) { state.time = timeButton.dataset.libraryTime; render(); return; }
    const formatButton = event.target.closest("[data-library-format]");
    if (formatButton) { state.format = formatButton.dataset.libraryFormat; render(); return; }
    const viewButton = event.target.closest("[data-library-view]");
    if (viewButton) { state.view = viewButton.dataset.libraryView; render(); }
  };
  render();
}

export function renderToolbox(root, filter = "") {
  renderFlatToolLibrary(root);
}

const readField = (field, form) => {
  if (field.type === "checks")
    return [...form.querySelectorAll('input[type="checkbox"]:checked')]
      .filter((input) => input.name === field.id)
      .map((input) => input.value);
  return form.elements.namedItem(field.id)?.value ?? "";
};
function fieldHtml(f) {
  if (f.type === "checks")
    return `<fieldset class="tool-field"><legend>${esc(f.label)}</legend><div class="choice-grid">${f.options.map((o) => `<label class="choice-pill"><input type="checkbox" name="${esc(f.id)}" value="${esc(o)}"><span>${esc(o)}</span></label>`).join("")}</div></fieldset>`;
  if (f.type === "select")
    return `<label class="field">${esc(f.label)}<select name="${esc(f.id)}">${f.options.map((o) => `<option>${esc(o)}</option>`).join("")}</select></label>`;
  if (f.type === "range")
    return `<label class="field">${esc(f.label)}<input type="range" name="${esc(f.id)}" min="${f.min}" max="${f.max}" value="${Math.round((f.min + f.max) / 2)}"><output class="range-value">${Math.round((f.min + f.max) / 2)} / ${f.max}</output></label>`;
  if (f.type === "datetime-local")
    return `<label class="field">${esc(f.label)}<input type="datetime-local" name="${esc(f.id)}"></label>`;
  return `<label class="field">${esc(f.label)}<textarea name="${esc(f.id)}" placeholder="${esc(f.placeholder || "Write a few words if helpful…")}"></textarea></label>`;
}
const brainBuckets = [
  "Questions",
  "Possible actions",
  "People & conversations",
  "Worries",
  "Decisions",
  "Things to understand",
  "Other thoughts",
];
function renderBrainMap(results) {
  const text = String(results.dump || "");
  const buckets = Object.fromEntries(brainBuckets.map((k) => [k, []]));
  for (const line of text
    .split(/[\n.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean)) {
    const l = line.toLowerCase(),
      key = /\?|how do|why do|wonder|what if/.test(l)
        ? "Questions"
        : /need to|have to|could|should|todo|do next|email|call|write|finish/.test(
              l,
            )
          ? "Possible actions"
          : /\b(he|she|they|my friend|partner|mum|dad|boss|colleague|teacher)\b/.test(
                l,
              )
            ? "People & conversations"
            : /afraid|worry|scared|risk|might|what if/.test(l)
              ? "Worries"
              : /choose|decision|decide|option/.test(l)
                ? "Decisions"
                : /understand|learn|find out|research/.test(l)
                  ? "Things to understand"
                  : "Other thoughts";
    buckets[key].push(line);
  }
  return `<div class="brain-map"><p class="notice">A rough first sort based on the words in your notes. It can be wrong; every card below is editable and movable.</p>${brainBuckets.map((k) => `<label class="field"><b>${k}</b><textarea data-bucket="${esc(k)}">${esc(buckets[k].join("\n"))}</textarea></label>`).join("")}</div>`;
}

function renderBrainDump(root, tool) {
  root.innerHTML = `<div class="wrap tool-page brain-dump-page"><a class="back-link" href="#tools">← All tools</a><section class="tool-heading"><p class="eyebrow">Think & organise / Clear the desk</p><h1>${esc(tool.title)}</h1><p class="lead">Get it out first. Then decide what, if anything, needs attention.</p><p class="privacy-note">Your writing stays on this device. You can stop after the first step. Nothing is sent to Nobody’s Simple.</p></section><div id="brain-dump-content"></div><div class="tool-next row"><a class="chip" href="#tool/load-balancer">Overloaded?</a><a class="chip" href="#tool/cbt-journal">Work with a worry</a><a class="chip" href="#account/maps">My Maps</a></div></div>`;
  const content = root.querySelector("#brain-dump-content");
  const buckets = [
    ["DO", "Something needs doing."],
    ["DECIDE", "Something needs choosing."],
    ["FIND OUT", "Something needs answering."],
    ["FEEL / PROCESS", "It needs noticing, not fixing."],
    ["WAIT", "It is not actionable yet."],
    ["DROP", "Nothing needs doing with it."],
    ["PARK", "Important, but later."],
  ];
  const state = { stage: "capture", text: "", cards: [], clearer: "" };
  const progress = (stage) => `<div class="brain-progress" aria-label="Brain dump progress"><span class="${stage === "capture" ? "active" : ""}">01 <b>Empty the desk</b></span><i aria-hidden="true">→</i><span class="${stage === "sort" ? "active" : ""}">02 <b>Sort lightly</b></span><i aria-hidden="true">→</i><span class="${stage === "result" ? "active" : ""}">03 <b>Choose what matters</b></span></div>`;
  const bucketOptions = (selected = "") => `<option value="">Choose a place…</option>${buckets.map(([name, description]) => `<option value="${esc(name)}" ${selected === name ? "selected" : ""}>${esc(name)} — ${esc(description)}</option>`).join("")}`;
  const splitThoughts = (text) => String(text || "").split(/\n+/).map((item) => item.trim()).filter(Boolean);
  const countPlaced = () => state.cards.filter((card) => card.bucket).length;
  const setStatus = (message) => { const status = content.querySelector("#brain-status"); if (status) status.textContent = message; };

  function renderCapture() {
    state.stage = "capture";
    content.innerHTML = `${progress("capture")}<section class="brain-stage brain-capture"><p class="eyebrow">Phase 1 / Empty the desk</p><h2>Put everything here. No order needed.</h2><p class="brain-stage-lead">Do not organise it yet. Write in fragments, repeat yourself, or change subject. One thought per line works best.</p><label class="brain-dump-label" for="brain-dump-text"><span class="sr-only">Brain dump</span><textarea id="brain-dump-text" rows="13" placeholder="Everything taking up space…">${esc(state.text)}</textarea></label><p class="brain-capture-hint">This is not a test and it does not need to sound sensible.</p><div class="brain-capture-actions"><button type="button" class="button" data-brain-action="make-cards">Sort these thoughts →</button><button type="button" class="button secondary" data-brain-action="finish-capture">I’m done for now</button></div><p class="fine" id="brain-status" role="status"></p></section>`;
    content.querySelector("#brain-dump-text").focus();
  }

  function renderSort() {
    state.stage = "sort";
    const cards = state.cards.map((card, index) => `<article class="brain-card-editor"><div class="brain-card-topline"><span>Thought ${index + 1}</span><button type="button" class="chip" data-brain-action="delete-card" data-index="${index}">Remove</button></div><label for="brain-card-${index}">Your words</label><textarea id="brain-card-${index}" rows="3" data-card-text="${index}">${esc(card.text)}</textarea><label class="brain-card-category" for="brain-bucket-${index}">What does this need?</label><select id="brain-bucket-${index}" class="brain-bucket-select" data-card-bucket="${index}">${bucketOptions(card.bucket)}</select></article>`).join("");
    content.innerHTML = `${progress("sort")}<section class="brain-stage brain-sort"><p class="eyebrow">Phase 2 / Sort lightly</p><h2>Put each thought in one place.</h2><p class="brain-stage-lead">There is no correct answer. “This is just a thought” belongs in <b>DROP</b>. You can change anything before finishing.</p><div class="brain-count-strip"><span>${state.cards.length} thought${state.cards.length === 1 ? "" : "s"}</span><span>${countPlaced()} placed</span></div><div class="brain-card-list">${cards || `<div class="notice">No thoughts yet.</div>`}</div><div class="brain-sort-actions"><button type="button" class="button secondary" data-brain-action="back-capture">← Back</button><button type="button" class="button secondary" data-brain-action="add-card">+ Add a thought</button><button type="button" class="button" data-brain-action="finish-sort">Finish sorting →</button></div><p class="fine" id="brain-status" role="status">${countPlaced()} of ${state.cards.length} placed. Unplaced thoughts will be put in PARK.</p></section>`;
  }

  function renderResult() {
    state.stage = "result";
    const grouped = Object.fromEntries(buckets.map(([name]) => [name, state.cards.filter((card) => card.bucket === name)]));
    const groups = buckets.map(([name, description]) => `<article class="brain-summary-bucket"><span class="brain-bucket-label">${esc(name)}</span><h3>${esc(description)}</h3>${grouped[name].length ? `<ul class="brain-summary-list">${grouped[name].map((card) => `<li>${esc(card.text)}</li>`).join("")}</ul>` : `<p class="fine">Nothing here.</p>`}</article>`).join("");
    content.innerHTML = `${progress("result")}<section class="brain-stage brain-summary-stage"><p class="eyebrow">Phase 3 / Choose what matters</p><h2>The desk is clearer.</h2><p class="brain-stage-lead">You put ${state.cards.length} thought${state.cards.length === 1 ? "" : "s"} somewhere. A thought taking up space does not automatically deserve immediate action.</p><div class="brain-summary-grid">${groups}</div><div class="brain-after-check brain-head-check"><h3>Does your head feel any clearer?</h3><div class="brain-clearer-row"><button type="button" class="chip ${state.clearer === "more space" ? "active" : ""}" data-brain-clearer="more space">More space</button><button type="button" class="chip ${state.clearer === "same" ? "active" : ""}" data-brain-clearer="same">About the same</button><button type="button" class="chip ${state.clearer === "not sure" ? "active" : ""}" data-brain-clearer="not sure">Not sure</button></div></div><div class="row"><button type="button" class="button" data-brain-action="save">Save to My Maps</button><button type="button" class="button secondary" data-brain-action="download">Download</button><button type="button" class="button secondary" data-brain-action="copy">Copy</button><button type="button" class="button secondary" data-brain-action="new">Start again</button></div><p class="fine" id="brain-status" role="status"></p></section>`;
  }

  const mapText = () => `Brain dump — clear desk\n\n${buckets.map(([name]) => `${name}\n${state.cards.filter((card) => card.bucket === name).map((card) => `- ${card.text}`).join("\n") || "- None"}`).join("\n\n")}\n\nClearer: ${state.clearer || "Not marked"}`;
  const download = () => downloadText("brain-dump-clear-desk.txt", mapText());
  const copy = async () => { try { await navigator.clipboard.writeText(mapText()); setStatus("Copied."); } catch { setStatus("Copy was blocked by this browser. Use Download instead."); } };

  content.addEventListener("input", (event) => {
    if (event.target.id === "brain-dump-text") state.text = event.target.value;
    if (event.target.dataset.cardText !== undefined) state.cards[Number(event.target.dataset.cardText)].text = event.target.value;
  });
  content.addEventListener("change", (event) => {
    if (event.target.dataset.cardBucket !== undefined) { state.cards[Number(event.target.dataset.cardBucket)].bucket = event.target.value; setStatus(`${countPlaced()} of ${state.cards.length} placed.`); }
  });
  content.addEventListener("click", (event) => {
    const clearButton = event.target.closest("[data-brain-clearer]");
    if (clearButton) { state.clearer = clearButton.dataset.brainClearer; renderResult(); return; }
    const button = event.target.closest("[data-brain-action]");
    if (!button) return;
    const action = button.dataset.brainAction;
    if (action === "make-cards") {
      state.text = content.querySelector("#brain-dump-text")?.value || state.text;
      const thoughts = splitThoughts(state.text);
      if (!thoughts.length) { setStatus("Write at least one thought first."); return; }
      state.cards = thoughts.map((text) => ({ text, bucket: "" }));
      renderSort();
    } else if (action === "finish-capture") {
      state.text = content.querySelector("#brain-dump-text")?.value || state.text;
      const thoughts = splitThoughts(state.text);
      if (!thoughts.length) { setStatus("Write at least one thought first."); return; }
      state.cards = thoughts.map((text) => ({ text, bucket: "PARK" }));
      renderResult();
    } else if (action === "back-capture") {
      state.text = state.cards.map((card) => card.text).filter(Boolean).join("\n");
      renderCapture();
    } else if (action === "add-card") {
      state.cards.push({ text: "", bucket: "" });
      renderSort();
      content.querySelector(`[data-card-text="${state.cards.length - 1}"]`)?.focus();
    } else if (action === "delete-card") {
      state.cards.splice(Number(button.dataset.index), 1);
      if (!state.cards.length) renderCapture(); else renderSort();
    } else if (action === "finish-sort") {
      state.cards.forEach((card) => { if (!card.bucket) card.bucket = "PARK"; });
      renderResult();
    } else if (action === "save") {
      try { saveMap({ title: "Brain dump · clear desk", tool: "brain-dump", answers: JSON.parse(JSON.stringify(state)) }); setStatus("Saved on this device."); } catch { setStatus("This browser could not save it. Use Download instead."); }
    } else if (action === "download") {
      download();
      setStatus("Downloaded.");
    } else if (action === "copy") {
      copy();
    } else if (action === "new") {
      state.stage = "capture";
      state.text = "";
      state.cards = [];
      state.clearer = "";
      renderCapture();
    }
  });

  renderCapture();
}

function renderThoughtMap(root, tool) {
  root.innerHTML = `<div class="wrap tool-page thought-map-page"><a class="back-link" href="#tools">← All tools</a><section class="tool-heading"><p class="eyebrow">Think & organise / Turn a tangle into a next move</p><h1>${esc(tool.title)}</h1><p class="lead">Put the situation outside your head, separate what is known from what is inferred, then use the right workbench to do something with it.</p><p class="privacy-note">This is a working aid, not a diagnosis or a verdict. Your map stays on this device unless you choose to save it.</p></section><div id="thought-map-content"></div><div class="tool-next row"><a class="chip" href="#tool/brain-dump">Brain dump</a><a class="chip" href="#tool/reality-map">Facts and interpretations</a><a class="chip" href="#account/maps">My Maps</a></div></div>`;
  const content = root.querySelector("#thought-map-content");
  const routes = {
    free: { title: "Make the whole picture visible", text: "Build a short storyline, then choose one thread worth moving.", types: ["Fact", "Event", "Thought", "Feeling", "Question", "Unknown", "Need", "Action"], prompts: [["Fact", "What definitely happened?"], ["Thought", "What are you telling yourself?"], ["Feeling", "What feeling is present?"], ["Question", "What would you like to understand?"]], workTitle: "Turn the map into a clear thread" },
    worry: { title: "Reality-check the worry", text: "Separate evidence, prediction and missing information. Then choose one way to test or contain the worry.", types: ["Fact", "Event", "Thought", "Assumption", "Unknown", "Question", "Feeling", "Action"], prompts: [["Fact", "What evidence do I have?"], ["Thought", "What am I predicting?"], ["Unknown", "What do I not know yet?"], ["Question", "What could I find out?"]], workTitle: "Choose what to do with the uncertainty" },
    relationship: { title: "Prepare a better conversation", text: "Keep what happened, what you assumed, what you felt and what you need distinct. Then draft a low-blame opening.", types: ["Person", "Event", "Fact", "Thought", "Feeling", "Need", "Question", "Action"], prompts: [["Event", "What happened, in observable terms?"], ["Thought", "What did I assume or fear?"], ["Feeling", "What did I feel?"], ["Need", "What matters to me here?"]], workTitle: "Build a conversation you can actually use" },
    decision: { title: "Compare options without pretending certainty", text: "Name the options, what matters, and what is still unknown. Then choose a small test rather than forcing a perfect answer.", types: ["Option", "Fact", "Need", "Unknown", "Question", "Possible cause", "Action"], prompts: [["Option", "What is one option?"], ["Need", "What matters most?"], ["Unknown", "What could change the choice?"], ["Question", "What do I need to learn?"]], workTitle: "Compare the options and choose a next experiment" },
  };
  const relations = ["connected to", "happened before", "happened after", "might contribute to", "reminds me of", "depends on", "contradicts", "I am assuming these are connected", "probably separate"];
  const certainties = ["known", "likely", "possible", "guess"];
  const times = ["Past", "Now", "Future", "Not sure"];
  const control = ["Mine", "Shared", "Theirs", "Outside my control", "Not sure"];
  const state = { stage: "start", situation: "", mode: "free", nodes: [], connections: [], filter: "all", selected: [], output: "", draft: {}, scores: {} };
  const newId = () => `n${Date.now()}${Math.random().toString(36).slice(2, 7)}`;
  const escAttr = (value) => esc(String(value || ""));
  const route = () => routes[state.mode];
  const nodeLabel = (node) => node.type === "Thought" ? "Interpretation" : node.type;
  const progress = (stage) => `<div class="thought-map-progress" aria-label="Thought Map progress"><span class="${stage === "start" ? "active" : ""}">01 <b>Name it</b></span><i aria-hidden="true">→</i><span class="${stage === "map" ? "active" : ""}">02 <b>Separate it</b></span><i aria-hidden="true">→</i><span class="${stage === "work" ? "active" : ""}">03 <b>Work with it</b></span><i aria-hidden="true">→</i><span class="${stage === "result" ? "active" : ""}">04 <b>Choose a next move</b></span></div>`;
  const status = (message) => { const node = content.querySelector("#thought-map-status"); if (node) node.textContent = message; };
  const visibleNodes = () => state.nodes.filter((node) => state.filter === "all" || (state.filter === "interpretation" ? ["Thought", "Assumption", "Possible cause"].includes(node.type) : state.filter === "action" ? ["Action", "Need", "Option"].includes(node.type) : node.type === state.filter));
  const nodeById = (id) => state.nodes.find((node) => node.id === id);

  function renderStart() {
    state.stage = "start";
    content.innerHTML = `${progress("start")}<section class="thought-map-stage thought-map-start"><p class="eyebrow">Start with the centre</p><h2>What is taking up your mind?</h2><p class="thought-map-lead">One plain sentence is enough. Choose a workbench only if it matches what you need next; it changes the actual task after the map.</p><label class="thought-map-main-label" for="thought-map-situation">Main situation</label><textarea id="thought-map-situation" rows="4" placeholder="For example: My supervisor has not replied and I am worried I have done something wrong.">${esc(state.situation)}</textarea><div class="thought-map-mode"><p class="thought-map-label">Choose what would help most</p><div class="thought-map-mode-grid">${Object.entries(routes).map(([value, item]) => `<button type="button" class="thought-map-mode-card ${state.mode === value ? "selected" : ""}" data-tm-mode="${value}"><strong>${value === "free" ? "Make sense of it" : value === "worry" ? "Reality-check a worry" : value === "relationship" ? "Prepare a conversation" : "Make a decision"}</strong><span>${esc(item.text)}</span></button>`).join("")}</div></div><div class="thought-map-start-actions"><button type="button" class="button" data-tm-action="build">Start this workbench →</button><a class="button secondary" href="#tool/brain-dump">I need to empty my head first</a></div><p class="fine" id="thought-map-status" role="status"></p></section>`;
    content.querySelector("#thought-map-situation").focus();
  }

  const nodeCard = (node) => `<article class="thought-map-node" data-node-card="${escAttr(node.id)}"><div class="thought-map-node-top"><span class="thought-map-node-type">${esc(nodeLabel(node))}</span><button type="button" class="thought-map-remove" data-tm-delete="${escAttr(node.id)}">Remove</button></div><textarea rows="3" data-tm-node-text="${escAttr(node.id)}" aria-label="${escAttr(nodeLabel(node))}">${esc(node.text)}</textarea><details class="thought-map-node-details"><summary>Place it in context</summary><div class="thought-map-detail-grid"><label>When<select data-tm-node-time="${escAttr(node.id)}">${times.map((value) => `<option ${node.time === value ? "selected" : ""}>${value}</option>`).join("")}</select></label><label>Control<select data-tm-node-control="${escAttr(node.id)}"><option value="">Not marked</option>${control.map((value) => `<option ${node.control === value ? "selected" : ""}>${value}</option>`).join("")}</select></label><label>How loud is it?<select data-tm-node-loud="${escAttr(node.id)}">${["Quiet", "Present", "Loud", "Very loud"].map((value) => `<option ${node.loud === value ? "selected" : ""}>${value}</option>`).join("")}</select></label></div></details></article>`;
  const option = (value, label, selected) => `<option value="${escAttr(value)}" ${selected === value ? "selected" : ""}>${esc(label || value)}</option>`;
  const nodeSelect = (filter, selected, empty = "Choose a piece", field = filter) => `<select data-tm-field="${field}"><option value="">${empty}</option>${state.nodes.filter((node) => !filter || node.type === filter || (filter === "thought" && ["Thought", "Assumption"].includes(node.type))).map((node) => option(node.id, `${nodeLabel(node)}: ${node.text.slice(0, 72)}`, selected)).join("")}</select>`;

  function renderMap() {
    state.stage = "map";
    const nodes = visibleNodes();
    const prompts = route().prompts.map(([type, prompt]) => `<button type="button" class="chip" data-tm-preset-type="${escAttr(type)}" data-tm-preset-prompt="${escAttr(prompt)}">+ ${esc(prompt)}</button>`).join("");
    const filters = [["all", "Everything"], ["Fact", "Facts"], ["interpretation", "Interpretations"], ["Unknown", "Unknowns"], ["action", "Options / actions"]];
    const linkRows = state.connections.length ? `<ul class="thought-map-connection-list">${state.connections.map((link, index) => { const a = nodeById(link.from); const b = nodeById(link.to); return a && b ? `<li><span>${esc(a.text)}</span><b>${esc(link.relation)}</b><span>${esc(b.text)}</span><small>${esc(link.certainty)}</small><button type="button" class="chip" data-tm-delete-connection="${index}">Remove</button></li>` : ""; }).join("")}</ul>` : `<p class="fine">No links yet. Only connect pieces when the relationship itself is useful.</p>`;
    content.innerHTML = `${progress("map")}<section class="thought-map-stage thought-map-builder"><div class="thought-map-builder-head"><div><p class="eyebrow">Phase 2 / Separate the pieces</p><h2>${esc(route().title)}</h2><p class="thought-map-lead">${esc(route().text)}</p></div><button type="button" class="button secondary" data-tm-action="work">Use the workbench →</button></div><div class="thought-map-board"><article class="thought-map-centre"><span class="thought-map-node-type">MAIN SITUATION</span><textarea rows="3" data-tm-situation>${esc(state.situation)}</textarea><small>The centre is a question to investigate, not a conclusion.</small></article><div class="thought-map-orbit">${nodes.length ? nodes.map(nodeCard).join("") : `<div class="thought-map-empty"><b>Start with one prompt below.</b><br>Your map will grow around the centre.</div>`}</div></div><section class="thought-map-add"><p class="thought-map-label">Fast starts for this route</p><div class="thought-map-preset-row">${prompts}</div><div class="thought-map-add-row"><select id="thought-map-new-type" aria-label="New map piece type">${route().types.map((value) => `<option>${value}</option>`).join("")}</select><input id="thought-map-new-text" placeholder="Or write your own short piece…" aria-label="New map piece"><button type="button" class="button" data-tm-action="add-node">Add piece</button></div><p class="fine">Use the smallest useful wording. You can edit it later.</p></section><section class="thought-map-connect"><p class="thought-map-label">Make only useful links</p><div class="thought-map-connection-fields"><label>First piece${nodeSelect("", "", "Choose first piece")}</label><label>Second piece${nodeSelect("", "", "Choose second piece")}</label><label>Relationship<select data-tm-field="relation">${relations.map((value) => `<option>${value}</option>`).join("")}</select></label><label>Certainty<select data-tm-field="certainty">${certainties.map((value) => `<option>${value}</option>`).join("")}</select></label><button type="button" class="button" data-tm-action="connect">Add link</button></div>${linkRows}</section><div class="thought-map-filters"><p class="thought-map-label">Change the view</p><div class="thought-map-filter-row">${filters.map(([value, label]) => `<button type="button" class="chip ${state.filter === value ? "active" : ""}" data-tm-filter="${value}">${label}</button>`).join("")}</div></div><p class="fine" id="thought-map-status" role="status">${state.nodes.length} piece${state.nodes.length === 1 ? "" : "s"} on the map.</p></section>`;
  }

  function renderWorkbench() {
    state.stage = "work";
    const common = `<div class="thought-route-actions"><button type="button" class="button secondary" data-tm-action="back-map">← Edit the map</button></div>`;
    let inner = "";
    if (state.mode === "worry") {
      inner = `<p class="thought-map-lead">A worry often mixes evidence with a prediction. Choose the piece you want to work on, then choose a response that can produce information or give the uncertainty a boundary.</p><div class="thought-route-grid"><article class="thought-route-card"><span class="thought-map-node-type">1 / Pick the worry</span>${nodeSelect("thought", state.draft.target, "Choose a prediction or assumption", "target")}<label>What would be useful now?<select data-tm-field="response">${option("find", "Find out one thing", state.draft.response)}${option("act", "Take one small action", state.draft.response)}${option("park", "Contain it until a chosen time", state.draft.response)}</select></label></article><article class="thought-route-card"><span class="thought-map-node-type">2 / Make it concrete</span><label>Write the next question or action<textarea rows="4" data-tm-field="text" placeholder="For example: Ask my supervisor when they have five minutes to clarify the feedback.">${esc(state.draft.text || "")}</textarea></label><button type="button" class="button" data-tm-action="worry-test">Create my next move</button></article></div>`;
    } else if (state.mode === "relationship") {
      const d = state.draft;
      inner = `<p class="thought-map-lead">This separates the event from the story your mind built around it. The output is an editable opening, not a script you have to send.</p><div class="thought-route-form"><label>What happened, without mind-reading<textarea rows="3" data-tm-field="happened" placeholder="I noticed…">${esc(d.happened || "")}</textarea></label><label>What did you assume or fear?<textarea rows="3" data-tm-field="assumed" placeholder="I started to think…">${esc(d.assumed || "")}</textarea></label><label>What did you feel, and what matters?<textarea rows="3" data-tm-field="felt" placeholder="I felt… because…">${esc(d.felt || "")}</textarea></label><label>What do you want to ask for or clarify?<textarea rows="3" data-tm-field="ask" placeholder="Could we…? / Can I check…?">${esc(d.ask || "")}</textarea></label><button type="button" class="button" data-tm-action="relationship-draft">Draft a low-blame opening</button></div>`;
    } else if (state.mode === "decision") {
      const options = state.nodes.filter((node) => node.type === "Option");
      inner = `<p class="thought-map-lead">Give each option a rough fit and cost. These are not objective scores; they are a way to reveal what you are already weighing and what needs testing.</p><div class="thought-route-form"><label>What matters most? <input data-tm-field="criterionA" value="${escAttr(state.draft.criterionA || "")}" placeholder="For example: energy, safety, money, learning"></label><label>What else matters? <input data-tm-field="criterionB" value="${escAttr(state.draft.criterionB || "")}" placeholder="For example: flexibility, connection, time"></label></div><div class="thought-route-option-table">${options.length ? options.map((node) => `<article class="thought-route-option"><b>${esc(node.text)}</b><label>Fit<select data-tm-score="${escAttr(node.id)}|fit">${[1,2,3,4,5].map((n) => `<option ${Number(state.scores[`${node.id}|fit`] || 3) === n ? "selected" : ""}>${n}</option>`).join("")}</select></label><label>Cost<select data-tm-score="${escAttr(node.id)}|cost">${[1,2,3,4,5].map((n) => `<option ${Number(state.scores[`${node.id}|cost`] || 3) === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></article>`).join("") : `<p class="fine">Add at least two pieces with type “Option” on the map first.</p>`}</div><label>What could you test before committing?<textarea rows="3" data-tm-field="test" placeholder="For example: Try it once, ask one person, or gather one missing fact.">${esc(state.draft.test || "")}</textarea><button type="button" class="button" data-tm-action="decision-compare" ${options.length < 2 ? "disabled" : ""}>Compare and choose a small test</button>`;
    } else {
      inner = `<p class="thought-map-lead">Choose one piece for each line. The tool will turn the map into a compact sequence you can inspect, edit and carry forward.</p><div class="thought-route-form"><label>What happened${nodeSelect("Event", state.draft.happened, "Choose an event", "happened")}</label><label>What did I add or assume${nodeSelect("thought", state.draft.assumed, "Choose an interpretation", "assumed")}</label><label>What did I feel${nodeSelect("Feeling", state.draft.felt, "Choose a feeling", "felt")}</label><label>What remains open${nodeSelect("Unknown", state.draft.unknown, "Choose an unknown", "unknown")}</label><label>What can I do${nodeSelect("Action", state.draft.action, "Choose an action", "action")}</label><button type="button" class="button" data-tm-action="free-thread">Build the thread</button></div>`;
    }
    content.innerHTML = `${progress("work")}<section class="thought-map-stage thought-route-workbench"><div class="thought-map-builder-head"><div><p class="eyebrow">Phase 3 / Work with it</p><h2>${esc(route().workTitle)}</h2><p class="thought-map-lead"><b>${esc(state.situation)}</b></p></div>${common}</div>${inner}<p class="fine" id="thought-map-status" role="status"></p></section>`;
  }

  function renderResult() {
    state.stage = "result";
    const grouped = [["Facts and events", ["Fact", "Event"]], ["Interpretations", ["Thought", "Assumption", "Possible cause"]], ["Open questions", ["Question", "Unknown"]], ["Feelings and needs", ["Feeling", "Need"]], ["People and options", ["Person", "Option"]], ["Actions", ["Action"]]];
    const groups = grouped.map(([title, types]) => { const items = state.nodes.filter((node) => types.includes(node.type)); return `<article class="thought-map-result-group"><span class="thought-map-node-type">${title}</span>${items.length ? `<ul>${items.map((node) => `<li><b>${esc(node.text)}</b><small>${esc(node.time)}${node.control ? ` · ${esc(node.control)}` : ""}</small></li>`).join("")}</ul>` : `<p class="fine">Nothing added.</p>`}</article>`; }).join("");
    const links = state.connections.length ? `<ul class="thought-map-result-links">${state.connections.map((link) => { const a = nodeById(link.from); const b = nodeById(link.to); return a && b ? `<li>${esc(a.text)} <b>${esc(link.relation)}</b> ${esc(b.text)} <small>${esc(link.certainty)}</small></li>` : ""; }).join("")}</ul>` : `<p class="fine">No links recorded. That is okay; not every situation needs a causal story.</p>`;
    content.innerHTML = `${progress("result")}<section class="thought-map-stage thought-map-result"><div class="thought-map-builder-head"><div><p class="eyebrow">Phase 4 / Choose a next move</p><h2>Keep the useful structure.</h2><p class="thought-map-lead">${esc(state.output || "The map is a working picture. Keep what is known, name what is uncertain, and let the next step stay small.")}</p></div><button type="button" class="button secondary" data-tm-action="work">← Reopen workbench</button></div><article class="thought-map-result-centre"><span class="thought-map-node-type">MAIN SITUATION</span><p>${esc(state.situation)}</p></article>${state.output ? `<article class="thought-route-output"><span class="thought-map-node-type">YOUR WORKING OUTPUT</span><p>${esc(state.output)}</p></article>` : ""}<div class="thought-map-result-grid">${groups}</div><section class="thought-map-result-section"><h3>Links you chose</h3>${links}</section><p class="thought-map-reality-note"><b>Map versus reality:</b> this is one working picture, not proof. Update it when new information arrives. Nothing here has to be resolved all at once.</p><div class="row"><button type="button" class="button" data-tm-action="save">Save to My Maps</button><button type="button" class="button secondary" data-tm-action="download">Download</button><button type="button" class="button secondary" data-tm-action="copy">Copy</button><button type="button" class="button secondary" data-tm-action="new">Start again</button></div><p class="fine" id="thought-map-status" role="status"></p></section>`;
  }

  const mapText = () => `Thought Map / ${state.mode}\n\nMain situation\n${state.situation}\n\n${state.nodes.map((node) => `${nodeLabel(node)}: ${node.text}${node.time ? ` [${node.time}]` : ""}${node.control ? ` [${node.control}]` : ""}`).join("\n")}\n\nWorking output\n${state.output || "None yet"}\n\nConnections\n${state.connections.map((link) => { const a = nodeById(link.from); const b = nodeById(link.to); return a && b ? `- ${a.text} — ${link.relation} — ${b.text} (${link.certainty})` : ""; }).filter(Boolean).join("\n") || "None"}`;
  const fieldValue = (field) => content.querySelector(`[data-tm-field="${field}"]`)?.value?.trim() || "";
  content.addEventListener("input", (event) => {
    if (event.target.id === "thought-map-situation" || event.target.dataset.tmSituation !== undefined) state.situation = event.target.value;
    if (event.target.dataset.tmNodeText !== undefined) { const node = nodeById(event.target.dataset.tmNodeText); if (node) node.text = event.target.value; }
    if (event.target.dataset.tmField) state.draft[event.target.dataset.tmField] = event.target.value;
  });
  content.addEventListener("change", (event) => {
    const id = event.target.dataset.tmNodeTime || event.target.dataset.tmNodeControl || event.target.dataset.tmNodeLoud;
    if (id) { const node = nodeById(id); if (node) { if (event.target.dataset.tmNodeTime) node.time = event.target.value; if (event.target.dataset.tmNodeControl) node.control = event.target.value; if (event.target.dataset.tmNodeLoud) node.loud = event.target.value; } }
    if (event.target.dataset.tmField) state.draft[event.target.dataset.tmField] = event.target.value;
    if (event.target.dataset.tmScore) state.scores[event.target.dataset.tmScore] = Number(event.target.value);
  });
  content.addEventListener("click", (event) => {
    const mode = event.target.closest("[data-tm-mode]");
    if (mode) { state.mode = mode.dataset.tmMode; state.draft = {}; renderStart(); return; }
    const filter = event.target.closest("[data-tm-filter]");
    if (filter) { state.filter = filter.dataset.tmFilter; renderMap(); return; }
    const preset = event.target.closest("[data-tm-preset-type]");
    if (preset) { state.nodes.push({ id: newId(), type: preset.dataset.tmPresetType, text: preset.dataset.tmPresetPrompt, time: "Not sure", control: "", loud: "Present" }); renderMap(); return; }
    const remove = event.target.closest("[data-tm-delete]");
    if (remove) { state.nodes = state.nodes.filter((node) => node.id !== remove.dataset.tmDelete); state.connections = state.connections.filter((link) => link.from !== remove.dataset.tmDelete && link.to !== remove.dataset.tmDelete); renderMap(); return; }
    const deleteLink = event.target.closest("[data-tm-delete-connection]");
    if (deleteLink) { state.connections.splice(Number(deleteLink.dataset.tmDeleteConnection), 1); renderMap(); return; }
    const button = event.target.closest("[data-tm-action]");
    if (!button) return;
    const action = button.dataset.tmAction;
    if (action === "build") {
      state.situation = content.querySelector("#thought-map-situation")?.value.trim() || "";
      if (!state.situation) { status("Write one sentence first."); return; }
      state.nodes = []; state.connections = []; state.selected = []; state.output = ""; state.draft = {}; state.scores = {}; renderMap();
    } else if (action === "add-node") {
      const text = content.querySelector("#thought-map-new-text")?.value.trim() || "";
      if (!text) { status("Write a short piece first."); return; }
      state.nodes.push({ id: newId(), type: content.querySelector("#thought-map-new-type")?.value || route().types[0], text, time: "Not sure", control: "", loud: "Present" }); renderMap();
    } else if (action === "connect") {
      const selects = [...content.querySelectorAll("[data-tm-field]")];
      const first = selects.find((item) => item.value && item !== content.querySelector('[data-tm-field="relation"]') && item !== content.querySelector('[data-tm-field="certainty"]'))?.value || "";
      const second = selects.filter((item) => item.value && item !== content.querySelector('[data-tm-field="relation"]') && item !== content.querySelector('[data-tm-field="certainty"]'))[1]?.value || "";
      const relation = fieldValue("relation") || "connected to"; const certainty = fieldValue("certainty") || "possible";
      if (!first || !second || first === second) { status("Choose two different pieces first."); return; }
      if (!state.connections.some((link) => link.from === first && link.to === second && link.relation === relation)) state.connections.push({ from: first, to: second, relation, certainty }); renderMap();
    } else if (action === "work") { state.situation = content.querySelector("[data-tm-situation]")?.value?.trim() || state.situation; renderWorkbench();
    } else if (action === "back-map") { renderMap();
    } else if (action === "worry-test") {
      const target = nodeById(state.draft.target); const text = fieldValue("text"); const response = fieldValue("response");
      if (!target || !text) { status("Choose the worry and write one concrete next question or action."); return; }
      state.output = response === "find" ? `Test the prediction “${target.text}” with one piece of information: ${text}` : response === "act" ? `Take one small action without needing the whole answer: ${text}` : `Give the worry a boundary: ${text}`;
      state.nodes.push({ id: newId(), type: response === "find" ? "Question" : "Action", text, time: "Future", control: "Mine", loud: "Present" }); renderResult();
    } else if (action === "relationship-draft") {
      const d = state.draft; if (!d.happened || !d.felt || !d.ask) { status("Add what happened, what you felt, and what you want to clarify."); return; }
      state.output = `When ${d.happened}, I noticed I felt ${d.felt}. I started to think ${d.assumed || "I may be missing something"}. Could we ${d.ask}`; state.nodes.push({ id: newId(), type: "Action", text: `Conversation opening: ${state.output}`, time: "Future", control: "Mine", loud: "Present" }); renderResult();
    } else if (action === "decision-compare") {
      const options = state.nodes.filter((node) => node.type === "Option"); const ranked = options.map((node) => ({ node, score: (state.scores[`${node.id}|fit`] || 3) - (state.scores[`${node.id}|cost`] || 3) })).sort((a, b) => b.score - a.score); const best = ranked[0];
      if (!best) { status("Add at least two options first."); return; }
      state.output = `The current front-runner is “${best.node.text}”, based on the rough fit/cost comparison. Before committing, test it with: ${fieldValue("test") || "one small reversible step or one missing fact to check."}`; state.nodes.push({ id: newId(), type: "Action", text: fieldValue("test") || `Run a small test of ${best.node.text}`, time: "Future", control: "Mine", loud: "Present" }); renderResult();
    } else if (action === "free-thread") {
      const getText = (key) => nodeById(state.draft[key])?.text || "not added"; state.output = `What happened: ${getText("happened")} → what I added: ${getText("assumed")} → what I felt: ${getText("felt")} → what is open: ${getText("unknown")} → what I can try: ${getText("action")}`; renderResult();
    } else if (action === "save") {
      try { saveMap({ title: `Thought map · ${state.situation.slice(0, 48)}`, tool: "thought-map", answers: JSON.parse(JSON.stringify(state)) }); status("Saved on this device."); } catch { status("This browser could not save it. Use Download instead."); }
    } else if (action === "download") { downloadText("thought-map.txt", mapText()); status("Downloaded.");
    } else if (action === "copy") { if (!navigator.clipboard) { status("Copy was blocked by this browser. Use Download instead."); return; } navigator.clipboard.writeText(mapText()).then(() => status("Copied.")).catch(() => status("Copy was blocked by this browser. Use Download instead."));
    } else if (action === "new") { state.stage = "start"; state.situation = ""; state.nodes = []; state.connections = []; state.selected = []; state.filter = "all"; state.output = ""; state.draft = {}; state.scores = {}; renderStart(); }
  });
  renderStart();
}

function renderRealityMap(root, tool) {
  root.innerHTML = `<div class="wrap tool-page reality-map-page"><a class="back-link" href="#tools">← All tools</a><section class="tool-heading"><p class="eyebrow">Think & organise / Edit the moment</p><h1>${esc(tool.title)}</h1><p class="lead">Separate the footage from the story your mind added, notice what is missing, and decide what you can do without pretending to know everything.</p><p class="privacy-note">This is a reasoning aid, not a verdict. Stories are not mistakes; the aim is to stop treating an inference as settled fact too early.</p></section><div id="reality-map-content"></div><div class="tool-next row"><a class="chip" href="#tool/thought-map">Thought Map</a><a class="chip" href="#tool/cbt-journal">CBT journal</a><a class="chip" href="#account/maps">My Maps</a></div></div>`;
  const content = root.querySelector("#reality-map-content");
  const zones = {
    camera: { title: "CAMERA", prompt: "What could have been recorded?", hint: "Words, actions, timing or something another person could verify.", className: "rm-camera" },
    story: { title: "NARRATOR", prompt: "What did your mind add or infer?", hint: "Meaning, intention, prediction or judgement. Not automatically wrong—just not footage.", className: "rm-story" },
    feeling: { title: "FEELING", prompt: "What happened inside you?", hint: "The feeling is real without proving the story is true.", className: "rm-feeling" },
    unknown: { title: "MISSING FOOTAGE", prompt: "What do you still not know?", hint: "A gap, question or part of the situation that cannot yet be settled.", className: "rm-unknown" },
  };
  const state = { screen: "start", mode: "quick", draft: "", cards: [], focusId: "", view: "all", certaintyBefore: 70, certaintyAfter: 55, storyKind: "", evidenceFor: "", evidenceAgainst: "", alternatives: [], answerability: "", findOut: "", canDo: "", actedAsTrue: "", lowerCertainty: "", moreCertain: "", lessCertain: "", changedBy: "", output: "" };
  const newId = () => `rm${Date.now()}${Math.random().toString(36).slice(2, 7)}`;
  const cardById = (id) => state.cards.find((card) => card.id === id);
  const stories = () => state.cards.filter((card) => card.zone === "story");
  const unknowns = () => state.cards.filter((card) => card.zone === "unknown");
  const escapeAttr = (value) => esc(String(value || ""));
  const zoneLabel = (zone) => zones[zone]?.title || "UNSORTED";
  const progress = (step) => `<div class="reality-map-progress" aria-label="Reality Map progress"><span class="${step === "start" ? "active" : ""}">01 <b>Capture</b></span><i aria-hidden="true">→</i><span class="${step === "sort" ? "active" : ""}">02 <b>Sort</b></span><i aria-hidden="true">→</i><span class="${step === "edit" ? "active" : ""}">03 <b>Edit the story</b></span><i aria-hidden="true">→</i><span class="${step === "result" ? "active" : ""}">04 <b>Choose</b></span></div>`;
  const status = (message) => { const node = content.querySelector("#reality-map-status"); if (node) node.textContent = message; };
  const fieldValue = (id) => content.querySelector(`#${id}`)?.value?.trim() || "";
  const splitParts = (text) => {
    const match = text.trim().match(/^(.+?)\s+(because|so|which means|therefore|but)\s+(.+)$/i);
    return match ? [match[1].trim(), `${match[2]} ${match[3]}`.trim()] : null;
  };
  const resetState = () => Object.assign(state, { screen: "start", mode: "quick", draft: "", cards: [], focusId: "", view: "all", certaintyBefore: 70, certaintyAfter: 55, storyKind: "", evidenceFor: "", evidenceAgainst: "", alternatives: [], answerability: "", findOut: "", canDo: "", actedAsTrue: "", lowerCertainty: "", moreCertain: "", lessCertain: "", changedBy: "", output: "" });

  function renderStart() {
    state.screen = "start";
    content.innerHTML = `${progress("start")}<section class="reality-map-stage reality-map-start"><div class="reality-map-intro"><div class="reality-map-film-mark" aria-hidden="true"><span>●</span><span>→</span><span>◌</span></div><div><p class="eyebrow">A reality-sorting tool</p><h2>Edit the moment without forcing a positive answer.</h2><p class="reality-map-lead">When a situation is emotionally charged, observation, interpretation, feeling and uncertainty can arrive as one fused sentence. This tool helps you separate the layers, then work with the one that matters.</p></div></div><div class="reality-map-mode-grid"><button type="button" class="reality-map-mode-card ${state.mode === "quick" ? "selected" : ""}" data-rm-mode="quick"><span class="eyebrow">30–60 seconds</span><h3>Quick reality check</h3><p>Capture a few pieces, sort them, and choose one response that does not require certainty.</p></button><button type="button" class="reality-map-mode-card ${state.mode === "deep" ? "selected" : ""}" data-rm-mode="deep"><span class="eyebrow">3–5 minutes</span><h3>Deep reality map</h3><p>Add inference layers, plausible alternatives, what could change your mind, and a fair next experiment.</p></button></div><label class="reality-map-capture-label" for="rm-first-capture">What is one sentence in your mind about this situation?</label><textarea id="rm-first-capture" rows="4" placeholder="For example: They have not replied because they are angry with me.">${esc(state.draft)}</textarea><p class="reality-map-example"><b>Camera</b> “They have not replied.” <b>Story</b> “They are angry with me.”</p><div class="reality-map-actions"><button type="button" class="button" data-rm-action="start">Start sorting →</button><a class="button secondary" href="#tool/brain-dump">I need to empty my head first</a></div><p class="fine" id="reality-map-status" role="status"></p></section>`;
    content.querySelector("#rm-first-capture").focus();
  }

  const cardMarkup = (card, compact = false) => {
    const zone = zones[card.zone];
    const moveButtons = Object.keys(zones).map((key) => `<button type="button" class="reality-map-move ${card.zone === key ? "active" : ""}" data-rm-move="${escapeAttr(card.id)}|${key}">${zoneLabel(key)}</button>`).join("");
    const detail = card.zone === "camera" ? `<div class="reality-map-card-detail"><span>Camera test</span><div class="reality-map-mini-row">${["Yes", "Partly", "No", "Not sure"].map((value) => `<button type="button" class="chip ${card.cameraTest === value ? "active" : ""}" data-rm-card-field="${escapeAttr(card.id)}|cameraTest|${escapeAttr(value)}">${value}</button>`).join("")}</div></div>` : card.zone === "story" ? `<div class="reality-map-card-detail"><label>How far from the footage is this?<select data-rm-card-select="${escapeAttr(card.id)}|layer"><option value="0" ${card.layer === 0 ? "selected" : ""}>Layer 0 · close observation</option><option value="1" ${card.layer === 1 ? "selected" : ""}>Layer 1 · likely meaning</option><option value="2" ${card.layer === 2 ? "selected" : ""}>Layer 2 · another mind’s state</option><option value="3" ${card.layer === 3 ? "selected" : ""}>Layer 3 · future prediction</option></select></label><label>How certain does it feel? <output>${card.certainty}%</output><input type="range" min="0" max="100" step="5" value="${card.certainty}" data-rm-card-range="${escapeAttr(card.id)}|certainty"></label></div>` : card.zone === "unknown" ? `<div class="reality-map-card-detail"><label>Can this be answered?<select data-rm-card-select="${escapeAttr(card.id)}|answerability"><option value="" ${!card.answerability ? "selected" : ""}>Choose one</option><option ${card.answerability === "ask" ? "selected" : ""} value="ask">Yes, by asking someone</option><option ${card.answerability === "check" ? "selected" : ""} value="check">Yes, by checking something</option><option ${card.answerability === "time" ? "selected" : ""} value="time">Maybe, with time</option><option ${card.answerability === "later" ? "selected" : ""} value="later">Maybe later</option><option ${card.answerability === "not-knowable" ? "selected" : ""} value="not-knowable">Probably not fully knowable</option></select></label>${card.answerability && card.answerability !== "not-knowable" ? `<label>What could you find out?<textarea rows="2" data-rm-card-text="${escapeAttr(card.id)}|findOut" placeholder="One question, check or time boundary…">${esc(card.findOut || "")}</textarea></label>` : ""}</div>` : "";
    return `<article class="reality-map-card ${zone?.className || "rm-unfiled"} ${compact ? "compact" : ""}" data-rm-card="${escapeAttr(card.id)}"><div class="reality-map-card-top"><span class="reality-map-card-zone">${esc(zoneLabel(card.zone))}</span><button type="button" class="reality-map-card-remove" data-rm-action="remove-card" data-rm-id="${escapeAttr(card.id)}">Remove</button></div><textarea class="reality-map-card-text" rows="${compact ? 2 : 3}" data-rm-card-text="${escapeAttr(card.id)}|text" aria-label="Edit ${escapeAttr(zoneLabel(card.zone))} piece">${esc(card.text)}</textarea>${compact ? "" : `<div class="reality-map-move-row">${moveButtons}</div>${detail}`}</article>`;
  };

  function renderCapture() {
    state.screen = "capture";
    const split = splitParts(state.draft);
    const cards = state.cards.length ? `<section class="reality-map-capture-list"><div class="reality-map-section-head"><div><p class="eyebrow">Pieces captured</p><h3>Keep each sentence small</h3></div><span>${state.cards.length} piece${state.cards.length === 1 ? "" : "s"}</span></div>${state.cards.map((card) => cardMarkup(card, true)).join("")}</section>` : "";
    const splitBox = split ? `<aside class="reality-map-split-suggestion"><span class="reality-map-card-zone">POSSIBLE SPLIT</span><h3>This sentence may contain footage and a story.</h3><div><p><b>Camera</b> ${esc(split[0])}</p><p><b>Story</b> ${esc(split[1].replace(/^(because|so|which means|therefore|but)\s+/i, ""))}</p></div><button type="button" class="button secondary" data-rm-action="split">Add these as two pieces</button></aside>` : "";
    content.innerHTML = `${progress("start")}<section class="reality-map-stage reality-map-capture"><div class="reality-map-stage-head"><div><p class="eyebrow">CAMERA ROLL · one sentence at a time</p><h2>Put the thought on the table.</h2><p class="reality-map-lead">Do not sort it perfectly yet. If it is mixed, that is useful information—we can split it.</p></div><button type="button" class="button secondary" data-rm-action="back-start">← Change mode</button></div><label class="reality-map-capture-label" for="rm-capture-text">Add one thing in your mind</label><textarea id="rm-capture-text" rows="3" placeholder="For example: They looked away when I spoke.">${esc(state.draft)}</textarea><div class="reality-map-capture-actions"><button type="button" class="button" data-rm-action="add-card">Add this piece</button><button type="button" class="button secondary" data-rm-action="help-split">Help me split this</button></div>${splitBox}${cards}<div class="reality-map-bottom-actions"><button type="button" class="button" data-rm-action="sort" ${state.cards.length ? "" : "disabled"}>Sort the pieces →</button><p class="fine">You can add as many as are useful, but stop when the map is clear enough.</p></div><p class="fine" id="reality-map-status" role="status"></p></section>`;
  }

  function renderSort() {
    state.screen = "sort";
    const unfiled = state.cards.filter((card) => card.zone === "unfiled");
    const zoneMarkup = Object.entries(zones).map(([key, info]) => `<section class="reality-map-zone ${info.className}"><div class="reality-map-zone-head"><span class="reality-map-card-zone">${info.title}</span><h3>${info.prompt}</h3><p>${info.hint}</p></div><div class="reality-map-zone-cards">${state.cards.filter((card) => card.zone === key).map((card) => cardMarkup(card)).join("") || `<p class="reality-map-zone-empty">Pieces placed here will appear.</p>`}</div></section>`).join("");
    content.innerHTML = `${progress("sort")}<section class="reality-map-stage reality-map-sort"><div class="reality-map-stage-head"><div><p class="eyebrow">SORT THE FOOTAGE</p><h2>Where does each piece belong?</h2><p class="reality-map-lead">Tap a destination on a card. You can move it again at any time. The goal is not to make the feeling disappear—it is to stop the layers becoming indistinguishable.</p></div><button type="button" class="button secondary" data-rm-action="capture">← Add more</button></div>${unfiled.length ? `<section class="reality-map-unfiled"><div class="reality-map-section-head"><div><p class="eyebrow">Needs a home</p><h3>Place these pieces</h3></div><span>${unfiled.length}</span></div>${unfiled.map((card) => cardMarkup(card)).join("")}</section>` : ""}<div class="reality-map-zone-grid">${zoneMarkup}</div><div class="reality-map-sort-actions"><button type="button" class="button" data-rm-action="edit">Edit the main story →</button></div><p class="fine" id="reality-map-status" role="status">${unfiled.length ? "Place each piece in a zone, or continue when you have enough." : "All pieces have a working place. You can still move them."}</p></section>`;
  }

  const story = () => cardById(state.focusId) || stories()[0];
  function renderEdit() {
    state.screen = "edit";
    const selectedStory = story();
    const viewButtons = [["all", "Full picture"], ["camera", "Known only"], ["story", "What my mind added"], ["unknown", "Missing footage"], ["feeling", "Inside me"]];
    const viewCards = state.cards.filter((card) => state.view === "all" || card.zone === state.view);
    const alternativeRows = state.alternatives.map((item, index) => `<li>${esc(item)}<button type="button" class="chip" data-rm-action="remove-alternative" data-rm-index="${index}">Remove</button></li>`).join("");
    const storyEditor = selectedStory ? `<section class="reality-map-editor-card"><div class="reality-map-section-head"><div><span class="reality-map-card-zone">EDITOR</span><h3>Examine the main story</h3></div><span class="reality-map-layer-label">${selectedStory.layer <= 1 ? "Close to the footage" : selectedStory.layer === 2 ? "About another mind" : "Future prediction"}</span></div><p class="reality-map-editor-quote">“${esc(selectedStory.text)}”</p><label class="reality-map-range-label"><span>Certainty before</span><output>${state.certaintyBefore}%</output><input type="range" min="0" max="100" step="5" value="${state.certaintyBefore}" data-rm-range="certaintyBefore"></label><label class="reality-map-range-label"><span>Certainty now</span><output>${state.certaintyAfter}%</output><input type="range" min="0" max="100" step="5" value="${state.certaintyAfter}" data-rm-range="certaintyAfter"></label><label class="field reality-map-deep-only"><span>What kind of leap is this?</span><select data-rm-field="storyKind"><option value="">Choose one</option>${["intention", "motive", "future prediction", "judgement of me", "judgement of someone else", "worst-case outcome", "mind-reading", "meaning", "not sure"].map((item) => `<option ${state.storyKind === item ? "selected" : ""}>${item}</option>`).join("")}</select></label><div class="reality-map-two-col reality-map-deep-only"><label class="field"><span>What makes it plausible?</span><textarea id="rm-evidence-for" rows="3" placeholder="Direct evidence, past pattern or context…">${esc(state.evidenceFor)}</textarea></label><label class="field"><span>What makes it less certain?</span><textarea id="rm-evidence-against" rows="3" placeholder="Missing information, another explanation or exception…">${esc(state.evidenceAgainst)}</textarea></label></div><div class="reality-map-alternatives reality-map-deep-only"><div class="reality-map-section-head"><div><span class="reality-map-card-zone">EDITOR</span><h4>What other stories could fit the same footage?</h4></div></div><ul>${alternativeRows || "<li class=\"reality-map-muted\">Add one or two plausible alternatives. They do not have to be comforting.</li>"}</ul><div class="reality-map-add-inline"><input id="rm-alternative-input" placeholder="For example: They were busy or needed time"><button type="button" class="button secondary" data-rm-action="add-alternative">Add alternative</button></div></div><div class="reality-map-two-col reality-map-deep-only"><label class="field"><span>What would make you more certain?</span><textarea id="rm-more-certain" rows="2" placeholder="A direct reply, a pattern, a check…">${esc(state.moreCertain || "")}</textarea></label><label class="field"><span>What would make you less certain?</span><textarea id="rm-less-certain" rows="2" placeholder="A different explanation, new context…">${esc(state.lessCertain || "")}</textarea></label></div></section>` : `<section class="reality-map-editor-card"><h3>No main story selected yet.</h3><p>Move a piece into NARRATOR, then select it here to examine the interpretation without treating it as fact.</p></section>`;
    const unknownMarkup = unknowns().length ? unknowns().map((card) => cardMarkup(card, true)).join("") : `<p class="reality-map-muted">No unknowns added yet. If the reason is not known, add it as missing footage rather than filling the gap with certainty.</p>`;
    const unknownColumn = state.view === "all" || state.view === "unknown" ? `<div class="reality-map-review-column reality-map-meaning-column"><span class="reality-map-card-zone">MISSING FOOTAGE</span>${unknownMarkup}</div>` : "";
    content.innerHTML = `${progress("edit")}<section class="reality-map-stage reality-map-edit reality-mode-${state.mode}"><div class="reality-map-stage-head"><div><p class="eyebrow">NARRATOR / EDITOR</p><h2>Stories are useful. Premature certainty is the problem.</h2><p class="reality-map-lead">Select a story below to examine its distance from the footage. Keep the interpretation if it remains plausible—but keep track of what would change your mind.</p></div><button type="button" class="button secondary" data-rm-action="sort">← Re-sort</button></div><div class="reality-map-view-row">${viewButtons.map(([value, label]) => `<button type="button" class="chip ${state.view === value ? "active" : ""}" data-rm-view="${value}">${label}</button>`).join("")}</div><div class="reality-map-review-board"><div class="reality-map-review-column"><span class="reality-map-card-zone">${state.view === "all" ? "THE MAP" : `VIEW · ${state.view.toUpperCase()}`}</span>${viewCards.length ? viewCards.map((card) => `<button type="button" class="reality-map-review-card ${card.zone === "story" && selectedStory?.id === card.id ? "selected" : ""} ${zones[card.zone]?.className || ""}" data-rm-focus="${escapeAttr(card.id)}"><span>${esc(zoneLabel(card.zone))}</span><b>${esc(card.text)}</b>${card.zone === "story" ? `<small>${card.certainty}% certain · layer ${card.layer}</small>` : ""}</button>`).join("") : `<p class="reality-map-muted">Nothing in this view yet.</p>`}</div>${unknownColumn}</div>${storyEditor}<section class="reality-map-next-card"><div><span class="reality-map-card-zone">ACT WITHOUT PERFECT KNOWLEDGE</span><h3>What can you do without knowing for certain?</h3><p>You do not need to prove the story false before choosing a measured response.</p></div><div class="reality-map-choice-grid">${["wait", "ask directly", "check one thing", "send one follow-up", "set a boundary", "continue with my day", "make a provisional plan", "leave it unresolved", "seek support"].map((value) => `<button type="button" class="chip ${state.canDo === value ? "active" : ""}" data-rm-choice="canDo" data-rm-value="${escapeAttr(value)}">${value}</button>`).join("")}</div><div class="reality-map-two-col"><label class="field"><span>If I acted as though the story were definitely true…</span><textarea id="rm-acted-true" rows="2" placeholder="I might send, avoid, confront, apologise, panic…">${esc(state.actedAsTrue || "")}</textarea></label><label class="field"><span>A lower-certainty response could be…</span><textarea id="rm-lower-certainty" rows="2" placeholder="One response that leaves room for more than one explanation…">${esc(state.lowerCertainty || "")}</textarea></label></div></section><section class="reality-map-finish-card"><div><p class="eyebrow">Finish when it is useful</p><h3>What changed, if anything?</h3><p>Not “did I become calm?”—what changed in how the situation is represented?</p></div><div class="reality-map-choice-grid">${["separating footage from story", "noticing missing information", "considering alternatives", "remembering past context", "new evidence", "nothing changed yet"].map((value) => `<button type="button" class="chip ${state.changedBy === value ? "active" : ""}" data-rm-choice="changedBy" data-rm-value="${escapeAttr(value)}">${value}</button>`).join("")}</div><button type="button" class="button" data-rm-action="finish">Build my reality map →</button></section><p class="fine" id="reality-map-status" role="status"></p></section>`;
  }

  function renderResult() {
    state.screen = "result";
    const selectedStory = story();
    const camera = state.cards.filter((card) => card.zone === "camera");
    const feeling = state.cards.filter((card) => card.zone === "feeling");
    const missing = state.cards.filter((card) => card.zone === "unknown");
    const findOut = missing.map((card) => card.findOut).filter(Boolean);
    const storyText = selectedStory?.text || "No main interpretation selected";
    state.output = `${state.canDo ? `You can ${state.canDo}` : "You can choose a measured response"} without needing to settle the whole story. ${state.changedBy === "nothing changed yet" ? "The interpretation may still feel strong; that is information, not failure." : "The map keeps the interpretation visible without letting it become the only possible explanation."}`;
    const list = (items, empty) => items.length ? `<ul>${items.map((card) => `<li><b>${esc(card.text)}</b>${card.zone === "story" ? `<small>${card.certainty}% certain · layer ${card.layer}</small>` : ""}</li>`).join("")}</ul>` : `<p class="reality-map-muted">${empty}</p>`;
    content.innerHTML = `${progress("result")}<section class="reality-map-stage reality-map-result"><div class="reality-map-stage-head"><div><p class="eyebrow">EDITOR’S CUT</p><h2>Here is the version you can work with.</h2><p class="reality-map-lead">The story may still be true. It is simply no longer the only layer on screen.</p></div><button type="button" class="button secondary" data-rm-action="edit">← Edit the map</button></div><section class="reality-map-certainty-result"><div><span class="reality-map-card-zone">CERTAINTY CHANGED</span><h3>${state.certaintyBefore}% → ${state.certaintyAfter}%</h3><p>${state.certaintyBefore === state.certaintyAfter ? "Your certainty stayed the same. The map can still clarify what it is based on." : state.certaintyAfter < state.certaintyBefore ? "Your certainty reduced after separating the layers or considering what is missing." : "Your certainty increased after looking at evidence or context."}</p></div><div class="reality-map-certainty-bars"><i style="height:${Math.max(8, state.certaintyBefore)}%"></i><i style="height:${Math.max(8, state.certaintyAfter)}%"></i></div></section><div class="reality-map-final-grid"><article class="reality-map-final-card rm-camera"><span class="reality-map-card-zone">WHAT HAPPENED</span>${list(camera, "No camera facts added yet.")}</article><article class="reality-map-final-card rm-story"><span class="reality-map-card-zone">WHAT I THINK IT MEANS</span>${list(selectedStory ? [selectedStory] : [], "No main story selected.")}<p class="reality-map-small-note">Interpretation is not a mistake. The question is how certain it should be.</p></article><article class="reality-map-final-card rm-feeling"><span class="reality-map-card-zone">WHAT HAPPENED INSIDE ME</span>${list(feeling, "No feeling added yet.")}</article><article class="reality-map-final-card rm-unknown"><span class="reality-map-card-zone">WHAT I DO NOT KNOW</span>${list(missing, "No unknowns added yet.")}</article></div><section class="reality-map-result-action"><div><span class="reality-map-card-zone">WHAT I CAN DO NOW</span><h3>${esc(state.canDo || "Leave the situation open while gathering information")}</h3><p>${esc(state.lowerCertainty || (findOut[0] || "A measured response can leave room for more than one explanation."))}</p></div>${findOut.length ? `<div><span class="reality-map-card-zone">WHAT I CAN FIND OUT</span><ul>${findOut.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></div>` : ""}${state.alternatives.length ? `<div><span class="reality-map-card-zone">OTHER STORIES THAT FIT</span><ul>${state.alternatives.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></div>` : ""}</section>${state.moreCertain || state.lessCertain ? `<section class="reality-map-result-action"><span class="reality-map-card-zone">WHAT WOULD CHANGE MY MIND?</span><p><b>More certain:</b> ${esc(state.moreCertain || "Not recorded")}</p><p><b>Less certain:</b> ${esc(state.lessCertain || "Not recorded")}</p></section>` : ""}<p class="reality-map-validation"><b>It makes sense that uncertainty felt threatening.</b> That validates the experience without confirming the story. ${state.output}</p><p class="reality-map-reality-note"><b>Known is not the same as emotionally easy, and uncertain is not the same as unimportant.</b> You can return when new footage arrives.</p><div class="row"><button type="button" class="button" data-rm-action="save">Save to My Maps</button><button type="button" class="button secondary" data-rm-action="download">Download map</button><button type="button" class="button secondary" data-rm-action="copy">Copy text</button><button type="button" class="button secondary" data-rm-action="new">Start another</button></div><p class="fine" id="reality-map-status" role="status"></p></section>`;
  }

  const mapText = () => `What happened / what I think happened\n\nCAMERA\n${state.cards.filter((card) => card.zone === "camera").map((card) => `- ${card.text}`).join("\n") || "None"}\n\nSTORY\n${state.cards.filter((card) => card.zone === "story").map((card) => `- ${card.text} (${card.certainty}% certain, layer ${card.layer})`).join("\n") || "None"}\n\nFEELING\n${state.cards.filter((card) => card.zone === "feeling").map((card) => `- ${card.text}`).join("\n") || "None"}\n\nUNKNOWN\n${state.cards.filter((card) => card.zone === "unknown").map((card) => `- ${card.text}${card.findOut ? ` (find out: ${card.findOut})` : ""}`).join("\n") || "None"}\n\nALTERNATIVES\n${state.alternatives.join("\n") || "None"}\n\nWHAT WOULD CHANGE MY MIND\nMore certain: ${state.moreCertain || "Not recorded"}\nLess certain: ${state.lessCertain || "Not recorded"}\n\nWHAT I CAN DO NOW\n${state.canDo || "Not chosen"}\n${state.lowerCertainty || ""}`;

  content.addEventListener("input", (event) => {
    if (event.target.id === "rm-first-capture" || event.target.id === "rm-capture-text") state.draft = event.target.value;
    if (event.target.id === "rm-evidence-for") state.evidenceFor = event.target.value;
    if (event.target.id === "rm-evidence-against") state.evidenceAgainst = event.target.value;
    if (event.target.id === "rm-more-certain") state.moreCertain = event.target.value;
    if (event.target.id === "rm-less-certain") state.lessCertain = event.target.value;
    if (event.target.id === "rm-acted-true") state.actedAsTrue = event.target.value;
    if (event.target.id === "rm-lower-certainty") state.lowerCertainty = event.target.value;
    const textField = event.target.dataset.rmCardText;
    if (textField) { const [id, field] = textField.split("|"); const card = cardById(id); if (card) card[field] = event.target.value; }
    const range = event.target.dataset.rmCardRange;
    if (range) { const [id, field] = range.split("|"); const card = cardById(id); if (card) card[field] = Number(event.target.value); event.target.previousElementSibling?.replaceChildren(document.createTextNode(`${event.target.value}%`)); }
    if (event.target.dataset.rmRange) { state[event.target.dataset.rmRange] = Number(event.target.value); event.target.previousElementSibling?.replaceChildren(document.createTextNode(`${event.target.value}%`)); }
  });
  content.addEventListener("change", (event) => {
    const select = event.target.dataset.rmCardSelect;
    if (select) { const [id, field] = select.split("|"); const card = cardById(id); if (card) card[field] = field === "layer" ? Number(event.target.value) : event.target.value; if (field === "answerability") renderSort(); }
    if (event.target.dataset.rmField) state[event.target.dataset.rmField] = event.target.value;
  });
  content.addEventListener("click", (event) => {
    const mode = event.target.closest("[data-rm-mode]");
    if (mode) { state.mode = mode.dataset.rmMode; renderStart(); return; }
    const view = event.target.closest("[data-rm-view]");
    if (view) { state.view = view.dataset.rmView; renderEdit(); return; }
    const move = event.target.closest("[data-rm-move]");
    if (move) { const [id, zone] = move.dataset.rmMove.split("|"); const card = cardById(id); if (card) card.zone = zone; renderSort(); return; }
    const focus = event.target.closest("[data-rm-focus]");
    if (focus) { const card = cardById(focus.dataset.rmFocus); if (card?.zone === "story") state.focusId = card.id; renderEdit(); return; }
    const choice = event.target.closest("[data-rm-choice]");
    if (choice) { state[choice.dataset.rmChoice] = choice.dataset.rmValue; renderEdit(); return; }
    const cardField = event.target.closest("[data-rm-card-field]");
    if (cardField) { const [id, field, value] = cardField.dataset.rmCardField.split("|"); const card = cardById(id); if (card) card[field] = value; renderSort(); return; }
    const button = event.target.closest("[data-rm-action]");
    if (!button) return;
    const action = button.dataset.rmAction;
    if (action === "start") { state.draft = content.querySelector("#rm-first-capture")?.value.trim() || ""; if (!state.draft) { status("Write one sentence first."); return; } state.cards = [{ id: newId(), text: state.draft, zone: "unfiled", certainty: 50, layer: 0, cameraTest: "Not sure", answerability: "", findOut: "" }]; state.draft = ""; renderCapture();
    } else if (action === "add-card") { const text = fieldValue("rm-capture-text"); if (!text) { status("Write one sentence first."); return; } state.cards.push({ id: newId(), text, zone: "unfiled", certainty: 50, layer: 0, cameraTest: "Not sure", answerability: "", findOut: "" }); state.draft = ""; renderCapture();
    } else if (action === "help-split") { if (!splitParts(fieldValue("rm-capture-text"))) { status("Try a sentence with a joining phrase such as “because”, “so” or “which means”."); return; } renderCapture();
    } else if (action === "split") { const parts = splitParts(fieldValue("rm-capture-text")); if (!parts) return; state.cards.push({ id: newId(), text: parts[0], zone: "camera", certainty: 50, layer: 0, cameraTest: "Yes", answerability: "", findOut: "" }, { id: newId(), text: parts[1].replace(/^(because|so|which means|therefore|but)\s+/i, ""), zone: "story", certainty: 70, layer: 1, cameraTest: "Not sure", answerability: "", findOut: "" }); state.draft = ""; renderCapture();
    } else if (action === "sort") { if (!state.cards.length) { status("Add at least one piece first."); return; } renderSort();
    } else if (action === "capture") { renderCapture();
    } else if (action === "edit") { if (!stories().length) { status("Move at least one piece into NARRATOR first, or continue with the map without a main story."); } renderEdit();
    } else if (action === "remove-card") { state.cards = state.cards.filter((card) => card.id !== button.dataset.rmId); if (state.focusId === button.dataset.rmId) state.focusId = ""; state.screen === "capture" ? renderCapture() : renderSort();
    } else if (action === "add-alternative") { const value = fieldValue("rm-alternative-input"); if (!value) { status("Write one possible alternative first."); return; } state.alternatives.push(value); renderEdit();
    } else if (action === "remove-alternative") { state.alternatives.splice(Number(button.dataset.rmIndex), 1); renderEdit();
    } else if (action === "finish") { renderResult();
    } else if (action === "save") { try { saveMap({ title: `Reality map · ${state.cards.find((card) => card.zone === "story")?.text || "working map"}`, tool: "reality-map", answers: JSON.parse(JSON.stringify(state)) }); status("Saved on this device."); } catch { status("This browser could not save the map. Use Download instead."); }
    } else if (action === "download") { downloadText("reality-map.txt", mapText()); status("Downloaded.");
    } else if (action === "copy") { if (!navigator.clipboard) { status("Copy was blocked by this browser. Use Download instead."); return; } navigator.clipboard.writeText(mapText()).then(() => status("Copied.")).catch(() => status("Copy was blocked by this browser. Use Download instead."));
    } else if (action === "back-start") { renderStart();
    } else if (action === "new") { resetState(); renderStart(); }
  });
  renderStart();
}

function renderBodyCheckLegacy(root, tool) {
  root.innerHTML = `<div class="wrap tool-page body-check-page"><a class="back-link" href="#tools">← All tools</a><section class="tool-heading"><p class="eyebrow">Feel & notice / Body Map</p><h1>${esc(tool.title)}</h1><p class="lead">${esc(tool.short)}</p><p class="privacy-note">Your answers stay in this browser unless you choose to save the map.</p></section><section id="body-mood-gate">${moodRatingMarkup({ id: "body-mood-before", outputId: "body-mood-before-value", buttonId: "body-mood-start", heading: "How are you feeling before you begin?", intro: "Slide to mark your overall mood. This is the existing starting check for the tool.", buttonText: "Open the Body Map" })}</section><div id="body-check-content" hidden></div><div class="tool-next row"><a class="chip" href="#tool/state-check">Body & State Check</a><a class="chip" href="#compass">Emotion Compass</a><a class="chip" href="#account/maps">My Maps</a></div></div>`;
  bindMoodRating(root, {
    id: "body-mood-before",
    outputId: "body-mood-before-value",
    buttonId: "body-mood-start",
    onSubmit: (moodBefore) => {
      root.querySelector("#body-mood-gate").hidden = true;
      const content = root.querySelector("#body-check-content");
      content.hidden = false;
      mountBodyCheck(content, moodBefore);
    },
  });

  function mountBodyCheck(content, moodBefore) {
    const state = {
      mode: null,
      view: "front",
      areas: [],
      activeArea: "",
      unclearLocation: false,
      sensations: [],
      sensationFamily: "",
      otherSensation: "",
      intensity: 2,
      afterIntensity: 2,
      movement: "",
      layer: "",
      side: "",
      onset: "",
      onsetContext: [],
      movementChange: "",
      postureChange: "",
      urges: [],
      possibilities: [],
      sensationConfidence: 60,
      causeConfidence: 20,
      experiment: "",
      experimentOutcome: "",
      experimentNote: "",
    };
    const locationAreas = {
      front: ["Head / face", "Jaw", "Throat", "Chest", "Stomach / abdomen", "Arms / hands", "Pelvis", "Legs / feet"],
      back: ["Back of head", "Neck", "Shoulders", "Upper back", "Lower back", "Arms / hands", "Pelvis", "Legs / feet"],
    };
    const sensationFamilies = {
      "Pressure / tension": ["Tight", "Tense", "Clenched", "Compressed", "Heavy", "Pressure"],
      Movement: ["Fluttering", "Shaking", "Trembling", "Pulsing", "Twitching", "Restless"],
      Temperature: ["Hot", "Warm", "Cold", "Chills", "Burning"],
      "Sensation change": ["Numb", "Tingling", "Pins and needles", "Buzzing", "Hypersensitive"],
      "Internal feeling": ["Empty", "Hollow", "Sinking", "Knotted", "Full", "Nauseous"],
      "Pain / discomfort": ["Aching", "Sharp", "Throbbing", "Sore", "Cramping", "Painful"],
    };
    const onsetOptions = ["Just now", "Minutes ago", "Earlier today", "Since waking", "A few days", "Longer", "Comes and goes", "Not sure"];
    const onsetContextOptions = ["Woke up", "Ate", "Caffeine", "Exercise", "Argument", "Stressful thought", "Social situation", "Work / study", "Screen time", "Changed position", "Illness", "Nothing obvious"];
    const possibilityOptions = ["Stress", "Exertion", "Caffeine", "Posture", "Illness", "Hunger", "Sensory load", "Anxiety", "Medication", "Something else", "No idea"];
    const movementOptions = ["Staying still", "Spreading", "Moving around", "Coming in waves", "Pulsing", "Getting stronger", "Fading", "Coming and going"];
    const bodyUrges = ["Tense", "Shrink", "Freeze", "Move", "Run", "Stretch", "Hide", "Curl up", "Reach out", "Push away", "Shake", "Cry", "Sleep", "Eat", "Be still", "No urge"];
    const intensityLabels = ["Barely there", "Noticeable", "Distracting", "Strong", "Overwhelming"];
    const stageNames = { locate: "Locate", describe: "Describe", characterise: "Characterise", details: "Tell me more", result: "Your body map", experiment: "Test one change", compare: "Compare", final: "What we learned" };
    const stageList = () => state.mode === "quick" ? ["locate", "describe", "characterise", "result", "experiment", "compare", "final"] : ["locate", "describe", "characterise", "details", "result", "experiment", "compare", "final"];
    const selectedLabel = (item, list) => list.includes(item) ? "selected" : "";
    const escList = (list) => list.map((item) => `<span class="body-map-tag">${esc(item)}</span>`).join("");
    const choiceButtons = (items, group, selected, labels = items) => items.map((item, index) => `<button type="button" class="body-choice ${selected === item ? "selected" : ""}" data-body-choice-group="${esc(group)}" data-body-choice="${esc(item)}"><span>${esc(labels[index] || item)}</span></button>`).join("");
    const multiButtons = (items, group, selected) => items.map((item) => `<button type="button" class="body-choice ${selected.includes(item) ? "selected" : ""}" data-body-multi-group="${esc(group)}" data-body-multi="${esc(item)}">${esc(item)}</button>`).join("");
    const progress = (key) => { const list = stageList(); const index = list.indexOf(key); return `<div class="state-scan-progress body-progress" aria-label="Body Map progress">${list.map((item, i) => `<span class="${i <= index ? "done" : ""} ${item === key ? "current" : ""}" title="${esc(stageNames[item])}"></span>`).join("")}<b>${index + 1} / ${list.length}</b></div>`; };
    const nav = (key, back = true) => { const list = stageList(); const index = list.indexOf(key); return `<div class="body-scan-nav">${back && index > 0 ? `<button type="button" class="button secondary" data-body-back="${esc(list[index - 1])}">Back</button>` : ""}${index < list.length - 1 ? `<button type="button" class="button" data-body-next="${esc(list[index + 1])}">Continue</button>` : ""}</div>`; };
    const renderShell = (key, inner) => {
      content.innerHTML = `<div class="state-scan-shell body-map-shell"><div class="state-scan-topline"><div><p class="eyebrow">Body Map</p><h2>${esc(stageNames[key])}</h2></div><span class="state-scan-time">${state.mode === "quick" ? "Quick map" : "Detailed map"}</span></div>${progress(key)}<section class="state-scan-card body-scan-card" data-body-stage="${esc(key)}">${inner}</section><p id="body-scan-status" class="interactive-status" aria-live="polite">Nothing is scored. Skip anything that does not fit.</p></div>`;
      content.querySelectorAll("[data-body-next], [data-body-back]").forEach((button) => button.addEventListener("click", () => renderStage(button.dataset.bodyNext || button.dataset.bodyBack)));
    };
    const renderStage = (key) => ({ locate: renderLocate, describe: renderDescribe, characterise: renderCharacterise, details: renderDetails, result: renderResult, experiment: renderExperiment, compare: renderCompare, final: renderFinal }[key]());

    function renderMode() {
      content.innerHTML = `<div class="state-scan-shell body-map-shell"><div class="state-scan-topline"><div><p class="eyebrow">Body Map</p><h2>What is your body doing?</h2><p class="state-scan-lead">Build a picture from simple observations. You do not need medical or psychological words.</p></div></div><div class="state-mode-grid"><button type="button" class="state-mode-card" data-body-mode="quick"><span>1–2 minutes</span><strong>Quick Map</strong><p>Locate it, describe it, and see a careful summary.</p></button><button type="button" class="state-mode-card" data-body-mode="deep"><span>3–5 minutes</span><strong>Detailed Map</strong><p>Add timing, movement, context, urges and possible contributors.</p></button></div><details class="state-why"><summary>What this tool is for</summary><p>It helps you notice the body before explaining it. A sensation can have physical, emotional, sensory, environmental or unknown contributors.</p></details><p class="interactive-status">Choose how much detail you want.</p></div>`;
      content.querySelectorAll("[data-body-mode]").forEach((button) => button.addEventListener("click", () => { state.mode = button.dataset.bodyMode; renderStage("locate"); }));
    }

    function renderLocate() {
      const areas = locationAreas[state.view];
      const areaButtons = areas.map((area) => `<button type="button" class="body-area-button ${selectedLabel(area, state.areas)} ${state.activeArea === area ? "active" : ""}" data-body-area="${esc(area)}"><span>${esc(area)}</span>${state.areas.includes(area) ? `<i aria-hidden="true">●</i>` : ""}</button>`).join("");
      renderShell("locate", `<p class="state-scan-question">Where do you notice something?</p><p class="state-scan-help">Tap one area or several. Select <b>Not sure where</b> if the signal is difficult to place.</p><div class="body-view-tabs"><button type="button" class="chip ${state.view === "front" ? "active" : ""}" data-body-view="front">Front</button><button type="button" class="chip ${state.view === "back" ? "active" : ""}" data-body-view="back">Back</button></div><div class="body-map-figure" role="group" aria-label="Choose body areas">${areaButtons}</div><div class="body-special-choices"><button type="button" class="body-special ${state.areas.includes("Whole body") ? "selected" : ""}" data-body-special="Whole body">Everywhere</button><button type="button" class="body-special ${state.unclearLocation ? "selected" : ""}" data-body-special="Not sure where">Not sure where</button></div><p class="body-selected-summary">${state.areas.length ? `Selected: ${escList(state.areas)}` : "Nothing selected yet"}</p>${nav("locate", false)}`);
      content.querySelectorAll("[data-body-view]").forEach((button) => button.addEventListener("click", () => { state.view = button.dataset.bodyView; renderLocate(); }));
      content.querySelectorAll("[data-body-area]").forEach((button) => button.addEventListener("click", () => { const area = button.dataset.bodyArea; state.areas = state.areas.includes(area) ? state.areas.filter((x) => x !== area) : [...state.areas.filter((x) => x !== "Whole body" && x !== "Not sure where"), area]; state.activeArea = area; state.unclearLocation = false; renderLocate(); }));
      content.querySelectorAll("[data-body-special]").forEach((button) => button.addEventListener("click", () => { const value = button.dataset.bodySpecial; if (value === "Whole body") { state.areas = state.areas.includes(value) ? [] : [value]; state.unclearLocation = false; } else { state.unclearLocation = !state.unclearLocation; state.areas = state.unclearLocation ? [value] : []; } state.activeArea = value; renderLocate(); }));
      const next = content.querySelector("[data-body-next]"); next.disabled = !state.areas.length; next.title = next.disabled ? "Choose an area or Not sure where" : "Continue";
    }

    function renderDescribe() {
      const families = Object.entries(sensationFamilies).map(([family, items]) => `<section class="body-sensation-family"><h3>${esc(family)}</h3><div class="body-choice-grid">${multiButtons(items, "sensation", state.sensations)}</div></section>`).join("");
      renderShell("describe", `<p class="state-scan-question">What does it feel like?</p><p class="state-scan-help">Choose ordinary sensory words. More than one can fit.</p>${families}<div class="body-choice-grid body-other-choices">${multiButtons(["Hard to describe"], "sensation", state.sensations)}</div><label class="state-text-label">Something else?<input id="body-other-sensation" value="${esc(state.otherSensation)}" placeholder="Use your own words"></label>${nav("describe")}`);
      content.querySelectorAll("[data-body-multi-group='sensation']").forEach((button) => button.addEventListener("click", () => { const item = button.dataset.bodyMulti; state.sensations = state.sensations.includes(item) ? state.sensations.filter((x) => x !== item) : [...state.sensations, item]; renderDescribe(); }));
      content.querySelector("#body-other-sensation").addEventListener("input", (event) => { state.otherSensation = event.target.value; });
    }

    function renderCharacterise() {
      renderShell("characterise", `<p class="state-scan-question">What else can you tell me?</p><p class="state-scan-help">Use the simple descriptions that fit. You can leave any part blank.</p><label class="body-range-label">How strong is it?<output id="body-intensity-value">${intensityLabels[state.intensity]}</output><input id="body-intensity" type="range" min="0" max="4" value="${state.intensity}"><span><i>Barely there</i><i>Overwhelming</i></span></label><div class="body-detail-block"><h3>What is it doing?</h3><div class="body-choice-grid">${choiceButtons(movementOptions, "movement", state.movement)}</div></div><div class="body-detail-block"><h3>Does it feel mostly…</h3><div class="body-choice-grid">${choiceButtons(["On the surface", "Inside", "Muscular", "In the joints", "Hard to place"], "layer", state.layer)}</div></div><div class="body-detail-block"><h3>Which side?</h3><div class="body-choice-grid">${choiceButtons(["Left", "Right", "Both sides", "Not applicable / not sure"], "side", state.side)}</div></div>${nav("characterise")}`);
      content.querySelector("#body-intensity").addEventListener("input", (event) => { state.intensity = Number(event.target.value); content.querySelector("#body-intensity-value").textContent = intensityLabels[state.intensity]; });
      content.querySelectorAll("[data-body-choice-group]").forEach((button) => button.addEventListener("click", () => { state[button.dataset.bodyChoiceGroup] = button.dataset.bodyChoice; renderCharacterise(); }));
    }

    function renderDetails() {
      renderShell("details", `<p class="state-scan-question">Tell me a little more</p><p class="state-scan-help">This part is optional detail, not a diagnosis.</p><div class="body-detail-block"><h3>When did you first notice it?</h3><div class="body-choice-grid">${choiceButtons(onsetOptions, "onset", state.onset)}</div></div><div class="body-detail-block"><h3>Did anything happen around then?</h3><div class="body-choice-grid">${multiButtons(onsetContextOptions, "onsetContext", state.onsetContext)}</div></div><div class="body-detail-block"><h3>What happens when you move?</h3><div class="body-choice-grid">${choiceButtons(["Gets better", "Gets worse", "No change", "Unsure"], "movementChange", state.movementChange)}</div></div><div class="body-detail-block"><h3>Does changing posture affect it?</h3><div class="body-choice-grid">${choiceButtons(["Gets better", "Gets worse", "No change", "Unsure"], "postureChange", state.postureChange)}</div></div><div class="body-detail-block"><h3>What does your body want to do?</h3><div class="body-choice-grid">${multiButtons(bodyUrges, "urges", state.urges)}</div></div><div class="body-detail-block"><h3>What could be contributing?</h3><p class="body-small-note">These are possibilities, not explanations.</p><div class="body-choice-grid">${multiButtons(possibilityOptions, "possibilities", state.possibilities)}</div></div><div class="body-confidence-grid"><label class="body-range-label">How sure are you about the sensation?<output id="body-sensation-confidence-value">${state.sensationConfidence}%</output><input id="body-sensation-confidence" type="range" min="0" max="100" step="10" value="${state.sensationConfidence}"></label><label class="body-range-label">How sure are you about the cause?<output id="body-cause-confidence-value">${state.causeConfidence}%</output><input id="body-cause-confidence" type="range" min="0" max="100" step="10" value="${state.causeConfidence}"></label></div>${nav("details")}`);
      content.querySelectorAll("[data-body-choice-group]").forEach((button) => button.addEventListener("click", () => { state[button.dataset.bodyChoiceGroup] = button.dataset.bodyChoice; renderDetails(); }));
      content.querySelectorAll("[data-body-multi-group]").forEach((button) => button.addEventListener("click", () => { const key = button.dataset.bodyMultiGroup; const item = button.dataset.bodyMulti; state[key] = state[key].includes(item) ? state[key].filter((x) => x !== item) : [...state[key], item]; renderDetails(); }));
      content.querySelector("#body-sensation-confidence").addEventListener("input", (event) => { state.sensationConfidence = Number(event.target.value); content.querySelector("#body-sensation-confidence-value").textContent = `${state.sensationConfidence}%`; });
      content.querySelector("#body-cause-confidence").addEventListener("input", (event) => { state.causeConfidence = Number(event.target.value); content.querySelector("#body-cause-confidence-value").textContent = `${state.causeConfidence}%`; });
    }

    function patternText() {
      const upper = state.areas.some((area) => /Head|Jaw|Throat|Chest|Shoulder|Neck|Back/.test(area));
      const spread = state.areas.length >= 3 || state.areas.includes("Whole body");
      if (state.unclearLocation) return "Your body signal is currently hard to localise. That is useful information too; you do not need to force a precise label.";
      if (spread) return "The sensations are spread across several areas rather than concentrated in one place. The map can show a pattern without explaining its cause.";
      if (upper) return "The sensations appear more concentrated in the upper body. That can accompany many different physical, emotional, sensory or situational states.";
      return "The sensations appear more localised. Location can help you describe the experience, but it does not identify what caused it.";
    }
    function sensationText() { return [...state.sensations, state.otherSensation].filter(Boolean).join(" · ") || "Not described yet"; }
    function renderResult() {
      const areas = state.areas.length ? state.areas : ["Not sure where"];
      const hypothesis = state.possibilities.length ? escList(state.possibilities) : `<span class="body-map-tag muted">No possibilities selected</span>`;
      renderShell("result", `<p class="state-scan-question">Here is the map you built.</p><div class="body-map-result"><div class="body-map-result-visual" aria-label="Selected body areas"><div class="body-map-result-core"><span>BODY</span><strong>${state.unclearLocation ? "?" : "●"}</strong></div>${areas.map((area) => `<span class="body-result-area">${esc(area)}</span>`).join("")}</div><div class="body-map-result-details"><section><span class="state-map-label">What you noticed</span><strong>${esc(sensationText())}</strong><p>${esc(areas.join(" · "))} · ${esc(intensityLabels[state.intensity])}${state.movement ? ` · ${esc(state.movement)}` : ""}</p></section><section><span class="state-map-label">What we know</span><p>${state.onset ? `First noticed: ${esc(state.onset)}. ` : ""}${state.layer ? `It feels ${esc(state.layer.toLowerCase())}. ` : ""}${state.movementChange ? `Movement: ${esc(state.movementChange.toLowerCase())}.` : ""}</p></section><section><span class="state-map-label">What we do not know yet</span><p>What is causing the sensation. These selected possibilities are not explanations.</p></section></div></div><div class="body-map-insight"><h3>One careful observation</h3><p>${esc(patternText())}</p></div><div class="body-possibility-panel"><h3>Possible contributors</h3><p>${hypothesis}</p><small>Body sensations can accompany physical states, emotions, environments, illness, fatigue, exertion and many other things.</small></div><div class="body-legend"><span><i class="legend-mark tension"></i>Tension / pressure</span><span><i class="legend-mark movement"></i>Movement / waves</span><span><i class="legend-mark temperature"></i>Temperature</span><span><i class="legend-mark change"></i>Numbness / tingling</span></div>${nav("result")}`);
    }

    function experimentOptions() {
      const options = [];
      if (state.sensations.some((item) => /Tight|Tense|Clenched|Compressed/.test(item)) || state.areas.some((item) => /Jaw|Shoulder|Neck/.test(item))) options.push("Unclench gently and drop your shoulders");
      if (state.movementChange || state.postureChange || state.layer === "Muscular") options.push("Change position or move gently");
      if (state.sensations.some((item) => /Fluttering|Pulsing|Shaking|Trembling/.test(item))) options.push("Breathe normally and notice whether the wave changes");
      options.push("Rest the area or lower one source of sensory demand", "Drink water or eat something ordinary if that fits", "Do nothing yet; observe it for a few minutes");
      return [...new Set(options)].slice(0, 5);
    }
    function renderExperiment() {
      const options = experimentOptions();
      renderShell("experiment", `<p class="state-scan-question">What could you test gently?</p><p class="state-scan-help">Choose one low-cost change. This is an observation, not a medical test.</p><div class="body-experiment-grid">${options.map((item) => `<button type="button" class="body-experiment-card ${state.experiment === item ? "selected" : ""}" data-body-experiment="${esc(item)}"><strong>${esc(item)}</strong><span>${state.experiment === item ? "Selected" : "Try this"}</span></button>`).join("")}</div>${state.experiment ? `<div class="body-experiment-callout"><p>Try it for a short while, if comfortable, then record what changed.</p><button type="button" class="button" data-body-start-experiment>I tried it — compare</button></div>` : ""}${nav("experiment")}`);
      content.querySelectorAll("[data-body-experiment]").forEach((button) => button.addEventListener("click", () => { state.experiment = button.dataset.bodyExperiment; renderExperiment(); }));
      content.querySelector("[data-body-start-experiment]")?.addEventListener("click", () => renderStage("compare"));
    }

    function renderCompare() {
      renderShell("compare", `<p class="state-scan-question">Did anything change?</p><p class="state-scan-help">A change does not prove a cause. No change is useful information too.</p><label class="body-range-label">How strong is it now?<output id="body-after-intensity-value">${intensityLabels[state.afterIntensity]}</output><input id="body-after-intensity" type="range" min="0" max="4" value="${state.afterIntensity}"><span><i>Barely there</i><i>Overwhelming</i></span></label><div class="body-choice-grid body-change-options">${choiceButtons(["Better", "Worse", "Unchanged", "Unsure"], "experimentOutcome", state.experimentOutcome)}</div><label class="state-text-label">What did you notice?<textarea id="body-experiment-note" rows="3" placeholder="For example: moving changed it, but the tightness remained.">${esc(state.experimentNote)}</textarea>${nav("compare")}`);
      content.querySelector("#body-after-intensity").addEventListener("input", (event) => { state.afterIntensity = Number(event.target.value); content.querySelector("#body-after-intensity-value").textContent = intensityLabels[state.afterIntensity]; });
      content.querySelectorAll("[data-body-choice-group='experimentOutcome']").forEach((button) => button.addEventListener("click", () => { state.experimentOutcome = button.dataset.bodyChoice; renderCompare(); }));
      content.querySelector("#body-experiment-note").addEventListener("input", (event) => { state.experimentNote = event.target.value; });
    }

    function renderFinal() {
      const delta = state.afterIntensity - state.intensity;
      const conclusion = delta < 0 ? "The sensation became less intense after the change. That suggests the tested condition may have been affecting it, but it does not prove a single cause." : delta > 0 ? "The sensation became stronger after the change. The test may not have suited this moment, or another factor may be changing at the same time." : "The sensation stayed about the same. It may need a different kind of attention, or more observation in context.";
      const entry = { title: "Body Check", tool: "body-check", answers: { ...state, moodBefore }, moodCheck: null };
      const text = () => `Body Check\n\nAreas: ${state.areas.join(", ") || "Not sure where"}\nSensation: ${sensationText()}\nIntensity before: ${intensityLabels[state.intensity]}\nWhat it is doing: ${state.movement || "—"}\nLayer: ${state.layer || "—"}\nWhen it started: ${state.onset || "—"}\nPossible contributors: ${state.possibilities.join(", ") || "—"}\nTested: ${state.experiment || "—"}\nOutcome: ${state.experimentOutcome || "—"}\nIntensity after: ${intensityLabels[state.afterIntensity]}`;
      renderShell("final", `<p class="state-scan-question">What did the body map teach you?</p><div class="body-before-after"><article><span>Before</span><strong>${esc(intensityLabels[state.intensity])}</strong><small>${esc(sensationText())}</small></article><div class="state-before-after-line" aria-hidden="true"></div><article><span>After</span><strong>${esc(intensityLabels[state.afterIntensity])}</strong><small>${esc(state.experimentOutcome || "Not rated")}</small></article></div><div class="body-map-insight"><h3>One careful conclusion</h3><p>${esc(conclusion)}</p><p>Notice the sensation before attaching an emotion or explanation to it. Clear sensation and uncertain cause can exist together.</p></div><div class="body-confidence-grid"><section><span class="state-map-label">Confidence in the sensation</span><strong>${state.sensationConfidence}%</strong><p>You may know exactly what you feel without knowing why.</p></section><section><span class="state-map-label">Confidence in the cause</span><strong>${state.causeConfidence}%</strong><p>Low cause confidence is not a failure; it is an honest result.</p></section></div><div class="row body-result-actions"><button type="button" class="button" id="body-save-map">Save to My Maps</button><button type="button" class="button secondary" id="body-download-map">Download map</button><button type="button" class="button secondary" id="body-copy-map">Copy text</button></div><p id="body-result-status" class="fine" role="status"></p><a class="button secondary" href="#compass">Explore the Emotion Compass</a>`);
      content.querySelector("#body-save-map").addEventListener("click", () => { try { saveMap(entry); content.querySelector("#body-result-status").textContent = "Saved on this device."; } catch { content.querySelector("#body-result-status").textContent = "This browser could not save the map."; } });
      content.querySelector("#body-download-map").addEventListener("click", () => downloadText("body-map.txt", text()));
      content.querySelector("#body-copy-map").addEventListener("click", async () => { try { await navigator.clipboard.writeText(text()); content.querySelector("#body-result-status").textContent = "Copied."; } catch { content.querySelector("#body-result-status").textContent = "Copy was blocked by this browser. Use Download instead."; } });
    }

    renderMode();
  }
}

function renderBodyCheck(root, tool) {
  root.innerHTML = `<div class="wrap tool-page body-check-page"><a class="back-link" href="#tools">← All tools</a><section class="tool-heading"><p class="eyebrow">Feel & notice / Body Map</p><h1>${esc(tool.title)}</h1><p class="lead">${esc(tool.short)}</p><p class="privacy-note">Your answers stay in this browser unless you choose to save the map.</p></section><section id="body-mood-gate">${moodRatingMarkup({ id: "body-mood-before", outputId: "body-mood-before-value", buttonId: "body-mood-start", heading: "How are you feeling before you begin?", intro: "Slide to mark your overall mood. This is the existing starting check for the tool.", buttonText: "Open the Body Map" })}</section><div id="body-check-content" hidden></div><div class="tool-next row"><a class="chip" href="#tool/state-check">Body & State Check</a><a class="chip" href="#compass">Emotion Compass</a><a class="chip" href="#account/maps">My Maps</a></div></div>`;
  bindMoodRating(root, {
    id: "body-mood-before",
    outputId: "body-mood-before-value",
    buttonId: "body-mood-start",
    onSubmit: (moodBefore) => {
      root.querySelector("#body-mood-gate").hidden = true;
      const content = root.querySelector("#body-check-content");
      content.hidden = false;
      mountBodyCheck(content, moodBefore);
    },
  });

  function mountBodyCheck(content, moodBefore) {
    const newMarker = (area) => ({
      area,
      sensations: [],
      otherSensation: "",
      intensity: 2,
      afterIntensity: 2,
      movement: "",
      layer: "",
      side: "",
      onset: "",
      onsetContext: [],
      movementChange: "",
      postureChange: "",
      urges: [],
      possibilities: [],
      sensationConfidence: 60,
      causeConfidence: 20,
      familiarity: "",
      baselineDifference: "",
      experiment: "",
      experimentOutcome: "",
      experimentNote: "",
    });
    const state = {
      mode: null,
      view: "front",
      markers: [],
      activeArea: "",
      unclearLocation: false,
    };
    const locationAreas = {
      front: ["Head / face", "Jaw", "Throat", "Chest", "Stomach / abdomen", "Arms / hands", "Pelvis", "Legs / feet"],
      back: ["Back of head", "Neck", "Shoulders", "Upper back", "Lower back", "Arms / hands", "Pelvis", "Legs / feet"],
    };
    const sensationFamilies = {
      "Pressure / tension": ["Tight", "Tense", "Clenched", "Compressed", "Heavy", "Pressure"],
      Movement: ["Fluttering", "Shaking", "Trembling", "Pulsing", "Twitching", "Restless"],
      Temperature: ["Hot", "Warm", "Cold", "Chills", "Burning"],
      "Sensation change": ["Numb", "Tingling", "Pins and needles", "Buzzing", "Hypersensitive"],
      "Internal feeling": ["Empty", "Hollow", "Sinking", "Knotted", "Full", "Nauseous"],
      "Pain / discomfort": ["Aching", "Sharp", "Throbbing", "Sore", "Cramping", "Painful"],
    };
    const onsetOptions = ["Just now", "Minutes ago", "Earlier today", "Since waking", "A few days", "Longer", "Comes and goes", "Not sure"];
    const onsetContextOptions = ["Woke up", "Ate", "Caffeine", "Exercise", "Argument", "Stressful thought", "Social situation", "Work / study", "Screen time", "Changed position", "Illness", "Nothing obvious"];
    const possibilityOptions = ["Stress", "Exertion", "Caffeine", "Posture", "Illness", "Hunger", "Sensory load", "Anxiety", "Medication", "Something else", "No idea"];
    const movementOptions = ["Staying still", "Spreading", "Moving around", "Coming in waves", "Pulsing", "Getting stronger", "Fading", "Coming and going"];
    const bodyUrges = ["Tense", "Shrink", "Freeze", "Move", "Run", "Stretch", "Hide", "Curl up", "Reach out", "Push away", "Shake", "Cry", "Sleep", "Eat", "Be still", "No urge"];
    const intensityLabels = ["Barely there", "Noticeable", "Distracting", "Strong", "Overwhelming"];
    const stageNames = { locate: "Find it", describe: "Show what you notice", characterise: "Stay with it", details: "See what changes it", result: "Your body map", experiment: "Try one gentle change", compare: "Notice what shifted", final: "What we learned" };
    const stageList = () => state.mode === "quick" ? ["locate", "describe", "characterise", "result", "experiment", "compare", "final"] : ["locate", "describe", "characterise", "details", "result", "experiment", "compare", "final"];
    const activeMarker = () => state.markers.find((marker) => marker.area === state.activeArea) || state.markers[0] || null;
    const ensureMarker = (area) => {
      let marker = state.markers.find((item) => item.area === area);
      if (!marker) {
        marker = newMarker(area);
        state.markers.push(marker);
      }
      state.activeArea = area;
      return marker;
    };
    const markerLabel = (marker) => [...marker.sensations, marker.otherSensation].filter(Boolean).join(" · ") || "Not described yet";
    const escList = (list) => list.map((item) => `<span class="body-map-tag">${esc(item)}</span>`).join("");
    const choiceButtons = (items, group, selected) => items.map((item) => `<button type="button" class="body-choice ${selected === item ? "selected" : ""}" data-body-choice-group="${esc(group)}" data-body-choice="${esc(item)}"><span>${esc(item)}</span></button>`).join("");
    const multiButtons = (items, group, selected) => items.map((item) => `<button type="button" class="body-choice ${selected.includes(item) ? "selected" : ""}" data-body-multi-group="${esc(group)}" data-body-multi="${esc(item)}">${esc(item)}</button>`).join("");
    const progress = (key) => {
      const actFor = { locate: "find", describe: "show", characterise: "show", details: "watch", result: "map", experiment: "watch", compare: "watch", final: "map" };
      const acts = [{ id: "find", label: "Find it" }, { id: "show", label: "Show it" }, { id: "watch", label: "Watch it" }, { id: "map", label: "Map it" }];
      const current = actFor[key];
      const currentIndex = acts.findIndex((act) => act.id === current);
      return `<div class="body-progress-acts" aria-label="Body Map stages">${acts.map((act, index) => `<span class="${index <= currentIndex ? "done" : ""} ${act.id === current ? "current" : ""}" title="${esc(act.label)}"><i></i>${esc(act.label)}</span>`).join("")}</div>`;
    };
    const nav = (key, back = true) => {
      const list = stageList();
      const index = list.indexOf(key);
      return `<div class="body-scan-nav">${back && index > 0 ? `<button type="button" class="button secondary" data-body-back="${esc(list[index - 1])}">Back</button>` : ""}${index < list.length - 1 ? `<button type="button" class="button" data-body-next="${esc(list[index + 1])}">Continue</button>` : ""}</div>`;
    };
    const renderShell = (key, inner) => {
      content.innerHTML = `<div class="state-scan-shell body-map-shell"><div class="state-scan-topline"><div><p class="eyebrow">Body Map</p><h2>${esc(stageNames[key])}</h2></div><span class="state-scan-time">${state.mode === "quick" ? "Quick map" : "Detailed map"}</span></div>${progress(key)}<section class="state-scan-card body-scan-card" data-body-stage="${esc(key)}">${inner}</section><p id="body-scan-status" class="interactive-status" aria-live="polite">Nothing is scored. Skip anything that does not fit.</p></div>`;
      content.querySelectorAll("[data-body-next], [data-body-back]").forEach((button) => button.addEventListener("click", () => renderStage(button.dataset.bodyNext || button.dataset.bodyBack)));
    };
    const renderStage = (key) => ({ locate: renderLocate, describe: renderDescribe, characterise: renderCharacterise, details: renderDetails, result: renderResult, experiment: renderExperiment, compare: renderCompare, final: renderFinal }[key]());

    const markerTone = (marker) => {
      const values = marker.sensations.join(" ").toLowerCase();
      if (/hot|warm|cold|chill|burn/.test(values)) return "tone-temperature";
      if (/flutter|shak|trembl|puls|twitch|restless/.test(values)) return "tone-motion";
      if (/numb|tingl|pins|buzz|hypersens/.test(values)) return "tone-change";
      return "tone-pressure";
    };
    const markerMotion = (marker) => {
      const value = marker.movement || "";
      if (value === "Spreading") return "movement-spreading";
      if (/waves|Pulsing/.test(value)) return "movement-waves";
      if (/Fading|Coming and going/.test(value)) return "movement-fading";
      if (value === "Getting stronger") return "movement-growing";
      return "";
    };
    const figureShapes = {
      base: `<circle cx="120" cy="34" r="22"></circle><rect x="108" y="52" width="24" height="23" rx="10"></rect><path d="M91 73 Q120 64 149 73 L158 177 Q150 196 120 199 Q90 196 82 177 Z"></path><path d="M86 174 Q120 190 154 174 L149 218 Q120 232 91 218 Z"></path><path d="M87 78 Q77 79 67 93 L51 170 Q48 181 57 184 Q65 186 69 177 L91 111 Z"></path><path d="M153 78 Q163 79 173 93 L189 170 Q192 181 183 184 Q175 186 171 177 L149 111 Z"></path><path d="M51 171 Q45 181 51 190 Q58 194 65 184 L69 176 Z"></path><path d="M189 171 Q195 181 189 190 Q182 194 175 184 L171 176 Z"></path><path d="M91 216 Q104 224 118 223 L113 362 Q106 373 91 364 L82 231 Z"></path><path d="M149 216 Q136 224 122 223 L127 362 Q134 373 149 364 L158 231 Z"></path><path d="M92 360 Q105 369 114 364 L110 468 Q103 477 91 470 L82 380 Z"></path><path d="M148 360 Q135 369 126 364 L130 468 Q137 477 149 470 L158 380 Z"></path><path d="M91 466 Q103 474 111 468 L108 486 Q89 493 72 485 Q71 476 91 466 Z"></path><path d="M149 466 Q137 474 129 468 L132 486 Q151 493 168 485 Q169 476 149 466 Z"></path>`,
      front: {
        "Head / face": `<circle cx="120" cy="34" r="22"></circle>`,
        Jaw: `<path d="M101 39 Q120 59 139 39 Q136 57 120 60 Q104 57 101 39 Z"></path>`,
        Throat: `<rect x="108" y="52" width="24" height="23" rx="10"></rect>`,
        Chest: `<path d="M91 73 Q120 64 149 73 L153 125 Q120 137 87 125 Z"></path>`,
        "Stomach / abdomen": `<path d="M87 124 Q120 137 153 124 L158 177 Q150 196 120 199 Q90 196 82 177 Z"></path>`,
        "Arms / hands": `<path d="M86 78 Q77 79 67 93 L51 170 Q48 181 57 184 Q65 186 69 177 L91 111 Z M153 78 Q163 79 173 93 L189 170 Q192 181 183 184 Q175 186 171 177 L149 111 Z M51 171 Q45 181 51 190 Q58 194 65 184 L69 176 Z M189 171 Q195 181 189 190 Q182 194 175 184 L171 176 Z"></path>`,
        Pelvis: `<path d="M86 174 Q120 190 154 174 L149 218 Q120 232 91 218 Z"></path>`,
        "Legs / feet": `<path d="M91 216 Q104 224 118 223 L113 362 Q106 373 91 364 L82 231 Z M149 216 Q136 224 122 223 L127 362 Q134 373 149 364 L158 231 Z M92 360 Q105 369 114 364 L110 468 Q103 477 91 470 L82 380 Z M148 360 Q135 369 126 364 L130 468 Q137 477 149 470 L158 380 Z M91 466 Q103 474 111 468 L108 486 Q89 493 72 485 Q71 476 91 466 Z M149 466 Q137 474 129 468 L132 486 Q151 493 168 485 Q169 476 149 466 Z"></path>`,
      },
      back: {
        "Back of head": `<circle cx="120" cy="34" r="22"></circle>`,
        Neck: `<rect x="108" y="52" width="24" height="23" rx="10"></rect>`,
        Shoulders: `<path d="M91 73 Q120 64 149 73 L158 104 Q120 119 82 104 Z"></path>`,
        "Upper back": `<path d="M87 103 Q120 118 153 103 L154 145 Q120 157 86 145 Z"></path>`,
        "Lower back": `<path d="M86 144 Q120 157 154 144 L158 177 Q150 196 120 199 Q90 196 82 177 Z"></path>`,
        "Arms / hands": `<path d="M86 78 Q77 79 67 93 L51 170 Q48 181 57 184 Q65 186 69 177 L91 111 Z M153 78 Q163 79 173 93 L189 170 Q192 181 183 184 Q175 186 171 177 L149 111 Z M51 171 Q45 181 51 190 Q58 194 65 184 L69 176 Z M189 171 Q195 181 189 190 Q182 194 175 184 L171 176 Z"></path>`,
        Pelvis: `<path d="M86 174 Q120 190 154 174 L149 218 Q120 232 91 218 Z"></path>`,
        "Legs / feet": `<path d="M91 216 Q104 224 118 223 L113 362 Q106 373 91 364 L82 231 Z M149 216 Q136 224 122 223 L127 362 Q134 373 149 364 L158 231 Z M92 360 Q105 369 114 364 L110 468 Q103 477 91 470 L82 380 Z M148 360 Q135 369 126 364 L130 468 Q137 477 149 470 L158 380 Z M91 466 Q103 474 111 468 L108 486 Q89 493 72 485 Q71 476 91 466 Z M149 466 Q137 474 129 468 L132 486 Q151 493 168 485 Q169 476 149 466 Z"></path>`,
      },
    };
    const renderBodyFigure = (view = state.view, interactive = false) => {
      const zones = locationAreas[view].map((area) => {
        const marker = state.markers.find((item) => item.area === area);
        const classes = ["body-svg-zone", marker ? "selected" : "", marker && marker.area === state.activeArea ? "active" : "", marker ? markerTone(marker) : "", marker ? `intensity-${marker.intensity}` : "", marker ? markerMotion(marker) : ""].filter(Boolean).join(" ");
        const attrs = interactive ? `data-body-region="${esc(area)}" tabindex="0" role="button" aria-label="${esc(area)}${marker ? ", selected" : ""}"` : "";
        return `<g class="${classes}" ${attrs}>${figureShapes[view][area]}</g>`;
      }).join("");
      return `<div class="body-figure-canvas ${interactive ? "interactive" : ""}"><svg class="body-silhouette" viewBox="0 0 240 520" role="img" aria-label="${esc(view === "front" ? "Front body silhouette" : "Back body silhouette")}"><g class="body-svg-base">${figureShapes.base}</g>${zones}<text class="body-figure-view-label" x="120" y="515" text-anchor="middle">${esc(view === "front" ? "FRONT" : "BACK")}</text></svg></div>`;
    };
    const renderMode = () => {
      content.innerHTML = `<div class="state-scan-shell body-map-shell"><div class="state-scan-topline"><div><p class="eyebrow">Body Map</p><h2>What is your body doing?</h2><p class="state-scan-lead">Build a picture from direct sensations and locations. You do not need medical or psychological words.</p></div></div><div class="state-mode-grid"><button type="button" class="state-mode-card" data-body-mode="quick"><span>1–2 minutes</span><strong>Quick Map</strong><p>Locate it, describe it, and see a careful summary.</p></button><button type="button" class="state-mode-card" data-body-mode="deep"><span>3–5 minutes</span><strong>Detailed Map</strong><p>Add timing, movement, context, urges and possible contributors.</p></button></div><details class="state-why"><summary>What this tool is for</summary><p>It helps you notice the body before explaining it. A sensation can have physical, emotional, sensory, environmental or unknown contributors.</p></details><p class="interactive-status">Choose how much detail you want.</p></div>`;
      content.querySelectorAll("[data-body-mode]").forEach((button) => button.addEventListener("click", () => { state.mode = button.dataset.bodyMode; renderStage("locate"); }));
    };
    const selectArea = (area) => {
      const alreadySelected = state.markers.some((marker) => marker.area === area);
      if (alreadySelected) {
        state.markers = state.markers.filter((marker) => marker.area !== area);
        state.activeArea = state.markers[0]?.area || "";
      } else {
        ensureMarker(area);
      }
      state.unclearLocation = false;
      renderLocate();
    };
    const selectSpecial = (value) => {
      if (value === "Whole body") {
        if (state.markers.some((marker) => marker.area === value)) state.markers = state.markers.filter((marker) => marker.area !== value);
        else { state.markers = [newMarker(value)]; state.activeArea = value; }
        state.unclearLocation = false;
      } else {
        state.unclearLocation = !state.unclearLocation;
        state.markers = state.unclearLocation ? [newMarker(value)] : state.markers.filter((marker) => marker.area !== value);
        state.activeArea = value;
      }
      renderLocate();
    };
    function renderLocate() {
      const areas = locationAreas[state.view];
      const areaButtons = areas.map((area) => `<button type="button" class="body-area-button ${state.markers.some((marker) => marker.area === area) ? "selected" : ""} ${state.activeArea === area ? "active" : ""}" data-body-area="${esc(area)}"><span>${esc(area)}</span>${state.markers.some((marker) => marker.area === area) ? `<i aria-hidden="true">●</i>` : ""}</button>`).join("");
      const selected = state.markers.map((marker) => `<span class="body-map-tag ${marker.area === state.activeArea ? "active" : ""}">${esc(marker.area)}${marker.area !== "Whole body" && marker.area !== "Not sure where" ? ` <button type="button" data-body-remove-area="${esc(marker.area)}" aria-label="Remove ${esc(marker.area)}">×</button>` : ""}</span>`).join("");
      renderShell("locate", `<p class="state-scan-question">Where do you notice something?</p><p class="state-scan-help">Tap the body itself, or use the labelled list below. You can map more than one place; each place keeps its own sensations.</p><div class="body-view-tabs"><button type="button" class="chip ${state.view === "front" ? "active" : ""}" data-body-view="front">Front</button><button type="button" class="chip ${state.view === "back" ? "active" : ""}" data-body-view="back">Back</button></div><div class="body-map-layout"><div class="body-map-figure-wrap"><div class="body-figure-instruction">Tap a body area to mark it</div>${renderBodyFigure(state.view, true)}</div><div class="body-area-fallback"><p class="body-fallback-label">Accessible area list</p><div class="body-area-list">${areaButtons}</div></div></div><div class="body-special-choices"><button type="button" class="body-special ${state.markers.some((marker) => marker.area === "Whole body") ? "selected" : ""}" data-body-special="Whole body">Everywhere</button><button type="button" class="body-special ${state.unclearLocation ? "selected" : ""}" data-body-special="Not sure where">Not sure where</button></div><p class="body-selected-summary">${selected || "Nothing selected yet"}</p>${nav("locate", false)}`);
      content.querySelectorAll("[data-body-view]").forEach((button) => button.addEventListener("click", () => { state.view = button.dataset.bodyView; renderLocate(); }));
      content.querySelectorAll("[data-body-region], [data-body-area]").forEach((button) => {
        const choose = () => selectArea(button.dataset.bodyRegion || button.dataset.bodyArea);
        button.addEventListener("click", choose);
        button.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); choose(); } });
      });
      content.querySelectorAll("[data-body-special]").forEach((button) => button.addEventListener("click", () => selectSpecial(button.dataset.bodySpecial)));
      content.querySelectorAll("[data-body-remove-area]").forEach((button) => button.addEventListener("click", (event) => { event.stopPropagation(); state.markers = state.markers.filter((marker) => marker.area !== button.dataset.bodyRemoveArea); state.activeArea = state.markers[0]?.area || ""; state.unclearLocation = false; renderLocate(); }));
      const next = content.querySelector("[data-body-next]");
      next.disabled = !state.markers.length;
      next.title = next.disabled ? "Choose an area or Not sure where" : "Continue";
      next.addEventListener("click", () => { if (!state.activeArea && state.markers[0]) state.activeArea = state.markers[0].area; });
    }
    function renderDescribe() {
      const marker = activeMarker();
      if (!marker) return renderLocate();
      const families = Object.entries(sensationFamilies).map(([family, items]) => `<details class="body-sensation-family"><summary>${esc(family)}<span>Tap to choose words</span></summary><div class="body-choice-grid">${multiButtons(items, "sensation", marker.sensations)}</div></details>`).join("");
      renderShell("describe", `<p class="state-scan-question">What does ${esc(marker.area.toLowerCase())} feel like?</p><p class="state-scan-help">Start with the family that fits. The specific words stay tucked away until you ask for them.</p><div class="body-active-location"><span>Mapping</span><strong>${esc(marker.area)}</strong><button type="button" class="chip" data-body-return-locate>Change area</button></div>${families}<div class="body-choice-grid body-other-choices">${multiButtons(["Hard to describe"], "sensation", marker.sensations)}</div><label class="state-text-label">Something else?<input id="body-other-sensation" value="${esc(marker.otherSensation)}" placeholder="Use your own words"></label>${nav("describe")}`);
      content.querySelectorAll("[data-body-multi-group='sensation']").forEach((button) => button.addEventListener("click", () => { const item = button.dataset.bodyMulti; marker.sensations = marker.sensations.includes(item) ? marker.sensations.filter((value) => value !== item) : [...marker.sensations, item]; renderDescribe(); }));
      content.querySelector("#body-other-sensation").addEventListener("input", (event) => { marker.otherSensation = event.target.value; });
      content.querySelector("[data-body-return-locate]").addEventListener("click", () => renderStage("locate"));
    }
    function renderCharacterise() {
      const marker = activeMarker();
      if (!marker) return renderLocate();
      const sideAreas = /Arm|hand|Leg|foot|Shoulder|Jaw|Pelvis|back|Neck/i.test(marker.area);
      renderShell("characterise", `<p class="state-scan-question">Stay with what you can notice.</p><p class="state-scan-help">Intensity belongs to this mapped area, so the visual strengthens as you move the slider.</p><div class="body-inline-map" data-body-preview>${renderBodyFigure(state.view, false)}</div><label class="body-range-label">How strong is it here?<output id="body-intensity-value">${intensityLabels[marker.intensity]}</output><input id="body-intensity" type="range" min="0" max="4" value="${marker.intensity}"><span><i>Barely there</i><i>Overwhelming</i></span></label><div class="body-detail-block"><h3>What is it doing?</h3><div class="body-choice-grid">${choiceButtons(movementOptions, "movement", marker.movement)}</div></div><div class="body-detail-block"><h3>Where does it seem to sit?</h3><div class="body-choice-grid">${choiceButtons(["On the surface", "Just underneath", "Deep inside", "Around muscles / movement", "Around a joint", "Hard to place"], "layer", marker.layer)}</div></div>${sideAreas ? `<div class="body-detail-block"><h3>Which side, if any?</h3><div class="body-choice-grid">${choiceButtons(["Left", "Right", "Both sides", "Not sure"], "side", marker.side)}</div></div>` : ""}${nav("characterise")}`);
      content.querySelector("#body-intensity").addEventListener("input", (event) => { marker.intensity = Number(event.target.value); content.querySelector("#body-intensity-value").textContent = intensityLabels[marker.intensity]; content.querySelector("[data-body-preview]").innerHTML = renderBodyFigure(state.view, false); });
      content.querySelectorAll("[data-body-choice-group]").forEach((button) => button.addEventListener("click", () => { marker[button.dataset.bodyChoiceGroup] = button.dataset.bodyChoice; renderCharacterise(); }));
    }
    function renderDetails() {
      const marker = activeMarker();
      if (!marker) return renderLocate();
      renderShell("details", `<p class="state-scan-question">Let’s see what changes it.</p><p class="state-scan-help">This is optional context, not a medical intake. You can leave anything blank.</p><div class="body-detail-block"><h3>When did you first notice it?</h3><div class="body-choice-grid">${choiceButtons(onsetOptions, "onset", marker.onset)}</div></div><div class="body-detail-block"><h3>What else was happening around same time?</h3><p class="body-small-note">These may or may not be related.</p><div class="body-choice-grid">${multiButtons(onsetContextOptions, "onsetContext", marker.onsetContext)}</div></div><div class="body-detail-block"><h3>What changes it when you move?</h3><div class="body-choice-grid">${choiceButtons(["Gets better", "Gets worse", "No change", "Unsure"], "movementChange", marker.movementChange)}</div></div><div class="body-detail-block"><h3>Does changing posture affect it?</h3><div class="body-choice-grid">${choiceButtons(["Gets better", "Gets worse", "No change", "Unsure"], "postureChange", marker.postureChange)}</div></div><div class="body-detail-block"><h3>What does your body want to do?</h3><div class="body-choice-grid">${multiButtons(bodyUrges, "urges", marker.urges)}</div></div><div class="body-detail-block"><h3>Has this happened before?</h3><div class="body-choice-grid">${choiceButtons(["Yes, often", "A few times", "No / unusual", "Not sure"], "familiarity", marker.familiarity)}</div></div><div class="body-detail-block"><h3>Compared with your usual baseline?</h3><div class="body-choice-grid">${choiceButtons(["Pretty normal", "A little different", "Quite different", "Very unusual"], "baselineDifference", marker.baselineDifference)}</div></div><div class="body-confidence-grid"><label class="body-range-label">How sure are you about the sensation?<output id="body-sensation-confidence-value">${marker.sensationConfidence}%</output><input id="body-sensation-confidence" type="range" min="0" max="100" step="10" value="${marker.sensationConfidence}"></label><label class="body-range-label">How sure are you about what it means?<output id="body-cause-confidence-value">${marker.causeConfidence}%</output><input id="body-cause-confidence" type="range" min="0" max="100" step="10" value="${marker.causeConfidence}"></label></div><div class="body-detail-block"><h3>Possibilities to keep in view</h3><p class="body-small-note">These are possibilities, not explanations. You can skip this.</p><div class="body-choice-grid">${multiButtons(possibilityOptions, "possibilities", marker.possibilities)}</div></div>${nav("details")}`);
      content.querySelectorAll("[data-body-choice-group]").forEach((button) => button.addEventListener("click", () => { marker[button.dataset.bodyChoiceGroup] = button.dataset.bodyChoice; renderDetails(); }));
      content.querySelectorAll("[data-body-multi-group]").forEach((button) => button.addEventListener("click", () => { const key = button.dataset.bodyMultiGroup; const item = button.dataset.bodyMulti; marker[key] = marker[key].includes(item) ? marker[key].filter((value) => value !== item) : [...marker[key], item]; renderDetails(); }));
      content.querySelector("#body-sensation-confidence").addEventListener("input", (event) => { marker.sensationConfidence = Number(event.target.value); content.querySelector("#body-sensation-confidence-value").textContent = `${marker.sensationConfidence}%`; });
      content.querySelector("#body-cause-confidence").addEventListener("input", (event) => { marker.causeConfidence = Number(event.target.value); content.querySelector("#body-cause-confidence-value").textContent = `${marker.causeConfidence}%`; });
    }
    const allMarkers = () => state.markers.filter((marker) => marker.area !== "Not sure where");
    const patternText = () => {
      const markers = allMarkers();
      if (state.unclearLocation || !markers.length) return "The signal is hard to place right now. That is useful information too; you do not need to force a precise label.";
      const locations = markers.map((marker) => marker.area.toLowerCase()).join(", ");
      const sensations = [...new Set(markers.flatMap((marker) => marker.sensations))].slice(0, 4).join(", ");
      const changes = [...new Set(markers.map((marker) => marker.movementChange).filter(Boolean))].join(" / ");
      return `You mapped ${locations}${sensations ? ` with ${sensations.toLowerCase()}` : ""}${changes ? `; movement ${changes.toLowerCase()}` : ""}. This is a description of the pattern, not an explanation of its cause.`;
    };
    const safetyFlags = () => {
      const flags = [];
      state.markers.forEach((marker) => {
        const words = marker.sensations.join(" ").toLowerCase();
        const pain = /pain|aching|sharp|throbb|cramp|pressure|tight/.test(words);
        const altered = /burn|numb|tingl|pins|weak/.test(words);
        const chest = /chest|jaw|throat|upper back/.test(marker.area.toLowerCase());
        const exertion = marker.onsetContext.includes("Exercise") || marker.possibilities.includes("Exertion");
        const spreading = marker.movement === "Spreading";
        if ((chest && (pain || altered)) || (pain && exertion) || (altered && spreading)) flags.push(marker);
      });
      return flags;
    };
    const contextLines = (marker) => [marker.onset && `First noticed ${marker.onset.toLowerCase()}`, marker.onsetContext.length && `around ${marker.onsetContext.join(", ").toLowerCase()}`, marker.movement && `it is ${marker.movement.toLowerCase()}`, marker.movementChange && `movement: ${marker.movementChange.toLowerCase()}`, marker.postureChange && `posture: ${marker.postureChange.toLowerCase()}`, marker.urges.length && `urge to ${marker.urges.join(", ").toLowerCase()}`].filter(Boolean).join(" · ");
    const markerCard = (marker) => `<article class="body-marker-card"><div><span class="state-map-label">${esc(marker.area)}</span><strong>${esc(markerLabel(marker))}</strong><p>${esc(intensityLabels[marker.intensity])}${marker.movement ? ` · ${esc(marker.movement)}` : ""}${marker.layer ? ` · ${esc(marker.layer.toLowerCase())}` : ""}</p></div><button type="button" class="chip" data-body-edit-area="${esc(marker.area)}">Edit</button></article>`;
    function renderResult() {
      const markers = state.markers.length ? state.markers : [newMarker("Not sure where")];
      const flags = safetyFlags();
      const possibilityMarkers = markers.filter((marker) => marker.possibilities.length);
      renderShell("result", `<p class="state-scan-question">Here is the map you built.</p><div class="body-map-result"><div class="body-map-result-visual"><div class="body-result-view-tabs"><button type="button" class="chip ${state.view === "front" ? "active" : ""}" data-body-view="front">Front</button><button type="button" class="chip ${state.view === "back" ? "active" : ""}" data-body-view="back">Back</button></div>${renderBodyFigure(state.view, false)}<p class="body-figure-key">Marked areas glow with their own intensity and texture.</p></div><div class="body-map-result-details"><section><span class="state-map-label">Observation</span><strong>${esc(patternText())}</strong><p>Each location below keeps its own record, so different parts of the body can feel different at the same time.</p></section>${markers.map(markerCard).join("")}</div></div>${flags.length ? `<aside class="body-safety-notice"><strong>This isn’t something this body-mapping tool should try to interpret.</strong><p>Because you marked ${esc(flags.map((marker) => marker.area).join(" and "))} with a combination that can need medical attention, pause here. If it is sudden, severe, worsening, or comes with trouble breathing, fainting, new weakness, or confusion, contact local emergency services now. Otherwise, consider prompt medical or urgent-care advice.</p></aside>` : ""}<div class="body-map-sections"><section class="body-map-section observation"><h3>Observation</h3><p>${esc(patternText())}</p></section><section class="body-map-section context"><h3>Context</h3>${markers.map((marker) => `<p><b>${esc(marker.area)}:</b> ${esc(contextLines(marker) || "No extra context added yet.")}</p>`).join("")}</section>${possibilityMarkers.length ? `<section class="body-map-section possibilities"><h3>Possibilities to keep in view</h3>${possibilityMarkers.map((marker) => `<p><b>${esc(marker.area)}:</b> ${esc(marker.possibilities.join(", "))}</p>`).join("")}<small>These are prompts for noticing, not explanations or diagnoses.</small></section>` : ""}<section class="body-map-section unknown"><h3>Unknown</h3><p>What is causing a sensation cannot be decided by this map. You can know where and how something feels while keeping the cause open.</p></section></div><div class="body-result-actions"><button type="button" class="button secondary" data-body-return-locate>Map another area</button></div>${nav("result")}`);
      content.querySelectorAll("[data-body-view]").forEach((button) => button.addEventListener("click", () => { state.view = button.dataset.bodyView; renderResult(); }));
      content.querySelectorAll("[data-body-edit-area]").forEach((button) => button.addEventListener("click", () => { state.activeArea = button.dataset.bodyEditArea; renderStage("describe"); }));
      content.querySelector("[data-body-return-locate]").addEventListener("click", () => renderStage("locate"));
    }
    const experimentOptions = () => {
      const marker = activeMarker();
      if (!marker) return [];
      const options = [];
      if (marker.sensations.some((item) => /Tight|Tense|Clenched|Compressed/.test(item)) || /Jaw|Shoulder|Neck/.test(marker.area)) options.push("Unclench gently and drop your shoulders");
      if (marker.movementChange || marker.postureChange || /Muscles|joint/i.test(marker.layer)) options.push("Change position or move gently");
      if (marker.sensations.some((item) => /Fluttering|Pulsing|Shaking|Trembling/.test(item))) options.push("Breathe normally and notice whether the wave changes");
      options.push("Rest the area or lower one source of sensory demand", "Drink water or eat something ordinary if that fits", "Do nothing yet; observe it for a few minutes");
      return [...new Set(options)].slice(0, 5);
    };
    function renderExperiment() {
      const marker = activeMarker();
      if (!marker) return renderResult();
      const options = experimentOptions();
      renderShell("experiment", `<p class="state-scan-question">What could you test gently?</p><p class="state-scan-help">Choose one low-cost change. This is an observation, not a medical test.</p><div class="body-active-location"><span>Testing</span><strong>${esc(marker.area)}</strong></div><div class="body-experiment-grid">${options.map((item) => `<button type="button" class="body-experiment-card ${marker.experiment === item ? "selected" : ""}" data-body-experiment="${esc(item)}"><strong>${esc(item)}</strong><span>${marker.experiment === item ? "Selected" : "Try this"}</span></button>`).join("")}</div>${marker.experiment ? `<div class="body-experiment-callout"><p>Try it for a short while, if comfortable, then record what changed.</p><button type="button" class="button" data-body-start-experiment>I tried it — compare</button></div>` : ""}${nav("experiment")}`);
      content.querySelectorAll("[data-body-experiment]").forEach((button) => button.addEventListener("click", () => { marker.experiment = button.dataset.bodyExperiment; renderExperiment(); }));
      content.querySelector("[data-body-start-experiment]")?.addEventListener("click", () => renderStage("compare"));
    }
    function renderCompare() {
      const marker = activeMarker();
      if (!marker) return renderResult();
      renderShell("compare", `<p class="state-scan-question">Did anything change?</p><p class="state-scan-help">A change does not prove a cause. No change is useful information too.</p><label class="body-range-label">How strong is ${esc(marker.area.toLowerCase())} now?<output id="body-after-intensity-value">${intensityLabels[marker.afterIntensity]}</output><input id="body-after-intensity" type="range" min="0" max="4" value="${marker.afterIntensity}"><span><i>Barely there</i><i>Overwhelming</i></span></label><div class="body-choice-grid body-change-options">${choiceButtons(["Better", "Worse", "Unchanged", "Unsure"], "experimentOutcome", marker.experimentOutcome)}</div><label class="state-text-label">What did you notice?<textarea id="body-experiment-note" rows="3" placeholder="For example: moving changed it, but the tightness remained.">${esc(marker.experimentNote)}</textarea>${nav("compare")}`);
      content.querySelector("#body-after-intensity").addEventListener("input", (event) => { marker.afterIntensity = Number(event.target.value); content.querySelector("#body-after-intensity-value").textContent = intensityLabels[marker.afterIntensity]; });
      content.querySelectorAll("[data-body-choice-group='experimentOutcome']").forEach((button) => button.addEventListener("click", () => { marker.experimentOutcome = button.dataset.bodyChoice; renderCompare(); }));
      content.querySelector("#body-experiment-note").addEventListener("input", (event) => { marker.experimentNote = event.target.value; });
    }
    function renderFinal() {
      const marker = activeMarker() || newMarker("Not sure where");
      const delta = marker.afterIntensity - marker.intensity;
      const conclusion = delta < 0 ? "The mapped area became less intense after the change. That suggests the tested condition may have been affecting it, but it does not prove a single cause." : delta > 0 ? "The mapped area became stronger after the change. The test may not have suited this moment, or another factor may be changing at the same time." : "The mapped area stayed about the same. That is useful information, not a failed result.";
      const entry = { title: "Body Check", tool: "body-check", answers: { ...state, moodBefore }, moodCheck: null };
      const text = () => `Body Check\n\n${state.markers.map((item) => `${item.area}: ${markerLabel(item)}\nIntensity: ${intensityLabels[item.intensity]}\nWhat it is doing: ${item.movement || "—"}\nWhere it sits: ${item.layer || "—"}\nContext: ${contextLines(item) || "—"}\nPossibilities: ${item.possibilities.join(", ") || "—"}`).join("\n\n")}\n\nTested: ${marker.experiment || "—"}\nOutcome: ${marker.experimentOutcome || "—"}\nIntensity after: ${intensityLabels[marker.afterIntensity]}`;
      renderShell("final", `<p class="state-scan-question">What did the body map teach you?</p><div class="body-final-map">${renderBodyFigure(state.view, false)}</div><div class="body-before-after"><article><span>Before · ${esc(marker.area)}</span><strong>${esc(intensityLabels[marker.intensity])}</strong><small>${esc(markerLabel(marker))}</small></article><div class="state-before-after-line" aria-hidden="true"></div><article><span>After</span><strong>${esc(intensityLabels[marker.afterIntensity])}</strong><small>${esc(marker.experimentOutcome || "Not rated")}</small></article></div><div class="body-map-insight"><h3>One careful conclusion</h3><p>${esc(conclusion)}</p><p>Notice the sensation before attaching an emotion or explanation to it. Clear sensation and uncertain cause can exist together.</p></div><div class="body-marker-summary"><h3>Mapped areas</h3>${state.markers.map(markerCard).join("")}</div><div class="body-confidence-grid"><section><span class="state-map-label">Confidence in the sensation</span><strong>${state.markers.length ? Math.round(state.markers.reduce((sum, item) => sum + item.sensationConfidence, 0) / state.markers.length) : 0}%</strong><p>You may know exactly what you feel without knowing why.</p></section><section><span class="state-map-label">Confidence in what it means</span><strong>${state.markers.length ? Math.round(state.markers.reduce((sum, item) => sum + item.causeConfidence, 0) / state.markers.length) : 0}%</strong><p>Keeping the cause open is an honest result.</p></section></div><div class="row body-result-actions"><button type="button" class="button" id="body-save-map">Save to My Maps</button><button type="button" class="button secondary" id="body-download-map">Download map</button><button type="button" class="button secondary" id="body-copy-map">Copy text</button></div><p id="body-result-status" class="fine" role="status"></p><a class="button secondary" href="#compass">Explore the Emotion Compass</a>`);
      content.querySelector("#body-save-map").addEventListener("click", () => { try { saveMap(entry); content.querySelector("#body-result-status").textContent = "Saved on this device."; } catch { content.querySelector("#body-result-status").textContent = "This browser could not save the map."; } });
      content.querySelector("#body-download-map").addEventListener("click", () => downloadText("body-map.txt", text()));
      content.querySelector("#body-copy-map").addEventListener("click", async () => { try { await navigator.clipboard.writeText(text()); content.querySelector("#body-result-status").textContent = "Copied."; } catch { content.querySelector("#body-result-status").textContent = "Copy was blocked by this browser. Use Download instead."; } });
      content.querySelectorAll("[data-body-edit-area]").forEach((button) => button.addEventListener("click", () => { state.activeArea = button.dataset.bodyEditArea; renderStage("describe"); }));
    }
    renderMode();
  }
}

function renderStateCheck(root, tool) {
  root.innerHTML = `<div class="wrap tool-page state-check-page"><a class="back-link" href="#tools">← All tools</a><section class="tool-heading"><p class="eyebrow">Feel & notice / State Scan</p><h1>${esc(tool.title)}</h1><p class="lead">${esc(tool.short)}</p><p class="privacy-note">Your answers stay in this browser unless you choose to save the map.</p></section><section id="state-mood-gate">${moodRatingMarkup({ id: "state-mood-before", outputId: "state-mood-before-value", buttonId: "state-mood-start", heading: "How are you feeling before you begin?", intro: "Slide to mark your overall mood. This is the existing starting check for the tool.", buttonText: "Open the State Scan" })}</section><div id="state-scan-content" hidden></div><div class="tool-next row"><a class="chip" href="#compass">Emotion Compass</a><a class="chip" href="#tools">Choose another tool</a><a class="chip" href="#account/maps">My Maps</a></div></div>`;
  bindMoodRating(root, {
    id: "state-mood-before",
    outputId: "state-mood-before-value",
    buttonId: "state-mood-start",
    onSubmit: (moodBefore) => {
      root.querySelector("#state-mood-gate").hidden = true;
      const content = root.querySelector("#state-scan-content");
      content.hidden = false;
      mountStateScan(content, moodBefore);
    },
  });

  function mountStateScan(content, moodBefore) {
    const state = {
      mode: null,
      energy: null,
      activation: null,
      intensity: 5,
      body: {},
      senses: { Sound: 0, Light: 0, People: 0, Activity: 0, Temperature: 0, "Touch / clothing": 0, Space: 0 },
      contexts: [],
      contextOther: "",
      needs: [],
      interpretation: "",
      confidence: 60,
      direction: "",
      experiment: "",
      afterIntensity: 5,
      afterConfidence: 60,
      changed: "",
    };
    const bodyOptions = ["Food", "Water", "Sleep", "Bathroom", "Temperature", "Pain / illness", "Movement", "Rest", "Medication / health routine"];
    const contextOptions = ["Poor sleep", "Caffeine / stimulants", "Alcohol / substances", "Medication change", "Haven’t eaten normally", "Illness", "Hormonal / menstrual changes", "Long day", "Lots of social contact", "Too little social contact", "Argument / conflict", "Travel / unfamiliar place", "Deadline / pressure", "Long screen time", "Something happened earlier", "Can’t identify anything"];
    const needGroups = {
      "Body": ["Food", "Water", "Rest", "Movement", "Warmth / cooling", "Pain support"],
      "Nervous system": ["Quiet", "Stimulation", "Predictability", "Slowing down", "Release"],
      "Connection": ["Company", "Reassurance", "Affection", "Being heard", "Space from people"],
      "Mind": ["Clarity", "Fewer decisions", "Information", "Structure", "Completion"],
      "Environment": ["Privacy", "Fresh air", "Different lighting", "Less noise", "Different location"],
      "Agency": ["Choice", "Control", "Permission to stop", "A boundary", "A clear next step"],
    };
    const stageNames = {
      energy: "System",
      body: "Body",
      senses: "Surroundings",
      context: "Context",
      needs: "Possible needs",
      interpretation: "Meaning",
      map: "Your map",
      experiment: "Test one thing",
      rerate: "Check again",
      final: "What changed",
    };
    const stageList = () => state.mode === "quick" ? ["energy", "body", "senses", "needs", "map", "experiment", "rerate", "final"] : ["energy", "body", "senses", "context", "needs", "interpretation", "map", "experiment", "rerate", "final"];
    const shell = () => content.querySelector(".state-scan-shell");
    const scanStatus = (message) => { const el = content.querySelector("#state-scan-status"); if (el) el.textContent = message; };
    const selectedLabel = (value) => value === "yes" ? "Yes" : value === "maybe" ? "Maybe" : "Not selected";
    const levelLabel = (value) => ["Much less", "Less", "About right", "More", "Much more"][Number(value) + 2];
    const titleFor = (key) => stageNames[key] || key;
    const choiceButtons = (items, group, selected, labels = items) => items.map((item, index) => `<button type="button" class="state-choice ${selected === item ? "selected" : ""}" data-choice-group="${esc(group)}" data-choice="${esc(item)}"><span>${esc(labels[index] || item)}</span></button>`).join("");
    const progress = (currentKey) => { const list = stageList(); const index = list.indexOf(currentKey); return `<div class="state-scan-progress" aria-label="State Scan progress">${list.map((key, i) => `<span class="${i <= index ? "done" : ""} ${key === currentKey ? "current" : ""}" title="${esc(titleFor(key))}"></span>`).join("")}<b>${index + 1} / ${list.length}</b></div>`; };
    const nav = (key, allowBack = true) => { const list = stageList(); const index = list.indexOf(key); return `<div class="state-scan-nav">${allowBack && index > 0 ? `<button type="button" class="button secondary" data-state-back="${esc(list[index - 1])}">Back</button>` : ""}${index < list.length - 1 ? `<button type="button" class="button" data-state-next="${esc(list[index + 1])}">Continue</button>` : ""}</div>`; };

    const renderShell = (key, inner) => {
      content.innerHTML = `<div class="state-scan-shell"><div class="state-scan-topline"><div><p class="eyebrow">State Scan</p><h2>${esc(titleFor(key))}</h2></div><span class="state-scan-time">${state.mode === "quick" ? "Quick scan" : "Deeper scan"}</span></div>${progress(key)}<section class="state-scan-card" data-state-stage="${esc(key)}">${inner}</section><p id="state-scan-status" class="interactive-status" aria-live="polite">Nothing is scored. You can skip anything that does not fit.</p></div>`;
      content.querySelectorAll("[data-state-next], [data-state-back]").forEach((button) => button.addEventListener("click", () => renderStage(button.dataset.stateNext || button.dataset.stateBack)));
    };

    const renderStage = (key) => {
      if (key === "energy") return renderEnergy();
      if (key === "body") return renderBody();
      if (key === "senses") return renderSenses();
      if (key === "context") return renderContext();
      if (key === "needs") return renderNeeds();
      if (key === "interpretation") return renderInterpretation();
      if (key === "map") return renderMap();
      if (key === "experiment") return renderExperiment();
      if (key === "rerate") return renderRerate();
      return renderFinal();
    };

    function renderMode() {
      content.innerHTML = `<div class="state-scan-shell"><div class="state-scan-topline"><div><p class="eyebrow">State Scan</p><h2>Look at the conditions first.</h2><p class="state-scan-lead">A feeling can be real while its intensity is changed by sleep, food, sensory load, connection or pressure.</p></div></div><div class="state-mode-grid"><button type="button" class="state-mode-card" data-state-mode="quick"><span>30–60 seconds</span><strong>Quick Scan</strong><p>Energy, body, surroundings and one useful test.</p></button><button type="button" class="state-mode-card" data-state-mode="deep"><span>3–5 minutes</span><strong>Deeper Scan</strong><p>Add context, interpretation and confidence.</p></button></div><details class="state-why"><summary>Why start here?</summary><p>State affects the signal. This tool does not decide whether a feeling is true or false; it helps you test what may be amplifying it.</p></details><p id="state-scan-status" class="interactive-status" aria-live="polite">Choose a scan length.</p></div>`;
      content.querySelectorAll("[data-state-mode]").forEach((button) => button.addEventListener("click", () => { state.mode = button.dataset.stateMode; renderStage("energy"); }));
    }

    function renderEnergy() {
      const energyItems = ["Running on empty", "Low", "Steady", "Energised", "Overcharged"];
      const activationItems = ["Shut down", "Heavy", "Settled", "Restless", "On edge"];
      renderShell("energy", `<p class="state-scan-question">How is your system running?</p><p class="state-scan-help">Choose the closest fit. You do not need an exact answer.</p><div class="state-axis-block"><h3>Energy</h3><div class="state-choice-row">${choiceButtons(energyItems, "energy", state.energy === null ? "" : energyItems[state.energy])}</div></div><div class="state-axis-block"><h3>How settled does your body feel?</h3><div class="state-choice-row">${choiceButtons(activationItems, "activation", state.activation === null ? "" : activationItems[state.activation])}</div></div><label class="state-range-label">How intense does everything feel right now?<output id="state-intensity-value">${state.intensity} / 10</output><input id="state-intensity" type="range" min="0" max="10" value="${state.intensity}"></label><details class="state-why"><summary>Why this matters</summary><p>Low energy and high activation can happen together. That can feel like being exhausted but unable to settle.</p></details>${nav("energy", false)}`);
      content.querySelectorAll("[data-choice-group]").forEach((button) => button.addEventListener("click", () => { const group = button.dataset.choiceGroup; const list = group === "energy" ? energyItems : activationItems; const value = list.indexOf(button.dataset.choice); state[group] = value; renderEnergy(); }));
      content.querySelector("#state-intensity").addEventListener("input", (event) => { state.intensity = Number(event.target.value); content.querySelector("#state-intensity-value").textContent = `${state.intensity} / 10`; });
      const next = content.querySelector("[data-state-next]"); next.disabled = state.energy === null || state.activation === null; next.title = next.disabled ? "Choose both system settings first" : "Continue";
    }

    function renderBody() {
      const cards = bodyOptions.map((item) => `<button type="button" class="state-body-card status-${state.body[item] || "none"}" data-body-item="${esc(item)}"><strong>${esc(item)}</strong><span>${selectedLabel(state.body[item])}</span></button>`).join("");
      renderShell("body", `<p class="state-scan-question">Is your body asking for something?</p><p class="state-scan-help">Tap a card to cycle through <b>Maybe</b>, <b>Yes</b> and clear it. Severe or worrying symptoms need real-world support, not more app analysis.</p><div class="state-body-grid">${cards}</div><p class="state-scan-note">Not noticing anything is useful information too.</p>${nav("body")}`);
      content.querySelectorAll("[data-body-item]").forEach((button) => button.addEventListener("click", () => { const item = button.dataset.bodyItem; state.body[item] = !state.body[item] ? "maybe" : state.body[item] === "maybe" ? "yes" : ""; renderBody(); }));
    }

    function renderSenses() {
      const labels = ["Much less", "Less", "About right", "More", "Much more"];
      const rows = Object.entries(state.senses).map(([label, value]) => `<label class="state-sense-row"><span><b>${esc(label)}</b><small>${esc(labels[Number(value) + 2])}</small></span><input type="range" min="-2" max="2" step="1" value="${value}" data-sense="${esc(label)}" aria-label="${esc(label)}: less or more than comfortable"><span class="state-range-ends"><i>Less</i><i>About right</i><i>More</i></span></label>`).join("");
      renderShell("senses", `<p class="state-scan-question">What is the world around you doing to your system?</p><p class="state-scan-help">Less input is not always better. You might need quiet, or you might need more stimulation.</p><div class="state-sense-list">${rows}</div><details class="state-why"><summary>Why this matters</summary><p>A room can make a feeling louder or quieter. Sound, light, people and activity can affect capacity without being the whole explanation.</p></details>${nav("senses")}`);
      content.querySelectorAll("[data-sense]").forEach((input) => input.addEventListener("input", () => { state.senses[input.dataset.sense] = Number(input.value); input.parentElement.querySelector("small").textContent = labels[Number(input.value) + 2]; }));
    }

    function renderContext() {
      const cards = contextOptions.map((item) => `<button type="button" class="state-context-card ${state.contexts.includes(item) ? "selected" : ""}" data-context="${esc(item)}">${esc(item)}</button>`).join("");
      renderShell("context", `<p class="state-scan-question">Anything affecting your system today?</p><p class="state-scan-help">These are possible contributors, not conclusions. Choose any that may matter.</p><div class="state-context-grid">${cards}</div><label class="state-text-label">Something else?<input id="state-context-other" value="${esc(state.contextOther)}" placeholder="A change, event or condition"></label>${nav("context")}`);
      content.querySelectorAll("[data-context]").forEach((button) => button.addEventListener("click", () => { const item = button.dataset.context; state.contexts = state.contexts.includes(item) ? state.contexts.filter((x) => x !== item) : [...state.contexts, item]; renderContext(); }));
      content.querySelector("#state-context-other").addEventListener("input", (event) => { state.contextOther = event.target.value; });
    }

    function renderNeeds() {
      const groups = Object.entries(needGroups).map(([group, items]) => `<section class="state-need-group"><h3>${esc(group)}</h3><div class="state-need-grid">${items.map((item) => `<button type="button" class="state-need-chip ${state.needs.includes(item) ? "selected" : ""}" data-need="${esc(item)}">${esc(item)}</button>`).join("")}</div></section>`).join("");
      renderShell("needs", `<p class="state-scan-question">If your system could ask for something, what might it ask for?</p><p class="state-scan-help">Choose possibilities. <b>Not sure yet</b> is a valid answer.</p>${groups}<button type="button" class="state-need-chip ${state.needs.includes("Not sure yet") ? "selected" : ""}" data-need="Not sure yet">Not sure yet</button>${nav("needs")}`);
      content.querySelectorAll("[data-need]").forEach((button) => button.addEventListener("click", () => { const item = button.dataset.need; if (item === "Not sure yet") state.needs = ["Not sure yet"]; else if (state.needs.includes(item)) state.needs = state.needs.filter((x) => x !== item); else state.needs = [...state.needs.filter((x) => x !== "Not sure yet"), item]; renderNeeds(); }));
    }

    function renderInterpretation() {
      renderShell("interpretation", `<p class="state-scan-question">What does everything feel like it means?</p><p class="state-scan-help">This is optional. The aim is to separate the feeling from the story your mind is building around it.</p><label class="state-text-label">Your current interpretation<textarea id="state-interpretation" rows="3" placeholder="For example: “They do not care about me” or “I cannot cope with this.”">${esc(state.interpretation)}</textarea></label><label class="state-range-label">How certain does that interpretation feel?<output id="state-confidence-value">${state.confidence}%</output><input id="state-confidence" type="range" min="0" max="100" step="10" value="${state.confidence}"></label><button type="button" class="state-uncertainty-button" data-uncertain="true">I do not know what I am feeling yet</button><details class="state-why"><summary>Why this matters</summary><p>Feelings are real. Interpretations can still be held with more or less confidence, especially when your body or surroundings are under strain.</p></details>${nav("interpretation")}`);
      content.querySelector("#state-interpretation").addEventListener("input", (event) => { state.interpretation = event.target.value; });
      content.querySelector("#state-confidence").addEventListener("input", (event) => { state.confidence = Number(event.target.value); content.querySelector("#state-confidence-value").textContent = `${state.confidence}%`; });
      content.querySelector("[data-uncertain]").addEventListener("click", () => { state.interpretation = "I do not know what this means yet."; state.confidence = 20; renderInterpretation(); });
    }

    function systemPattern() {
      if (state.energy === 0 && state.activation >= 3) return "tired-but-wired";
      if (state.energy <= 1 && state.activation <= 1) return "depleted";
      if (state.energy >= 3 && state.activation >= 3) return "revved";
      if (state.activation === 0) return "shut-down";
      return "steady";
    }
    function sensoryPattern() {
      const values = Object.values(state.senses);
      const high = values.filter((x) => x >= 1).length;
      const low = values.filter((x) => x <= -1).length;
      if (high >= 3) return "high sensory demand";
      if (low >= 3) return "low sensory input";
      return "mixed or manageable sensory input";
    }
    function bodySelected() { return Object.entries(state.body).filter(([, value]) => value).map(([key, value]) => `${key}${value === "maybe" ? " (maybe)" : ""}`); }
    function contributors() {
      const list = [];
      if (state.energy <= 1) list.push("low energy");
      if (state.activation >= 3) list.push("high activation");
      if (sensoryPattern() === "high sensory demand") list.push("sensory demand");
      bodySelected().slice(0, 3).forEach((item) => list.push(item.toLowerCase()));
      state.contexts.slice(0, 4).forEach((item) => list.push(item.toLowerCase()));
      return [...new Set(list)];
    }
    function mapCopy() {
      const pattern = systemPattern();
      if (pattern === "tired-but-wired") return "Your energy looks low while your activation is high. That combination can feel like anxiety, irritability, urgency or mental chaos: your system may want rest while still acting as if it needs to stay alert.";
      if (pattern === "depleted") return "Your energy and activation both look low. Ordinary tasks may feel heavier because there is less fuel available for starting, deciding or responding.";
      if (pattern === "revved") return "Your energy and activation both look high. You may have useful drive available, but speed can make it harder to notice limits or choose deliberately.";
      if (pattern === "shut-down") return "Your body may be conserving effort. Numbness, heaviness or difficulty starting can be a state response rather than a complete account of what you care about.";
      return "Your system looks relatively mixed or steady. The important clue may sit in the body, surroundings, context or interpretation rather than in one global state label.";
    }
    function renderMap() {
      const body = bodySelected();
      const contributorsList = contributors();
      const bodyText = body.length ? body.map((item) => `<span class="state-tag">${esc(item)}</span>`).join("") : `<span class="state-tag muted">Nothing strongly selected</span>`;
      const contextText = state.contexts.length || state.contextOther ? [...state.contexts, state.contextOther].filter(Boolean).map((item) => `<span class="state-tag">${esc(item)}</span>`).join("") : `<span class="state-tag muted">No clear context selected</span>`;
      const needsText = state.needs.length ? state.needs.map((item) => `<span class="state-tag">${esc(item)}</span>`).join("") : `<span class="state-tag muted">Not sure yet</span>`;
      renderShell("map", `<p class="state-scan-question">Here is the map we found.</p><div class="state-map-grid"><article><span class="state-map-label">System</span><strong>${esc(systemPattern().replaceAll("-", " "))}</strong><p>Energy ${state.energy + 1} / 5 · activation ${state.activation + 1} / 5</p></article><article><span class="state-map-label">Surroundings</span><strong>${esc(sensoryPattern())}</strong><p>Your answers describe the environment, not a diagnosis.</p></article><article><span class="state-map-label">Body</span><div class="state-tag-list">${bodyText}</div></article><article><span class="state-map-label">Context</span><div class="state-tag-list">${contextText}</div></article><article><span class="state-map-label">Possible needs</span><div class="state-tag-list">${needsText}</div></article></div><div class="state-map-interpretation"><h3>What this combination can do</h3><p>${mapCopy()}</p></div>${contributorsList.length ? `<div class="state-contributors"><h3>Worth checking</h3><p>${contributorsList.map((item) => `<span>${esc(item)}</span>`).join("")}</p><small>These are candidate contributors, not fake percentages or fixed causes.</small></div>` : ""}<details class="state-why"><summary>What should I trust right now?</summary><p>${state.intensity >= 8 || state.energy <= 1 || state.activation >= 4 ? "Your experience may be important, but this may not be the clearest moment for permanent judgements about yourself, a relationship or your future. Let the concern matter while holding the interpretation lightly." : "Your state does not obviously make the interpretation unreliable. It may still help to separate what happened, what you inferred and what you need."}</p></details>${nav("map")}`);
    }

    const directionOptions = ["Settle me", "Wake me up", "Give me stimulation", "Reduce stimulation", "Help me connect", "Give me space", "Help me think clearly", "Meet a physical need"];
    const experimentFor = {
      "Settle me": ["Lower one sound or light source", "Put both feet on the floor and lengthen the exhale if comfortable", "Move to a familiar, lower-demand place"],
      "Wake me up": ["Stand, stretch or take a short walk", "Open a window or change rooms", "Use a clear song, light or brief task to create momentum"],
      "Give me stimulation": ["Use a repetitive movement or tactile object", "Choose a familiar, engaging task for ten minutes", "Add one safe source of sound, movement or visual interest"],
      "Reduce stimulation": ["Lower screen brightness or sound", "Move away from one busy input", "Use headphones, a quieter room or a short pause"],
      "Help me connect": ["Send one honest message to a safe person", "Ask directly for listening, reassurance or practical help", "Choose company with a clear ending rather than an open social demand"],
      "Give me space": ["Name a short pause and when you will return", "Move somewhere private or less socially demanding", "Put one conversation on hold without deciding its final meaning"],
      "Help me think clearly": ["Write the facts and the interpretation in separate lines", "Reduce the decision to one next question", "Delay an irreversible action until the body is less activated"],
      "Meet a physical need": ["Drink water", "Eat something small and ordinary", "Rest, cool down, warm up or follow your usual health routine"],
    };
    function renderExperiment() {
      const choices = directionOptions.map((item) => `<button type="button" class="state-direction-card ${state.direction === item ? "selected" : ""}" data-direction="${esc(item)}"><strong>${esc(item)}</strong><span>${state.direction === item ? "Selected" : "Choose a direction"}</span></button>`).join("");
      const suggestions = state.direction ? `<div class="state-experiment-box"><h3>One thing worth testing first</h3><p>Try one small change for about ten minutes, or until you notice a shift.</p><ol>${experimentFor[state.direction].map((item) => `<li>${esc(item)}</li>`).join("")}</ol><button type="button" class="button" data-start-experiment>Mark this as tried and check again</button></div>` : `<p class="state-scan-note">There is no single correct direction. Sometimes the useful move is more stimulation, not more calming.</p>`;
      renderShell("experiment", `<p class="state-scan-question">What direction might help your system?</p><p class="state-scan-help">Do not automatically assume that calming down is the goal.</p><div class="state-direction-grid">${choices}</div>${suggestions}${nav("experiment")}`);
      content.querySelectorAll("[data-direction]").forEach((button) => button.addEventListener("click", () => { state.direction = button.dataset.direction; renderExperiment(); }));
      content.querySelector("[data-start-experiment]")?.addEventListener("click", () => { state.experiment = experimentFor[state.direction].join(" "); renderStage("rerate"); });
    }

    function renderRerate() {
      renderShell("rerate", `<p class="state-scan-question">What changed after the test?</p><p class="state-scan-help">The original problem may still matter. We are checking whether your state was amplifying it.</p><label class="state-range-label">How intense does everything feel now?<output id="state-after-intensity-value">${state.afterIntensity} / 10</output><input id="state-after-intensity" type="range" min="0" max="10" value="${state.afterIntensity}"></label>${state.interpretation ? `<label class="state-range-label">How certain does your interpretation feel now?<output id="state-after-confidence-value">${state.afterConfidence}%</output><input id="state-after-confidence" type="range" min="0" max="100" step="10" value="${state.afterConfidence}"></label>` : ""}<div class="state-choice-row state-change-choices">${choiceButtons(["Much worse", "Slightly worse", "No change", "Slightly better", "Much better"], "changed", state.changed)}</div><label class="state-text-label">Anything you noticed?<textarea id="state-after-note" rows="3" placeholder="For example: the noise mattered more than I expected.">${esc(state.changedNote || "")}</textarea></label>${nav("rerate")}`);
      content.querySelector("#state-after-intensity").addEventListener("input", (event) => { state.afterIntensity = Number(event.target.value); content.querySelector("#state-after-intensity-value").textContent = `${state.afterIntensity} / 10`; });
      content.querySelector("#state-after-confidence")?.addEventListener("input", (event) => { state.afterConfidence = Number(event.target.value); content.querySelector("#state-after-confidence-value").textContent = `${state.afterConfidence}%`; });
      content.querySelectorAll("[data-choice-group='changed']").forEach((button) => button.addEventListener("click", () => { state.changed = button.dataset.choice; renderRerate(); }));
      content.querySelector("#state-after-note").addEventListener("input", (event) => { state.changedNote = event.target.value; });
    }

    function renderFinal() {
      const intensityChange = state.afterIntensity - state.intensity;
      const confidenceChange = state.afterConfidence - state.confidence;
      const intensityText = intensityChange < 0 ? `Intensity fell by ${Math.abs(intensityChange)} point${Math.abs(intensityChange) === 1 ? "" : "s"}.` : intensityChange > 0 ? `Intensity rose by ${intensityChange} point${intensityChange === 1 ? "" : "s"}.` : "Intensity did not change on this rating.";
      const conclusion = intensityChange <= -2 ? "Your physical or environmental state may have been amplifying the problem. That does not make the concern imaginary; it tells you one part of the system is changeable." : intensityChange >= 2 ? "The first test did not lower intensity. The concern may need a different kind of response, or the chosen change may not have fit this moment." : "The concern did not clearly shift with this test. It may deserve closer attention rather than being explained away as a body state.";
      const confidenceText = state.interpretation ? confidenceChange < 0 ? `Interpretation confidence also fell by ${Math.abs(confidenceChange)} points.` : confidenceChange > 0 ? `Interpretation confidence rose by ${confidenceChange} points.` : "Interpretation confidence stayed similar." : "You left the interpretation open, which is useful information in itself.";
      const entry = { title: "Body & State Check", tool: "state-check", answers: { ...state, moodBefore }, moodCheck: null };
      const text = () => `Body & State Check\n\nSystem: ${systemPattern()}\nSurroundings: ${sensoryPattern()}\nBody: ${bodySelected().join(", ") || "Nothing strongly selected"}\nContext: ${[...state.contexts, state.contextOther].filter(Boolean).join(", ") || "None selected"}\nPossible needs: ${state.needs.join(", ") || "Not sure yet"}\nDirection tested: ${state.direction || "None"}\nIntensity before: ${state.intensity}/10\nIntensity after: ${state.afterIntensity}/10\nWhat changed: ${state.changed || "Not selected"}`;
      renderShell("final", `<p class="state-scan-question">What did the experiment teach you?</p><div class="state-before-after"><article><span>Before</span><strong>${state.intensity} / 10</strong><small>${esc(systemPattern().replaceAll("-", " "))}</small></article><div class="state-before-after-line" aria-hidden="true"></div><article><span>After</span><strong>${state.afterIntensity} / 10</strong><small>${esc(state.changed || "Not rated")}</small></article></div><div class="state-result-callout"><h3>${esc(intensityText)}</h3><p>${esc(conclusion)}</p><p>${esc(confidenceText)}</p></div><div class="state-result-grid"><section><span class="state-map-label">What you tested</span><strong>${esc(state.direction || "No direction selected")}</strong><p>${state.experiment ? esc(state.experiment) : "A short state experiment"}</p></section><section><span class="state-map-label">What to carry forward</span><strong>${esc(state.changed || "Keep observing")}</strong><p>${state.changedNote ? esc(state.changedNote) : "Notice whether this pattern returns in a similar context."}</p></section></div><div class="row state-result-actions"><button type="button" class="button" id="state-save-map">Save to My Maps</button><button type="button" class="button secondary" id="state-download-map">Download map</button><button type="button" class="button secondary" id="state-copy-map">Copy text</button></div><p id="state-result-status" class="fine" role="status"></p><a class="button secondary" href="#compass">Continue to the Emotion Compass</a>`);
      content.querySelector("#state-save-map").addEventListener("click", () => { try { saveMap(entry); content.querySelector("#state-result-status").textContent = "Saved on this device."; } catch { content.querySelector("#state-result-status").textContent = "This browser could not save the map."; } });
      content.querySelector("#state-download-map").addEventListener("click", () => downloadText("body-state-check.txt", text()));
      content.querySelector("#state-copy-map").addEventListener("click", async () => { try { await navigator.clipboard.writeText(text()); content.querySelector("#state-result-status").textContent = "Copied."; } catch { content.querySelector("#state-result-status").textContent = "Copy was blocked by this browser. Use Download instead."; } });
    }

    renderMode();
  }
}

const mixedFeelingBank = [
  ["Happy", ["something went well", "connection or closeness", "a moment of pleasure", "something I hoped for"], ["notice what matters", "move toward something", "share or celebrate", "let the good moment land"], ["enjoyment", "connection", "space to take it in"]],
  ["Sad", ["a loss or ending", "missing someone or something", "a disappointment", "feeling alone"], ["acknowledge what mattered", "slow down", "seek comfort", "let myself grieve"], ["comfort", "mourning", "company"]],
  ["Relieved", ["pressure has reduced", "something difficult ended", "I got permission to stop", "uncertainty has eased"], ["rest", "decompress", "move forward", "notice what was too much"], ["rest", "permission", "decompression"]],
  ["Guilty", ["someone may have been hurt", "I broke a value or rule", "someone may be disappointed", "I benefited while someone else lost"], ["repair something", "check whether responsibility is real", "make amends", "separate care from self-punishment"], ["repair", "clarification", "self-forgiveness"]],
  ["Angry", ["something feels unfair", "a boundary was crossed", "I feel powerless", "a need was ignored"], ["protect a boundary", "name what is wrong", "take action", "create distance"], ["boundary", "action", "fairness"]],
  ["Afraid", ["something feels unsafe", "I could lose something", "I do not know what will happen", "a previous experience is being reminded of"], ["look for safety", "gather information", "slow down", "ask for support"], ["safety", "information", "support"]],
  ["Hopeful", ["a possibility has opened", "I can imagine change", "someone or something encouraged me", "I want to try again"], ["take a small step", "protect the possibility", "seek encouragement", "stay open"], ["encouragement", "a next step", "patience"]],
  ["Disappointed", ["an expectation was not met", "something mattered and did not happen", "the outcome feels unfair", "I need to revise a plan"], ["acknowledge the let-down", "recalibrate", "ask what is still possible", "protect my standards"], ["acknowledgement", "recalibration", "comfort"]],
  ["Jealous", ["I fear losing closeness", "someone else has something I want", "I am comparing myself", "I need clearer information"], ["notice what I value", "ask for clarity", "protect self-respect", "separate desire from accusation"], ["reassurance", "clarity", "self-respect"]],
  ["Proud", ["I did something difficult", "I acted in line with a value", "someone recognised my effort", "I am growing"], ["recognise effort", "keep practising", "share the achievement", "let it count"], ["recognition", "sharing", "continued challenge"]],
  ["Embarrassed", ["I feel exposed", "I think I broke a social expectation", "I made a mistake", "I am imagining other people judging me"], ["restore privacy", "repair if needed", "check the evidence", "give myself perspective"], ["privacy", "repair", "perspective"]],
  ["Lonely", ["I want closeness", "I feel unseen", "I am separated from people or place", "contact has not felt mutual"], ["reach toward connection", "name what kind of company would help", "comfort myself", "change the setting"], ["connection", "company", "belonging"]],
  ["Excited", ["something new is approaching", "I want to act", "a possibility feels vivid", "I have energy to use"], ["move toward it", "share the anticipation", "channel the energy", "prepare"], ["movement", "grounding", "someone to share with"]],
  ["Calm", ["the demand has lowered", "I feel safe enough", "things are familiar", "my body has settled"], ["stay with the steadiness", "restore", "notice clearly", "choose without rushing"], ["space", "continuity", "rest"]],
  ["Resentful", ["I have carried more than felt fair", "a need has gone unacknowledged", "I agreed when I did not want to", "the same pattern keeps returning"], ["name the imbalance", "set a boundary", "ask for change", "decide what I will stop carrying"], ["acknowledgement", "boundary", "fairness"]],
  ["Grateful", ["someone helped or cared", "something supported me", "I notice what I usually take for granted", "a difficult time contained something kind"], ["receive it", "express thanks", "reciprocate where appropriate", "remember the support"], ["expression", "reciprocity", "time to notice"]],
  ["Ashamed", ["I am judging myself globally", "I fear being seen negatively", "I acted against an important value", "I feel exposed"], ["separate behaviour from identity", "repair what can be repaired", "seek a humane perspective", "protect privacy"], ["compassion", "privacy", "repair"]],
  ["Uncertain", ["there is not enough information", "several explanations fit", "the decision matters", "my own wishes feel unclear"], ["gather information", "buy time", "test a small option", "allow not knowing"], ["information", "time", "permission not to decide"]],
];
const mixedIntensityLabels = ["Faint", "Present", "Clear", "Strong", "Overwhelming"];
const mixedFeelingData = (label) => {
  const found = mixedFeelingBank.find((item) => item[0].toLowerCase() === label.toLowerCase());
  return found || [label, ["what was happening around me", "what this situation means to me", "something I noticed in myself"], ["notice it", "give it space", "ask what matters", "choose a small response"], ["time", "clarity", "support"]];
};
const mixedSlug = (label) => String(label).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "feeling";

function renderMixedFeelings(root, tool) {
  root.innerHTML = `<div class="wrap tool-page mixed-feelings-page"><a class="back-link" href="#tools">← All tools</a><section class="tool-heading"><p class="eyebrow">Feel & notice / Make room for plurality</p><h1>${esc(tool.title)}</h1><p class="lead">${esc(tool.short)}</p><p class="privacy-note">Your choices stay in this browser unless you choose “Save to My Maps”. There is no single correct mix and nothing here is a diagnosis.</p></section><section id="mixed-mood-gate">${moodRatingMarkup({ id: "mixed-mood-before", outputId: "mixed-mood-before-value", buttonId: "mixed-mood-start", heading: "How are you feeling before you begin?", intro: "Slide to mark your overall mood. This is the existing starting check for the tool.", buttonText: "Open the mixed-feelings map" })}</section><div id="mixed-feelings-content" hidden></div><div class="tool-next row"><a class="chip" href="#compass">Emotion Compass</a><a class="chip" href="#tool/body-check">Body Check</a><a class="chip" href="#account/maps">My Maps</a></div></div>`;
  bindMoodRating(root, {
    id: "mixed-mood-before",
    outputId: "mixed-mood-before-value",
    buttonId: "mixed-mood-start",
    onSubmit: (moodBefore) => {
      root.querySelector("#mixed-mood-gate").hidden = true;
      const content = root.querySelector("#mixed-feelings-content");
      content.hidden = false;
      mountMixedFeelings(content, moodBefore);
    },
  });

  function mountMixedFeelings(content, moodBefore) {
    const state = {
      feelings: [], activeId: "", tensionA: "", tensionB: "", tensionWantA: "", tensionWantB: "",
      event: "", sequence: "together", order: [], action: "", sentenceA: "", sentenceB: "", showSummary: false, moodAfter: null,
    };
    const feeling = (id) => state.feelings.find((item) => item.id === id);
    const addFeeling = (label) => {
      const clean = String(label || "").trim();
      if (!clean || state.feelings.some((item) => item.label.toLowerCase() === clean.toLowerCase())) return;
      const data = mixedFeelingData(clean);
      const id = `${mixedSlug(clean)}-${Date.now()}-${state.feelings.length}`;
      state.feelings.push({ id, label: clean, connected: [], function: [], need: "", intensity: 2, note: "", x: 22 + (state.feelings.length % 4) * 19, y: 42 + (state.feelings.length % 2) * 20, contextOptions: data[1], functionOptions: data[2], needOptions: data[3] });
      state.order.push(id);
      state.activeId = id;
      if (state.feelings.length === 1) state.tensionA = id;
      if (state.feelings.length === 2) state.tensionB = id;
      render();
    };
    const removeFeeling = (id) => {
      state.feelings = state.feelings.filter((item) => item.id !== id);
      state.order = state.order.filter((item) => item !== id);
      if (state.activeId === id) state.activeId = state.feelings[0]?.id || "";
      if (state.tensionA === id) state.tensionA = state.feelings[0]?.id || "";
      if (state.tensionB === id) state.tensionB = state.feelings.find((item) => item.id !== state.tensionA)?.id || "";
      render();
    };
    const toggleValue = (item, key, value) => { item[key] = item[key].includes(value) ? item[key].filter((x) => x !== value) : [...item[key], value]; render(); };
    const pair = () => state.tensionA && state.tensionB && state.tensionA !== state.tensionB ? [feeling(state.tensionA), feeling(state.tensionB)] : [];
    const insightForPair = (a, b) => {
      const labels = [a.label.toLowerCase(), b.label.toLowerCase()].sort().join("|");
      const known = {
        "guilty|relieved": "One part of you may be responding to pressure ending, while another is tracking responsibility, loyalty or possible harm.",
        "sad|relieved": "One part may be registering loss, while another is registering that something difficult has stopped or changed.",
        "angry|afraid": "One part may be oriented toward protection or fairness, while another is responding to threat or uncertainty.",
        "disappointed|hopeful": "One part is acknowledging what did not happen, while another is still oriented toward what might be possible.",
        "ashamed|proud": "One part is judging or hiding, while another is recognising effort, growth or an action that mattered.",
        "happy|sad": "One part may be responding to something good that is present, while another is still registering what has been lost or changed.",
      };
      return known[labels] || `These feelings may be responding to different parts of the same situation, or to different meanings you are carrying at once. They do not have to agree before you can notice both.`;
    };
    const needs = () => [...new Set(state.feelings.map((item) => item.need).filter(Boolean))];
    const summaryText = () => {
      const selectedPair = pair();
      const lines = [`Mixed Feelings Map`, ``, `Feelings: ${state.feelings.map((item) => `${item.label} (${mixedIntensityLabels[item.intensity]})`).join(", ") || "None selected"}`];
      state.feelings.forEach((item) => { lines.push(`\n${item.label}\nConnected to: ${item.connected.join(", ") || "Not chosen"}\nPossible function: ${item.function.join(", ") || "Not chosen"}\nPossible need: ${item.need || "Not chosen"}${item.note ? `\nNote: ${item.note}` : ""}`); });
      if (selectedPair.length) lines.push(`\nTension: ${selectedPair[0].label} and ${selectedPair[1].label}\n${state.tensionWantA || "What the first feeling wants was not written."}\n${state.tensionWantB || "What the second feeling wants was not written."}`);
      lines.push(`\nSame event: ${state.event || "Not decided"}\nArrival: ${state.sequence}${state.sequence === "in sequence" ? `\nOrder: ${state.order.map((id) => feeling(id)?.label).filter(Boolean).join(" → ")}` : ""}`);
      if (selectedPair.length) lines.push(`\nBoth can be true: I can feel ${selectedPair[0].label.toLowerCase()} because ${state.sentenceA || "…"}, and ${selectedPair[1].label.toLowerCase()} because ${state.sentenceB || "…"}.`);
      lines.push(`\nWhat needs action now: ${state.action || "Not decided"}\nMood before: ${moodBefore} / 10${state.moodAfter === null ? "" : `\nMood after: ${state.moodAfter} / 10`}`);
      return lines.join("\n");
    };
    const summaryHtml = () => {
      const selectedPair = pair();
      const comparison = state.moodAfter === null ? "" : `<div id="mixed-mood-comparison">${moodComparisonMarkup(moodBefore, state.moodAfter)}</div>`;
      return `<section class="mixed-summary" id="mixed-summary"><div class="mixed-summary-heading"><div><p class="eyebrow">Your mixed-feelings map</p><h2>More than one thing can be true.</h2></div><span class="mixed-summary-count">${state.feelings.length} feeling${state.feelings.length === 1 ? "" : "s"}</span></div><div class="mixed-summary-grid">${state.feelings.map((item) => `<article class="mixed-summary-card"><div class="mixed-summary-card-top"><h3>${esc(item.label)}</h3><span>${esc(mixedIntensityLabels[item.intensity])}</span></div><p><b>Connected to</b><br>${esc(item.connected.join(" · ") || "Not chosen")}</p><p><b>May be pointing toward</b><br>${esc(item.function.join(" · ") || "Not chosen")}</p><p><b>Possible need</b><br>${esc(item.need || "Not chosen")}</p></article>`).join("")}</div>${selectedPair.length ? `<section class="mixed-insight"><p class="eyebrow">One possible tension</p><h3>${esc(selectedPair[0].label)} and ${esc(selectedPair[1].label)}</h3><p>${esc(insightForPair(selectedPair[0], selectedPair[1]))}</p><div class="mixed-wants"><div><b>${esc(selectedPair[0].label)} may want</b><p>${esc(state.tensionWantA || "You left this open.")}</p></div><div><b>${esc(selectedPair[1].label)} may want</b><p>${esc(state.tensionWantB || "You left this open.")}</p></div></div></section>` : ""}<section class="mixed-hold-both"><p class="eyebrow">A sentence that holds both</p><p>“I can feel <b>${esc(selectedPair[0]?.label.toLowerCase() || "more than one feeling")}</b> because <b>${esc(state.sentenceA || "…")}</b>, and <b>${esc(selectedPair[1]?.label.toLowerCase() || "another feeling")}</b> because <b>${esc(state.sentenceB || "…")}</b>.”</p></section><section class="mixed-summary-next"><div><p class="eyebrow">What needs doing?</p><h3>${esc(state.action || "Nothing has to be solved immediately")}</h3><p>Some feelings may need action; others may need time, acknowledgement or room to exist without becoming a task.</p></div><div><p class="eyebrow">Possible needs in the mix</p><div class="mixed-need-list">${(needs().length ? needs() : ["time", "clarity", "support"]).map((item) => `<span>${esc(item)}</span>`).join("")}</div></div></section>${moodRatingMarkup({ id: "mixed-mood-after", outputId: "mixed-mood-after-value", buttonId: "mixed-mood-compare", heading: "How are you feeling now?", intro: "Slide to mark your overall mood again. This does not decide whether the situation is resolved.", buttonText: "Show my mood change" })}${comparison}<div class="row mixed-summary-actions"><button class="button" id="mixed-save-map" type="button">Save to My Maps</button><button class="button secondary" id="mixed-download-map" type="button">Download map</button><button class="button secondary" id="mixed-copy-map" type="button">Copy text</button></div><p id="mixed-result-status" class="fine" role="status"></p></section>`;
    };
    const render = () => {
      const active = feeling(state.activeId) || state.feelings[0];
      const selectedPair = pair();
      content.innerHTML = `<div class="mixed-workbench"><div class="mixed-workbench-intro"><p class="eyebrow">Build it in pieces</p><h2>Mixed feelings are a map, not a verdict.</h2><p>Choose the signals that belong here. They can be connected, separate, overlapping or unequal in strength.</p></div><section class="mixed-step mixed-pick-step"><div class="mixed-step-label"><span>01</span><div><p class="eyebrow">Name the mix</p><h2>Which feelings are here?</h2></div></div><p class="mixed-help">Tap several. You do not need to find the perfect word, and you can add your own.</p><div class="mixed-feeling-bank">${mixedFeelingBank.map((item) => `<button type="button" class="mixed-feeling-chip ${state.feelings.some((f) => f.label.toLowerCase() === item[0].toLowerCase()) ? "selected" : ""}" data-mix-add="${esc(item[0])}">${esc(item[0])}</button>`).join("")}<button type="button" class="mixed-feeling-chip ${state.feelings.some((f) => f.label.toLowerCase() === "not sure what to call it") ? "selected" : ""}" data-mix-add="Not sure what to call it">Not sure what to call it</button><label class="mixed-custom-add"><span class="sr-only">Add another feeling</span><input id="mixed-custom-input" placeholder="Something else…"><button type="button" class="mixed-feeling-chip custom" id="mixed-custom-add">Add</button></label></div><div class="mixed-your-list"><p class="eyebrow">Your mix</p>${state.feelings.length ? `<div class="mixed-selected-list">${state.feelings.map((item) => `<button type="button" class="mixed-selected-chip ${state.activeId === item.id ? "active" : ""}" data-mix-active="${esc(item.id)}">${esc(item.label)} <span aria-hidden="true">×</span></button>`).join("")}</div>` : `<p class="mixed-empty">Your selected feelings will gather here. “Not sure what to call it” is a valid starting point.</p>`}</div></section><section class="mixed-step mixed-map-step"><div class="mixed-step-label"><span>02</span><div><p class="eyebrow">Arrange the mix</p><h2>How do these feelings sit together?</h2></div></div><p class="mixed-help">Move a feeling closer to another if they feel connected. Separate them if they feel distinct. Size follows intensity.</p><div class="mixed-map-layout"><div class="mixed-canvas" id="mixed-canvas" aria-label="Arrange your selected feelings on a visual map">${state.feelings.length ? state.feelings.map((item) => `<button type="button" class="mixed-feeling-node ${state.activeId === item.id ? "active" : ""}" data-mix-node="${esc(item.id)}" style="left:${item.x}%;top:${item.y}%;--mix-node-size:${80 + item.intensity * 12}px"><span>${esc(item.label)}</span><small>${esc(mixedIntensityLabels[item.intensity])}</small></button>`).join("") : `<div class="mixed-canvas-empty"><strong>Your map is empty.</strong><span>Add two or more feelings above to see how they relate.</span></div>`}<div class="mixed-canvas-key" aria-hidden="true"><span>closer / connected</span><span>separate / distinct</span></div></div><aside class="mixed-map-note"><p class="eyebrow">No right layout</p><h3>Overlap is allowed.</h3><p>A feeling can be loud and still not be the whole story. A quieter feeling can still matter.</p><p class="fine">Drag cards with a mouse, finger or keyboard focus. This map is for noticing, not measuring.</p></aside></div></section><section class="mixed-step mixed-detail-step"><div class="mixed-step-label"><span>03</span><div><p class="eyebrow">Give each feeling its own voice</p><h2>What might each one be connected to?</h2></div></div>${active ? `<div class="mixed-detail-layout"><nav class="mixed-detail-tabs" aria-label="Choose a feeling to describe">${state.feelings.map((item) => `<button type="button" class="mixed-detail-tab ${item.id === active.id ? "active" : ""}" data-mix-active="${esc(item.id)}"><span>${esc(item.label)}</span><small>${esc(mixedIntensityLabels[item.intensity])}</small></button>`).join("")}</nav><article class="mixed-detail-card"><div class="mixed-detail-card-head"><div><p class="eyebrow">${esc(active.label)}</p><h3>It does not have to explain everything.</h3></div><button type="button" class="mixed-remove" data-mix-remove="${esc(active.id)}">Remove</button></div><label class="mixed-intensity-label" for="mixed-intensity"><span>How strong is this one?</span><output id="mixed-intensity-value">${esc(mixedIntensityLabels[active.intensity])}</output></label><input id="mixed-intensity" class="mixed-intensity" type="range" min="0" max="4" value="${active.intensity}"><div class="mixed-scale"><span>Faint</span><span>Present</span><span>Strong</span><span>Overwhelming</span></div><div class="mixed-option-block"><h4>What seems connected to it?</h4><div class="mixed-option-grid">${active.contextOptions.map((item) => `<button type="button" class="mixed-option ${active.connected.includes(item) ? "selected" : ""}" data-mix-toggle="connected" data-mix-value="${esc(item)}">${esc(item)}</button>`).join("")}</div></div><div class="mixed-option-block"><h4>What might it be pointing toward?</h4><p class="fine">These are possible functions, not fixed meanings.</p><div class="mixed-option-grid">${active.functionOptions.map((item) => `<button type="button" class="mixed-option ${active.function.includes(item) ? "selected" : ""}" data-mix-toggle="function" data-mix-value="${esc(item)}">${esc(item)}</button>`).join("")}</div></div><div class="mixed-option-block"><h4>What could this feeling need?</h4><div class="mixed-option-grid">${active.needOptions.map((item) => `<button type="button" class="mixed-option ${active.need === item ? "selected" : ""}" data-mix-need="${esc(item)}">${esc(item)}</button>`).join("")}</div></div><label class="field mixed-detail-note">Anything else you want to attach to this feeling?<textarea id="mixed-note" rows="3" placeholder="A short phrase is enough…">${esc(active.note)}</textarea></label></article></div>` : `<div class="mixed-empty-panel">Add at least one feeling above, then choose it here.</div>`}</section><section class="mixed-step mixed-tension-step"><div class="mixed-step-label"><span>04</span><div><p class="eyebrow">Notice the tension</p><h2>Do any two feelings pull in different directions?</h2></div></div><p class="mixed-help">This is not a problem to eliminate. It is a way to see what different parts of the situation may be asking for.</p>${state.feelings.length >= 2 ? `<div class="mixed-pair-picker"><label class="field">First feeling<select id="mixed-tension-a">${state.feelings.map((item) => `<option value="${esc(item.id)}" ${item.id === state.tensionA ? "selected" : ""}>${esc(item.label)}</option>`).join("")}</select></label><span class="mixed-pair-mark" aria-hidden="true">and</span><label class="field">Second feeling<select id="mixed-tension-b">${state.feelings.map((item) => `<option value="${esc(item.id)}" ${item.id === state.tensionB ? "selected" : ""}>${esc(item.label)}</option>`).join("")}</select></label></div>${selectedPair.length ? `<div class="mixed-tension-card"><p class="eyebrow">${esc(selectedPair[0].label)} ↔ ${esc(selectedPair[1].label)}</p><p>${esc(insightForPair(selectedPair[0], selectedPair[1]))}</p><div class="mixed-wants-edit"><label class="field"><span>What might ${esc(selectedPair[0].label)} want?</span><textarea id="mixed-want-a" rows="2" placeholder="e.g. permission to move on">${esc(state.tensionWantA)}</textarea></label><label class="field"><span>What might ${esc(selectedPair[1].label)} want?</span><textarea id="mixed-want-b" rows="2" placeholder="e.g. to honour what mattered">${esc(state.tensionWantB)}</textarea></label></div></div>` : `<p class="mixed-empty-panel">Choose two different feelings to explore a possible tension.</p>`}` : `<p class="mixed-empty-panel">Choose at least two feelings to explore a tension between them.</p>`}</section><section class="mixed-step mixed-context-step"><div class="mixed-step-label"><span>05</span><div><p class="eyebrow">Add optional shape</p><h2>How did these feelings arrive?</h2></div></div><div class="mixed-question"><h3>Are they reacting to the same event in different ways?</h3><div class="mixed-choice-row">${["Yes", "Maybe", "No", "Not sure"].map((item) => `<button type="button" class="mixed-option ${state.event === item ? "selected" : ""}" data-mix-event="${esc(item)}">${esc(item)}</button>`).join("")}</div></div><div class="mixed-question"><h3>Did they arrive together or in sequence?</h3><div class="mixed-choice-row">${["together", "in sequence", "not sure"].map((item) => `<button type="button" class="mixed-option ${state.sequence === item ? "selected" : ""}" data-mix-sequence="${esc(item)}">${esc(item[0].toUpperCase() + item.slice(1))}</button>`).join("")}</div>${state.sequence === "in sequence" && state.order.length ? `<div class="mixed-sequence-list">${state.order.map((id, index) => `<div class="mixed-sequence-item"><span>${index + 1}</span><b>${esc(feeling(id)?.label || "")}</b><div><button type="button" data-mix-up="${esc(id)}" ${index === 0 ? "disabled" : ""}>Move up</button><button type="button" data-mix-down="${esc(id)}" ${index === state.order.length - 1 ? "disabled" : ""}>Move down</button></div></div>`).join("")}</div>` : ""}</div><div class="mixed-question"><h3>What does not need solving right now?</h3><div class="mixed-choice-row">${["One feeling can simply be noticed", "Several feelings can wait", "Nothing needs action yet", "I am not sure"].map((item) => `<button type="button" class="mixed-option ${state.action === item ? "selected" : ""}" data-mix-action="${esc(item)}">${esc(item)}</button>`).join("")}</div></div></section><section class="mixed-step mixed-sentence-step"><div class="mixed-step-label"><span>06</span><div><p class="eyebrow">Hold both without cancelling either</p><h2>Complete a sentence if it helps.</h2></div></div>${selectedPair.length ? `<p class="mixed-help">This is not a forced conclusion. It is a way to practise keeping two truths in view.</p><div class="mixed-sentence-builder"><span>I can feel <b>${esc(selectedPair[0].label.toLowerCase())}</b> because</span><input id="mixed-sentence-a" value="${esc(state.sentenceA)}" placeholder="…"><span>and <b>${esc(selectedPair[1].label.toLowerCase())}</b> because</span><input id="mixed-sentence-b" value="${esc(state.sentenceB)}" placeholder="…">.</div>` : `<p class="mixed-empty-panel">Choose two feelings above to build a sentence that can hold both.</p>`}</section><div class="mixed-build-bar"><div><p class="eyebrow">Finish when it is useful</p><p>You can stop with the map unfinished. Build the summary when you want to see the pattern you created.</p></div><button type="button" class="button" id="mixed-build-summary">Build my mixed-feelings map</button></div>${state.showSummary ? summaryHtml() : ""}</div>`;

      content.querySelectorAll("[data-mix-add]").forEach((button) => button.addEventListener("click", () => addFeeling(button.dataset.mixAdd)));
      content.querySelector("#mixed-custom-add")?.addEventListener("click", () => { const input = content.querySelector("#mixed-custom-input"); addFeeling(input.value); });
      content.querySelector("#mixed-custom-input")?.addEventListener("keydown", (event) => { if (event.key === "Enter") { event.preventDefault(); addFeeling(event.currentTarget.value); } });
      content.querySelectorAll("[data-mix-active]").forEach((button) => button.addEventListener("click", () => { state.activeId = button.dataset.mixActive; render(); }));
      content.querySelectorAll("[data-mix-remove]").forEach((button) => button.addEventListener("click", () => removeFeeling(button.dataset.mixRemove)));
      const activeIntensity = content.querySelector("#mixed-intensity");
      activeIntensity?.addEventListener("input", (event) => { const item = feeling(state.activeId); if (!item) return; item.intensity = Number(event.target.value); content.querySelector("#mixed-intensity-value").textContent = mixedIntensityLabels[item.intensity]; const node = [...content.querySelectorAll("[data-mix-node]")].find((candidate) => candidate.dataset.mixNode === item.id); if (node) node.style.setProperty("--mix-node-size", `${80 + item.intensity * 12}px`); });
      content.querySelectorAll("[data-mix-toggle]").forEach((button) => button.addEventListener("click", () => { const item = feeling(state.activeId); if (item) toggleValue(item, button.dataset.mixToggle, button.dataset.mixValue); }));
      content.querySelectorAll("[data-mix-need]").forEach((button) => button.addEventListener("click", () => { const item = feeling(state.activeId); if (item) { item.need = button.dataset.mixNeed; render(); } }));
      content.querySelector("#mixed-note")?.addEventListener("input", (event) => { const item = feeling(state.activeId); if (item) item.note = event.target.value; });
      content.querySelector("#mixed-tension-a")?.addEventListener("change", (event) => { state.tensionA = event.target.value; if (state.tensionA === state.tensionB) state.tensionB = state.feelings.find((item) => item.id !== state.tensionA)?.id || ""; render(); });
      content.querySelector("#mixed-tension-b")?.addEventListener("change", (event) => { state.tensionB = event.target.value; if (state.tensionA === state.tensionB) state.tensionA = state.feelings.find((item) => item.id !== state.tensionB)?.id || ""; render(); });
      content.querySelector("#mixed-want-a")?.addEventListener("input", (event) => { state.tensionWantA = event.target.value; });
      content.querySelector("#mixed-want-b")?.addEventListener("input", (event) => { state.tensionWantB = event.target.value; });
      content.querySelectorAll("[data-mix-event]").forEach((button) => button.addEventListener("click", () => { state.event = button.dataset.mixEvent; render(); }));
      content.querySelectorAll("[data-mix-sequence]").forEach((button) => button.addEventListener("click", () => { state.sequence = button.dataset.mixSequence; render(); }));
      content.querySelectorAll("[data-mix-action]").forEach((button) => button.addEventListener("click", () => { state.action = button.dataset.mixAction; render(); }));
      content.querySelectorAll("[data-mix-up], [data-mix-down]").forEach((button) => button.addEventListener("click", () => { const index = state.order.indexOf(button.dataset.mixUp || button.dataset.mixDown); const next = button.dataset.mixUp ? index - 1 : index + 1; if (index >= 0 && next >= 0 && next < state.order.length) [state.order[index], state.order[next]] = [state.order[next], state.order[index]]; render(); }));
      content.querySelector("#mixed-sentence-a")?.addEventListener("input", (event) => { state.sentenceA = event.target.value; });
      content.querySelector("#mixed-sentence-b")?.addEventListener("input", (event) => { state.sentenceB = event.target.value; });
      content.querySelector("#mixed-build-summary")?.addEventListener("click", () => { if (!state.feelings.length) { content.querySelector(".mixed-build-bar p:last-child").textContent = "Choose at least one feeling first. You can return to this whenever you are ready."; return; } state.showSummary = true; render(); setTimeout(() => content.querySelector("#mixed-summary")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0); });
      const canvas = content.querySelector("#mixed-canvas");
      content.querySelectorAll("[data-mix-node]").forEach((node) => {
        node.addEventListener("click", () => { state.activeId = node.dataset.mixNode; render(); });
        let dragging = false;
        node.addEventListener("pointerdown", (event) => { dragging = true; node.setPointerCapture(event.pointerId); state.activeId = node.dataset.mixNode; });
        node.addEventListener("pointermove", (event) => { if (!dragging || !canvas) return; const rect = canvas.getBoundingClientRect(); const item = feeling(node.dataset.mixNode); if (!item) return; item.x = Math.max(9, Math.min(91, ((event.clientX - rect.left) / rect.width) * 100)); item.y = Math.max(14, Math.min(82, ((event.clientY - rect.top) / rect.height) * 100)); node.style.left = `${item.x}%`; node.style.top = `${item.y}%`; });
        node.addEventListener("pointerup", () => { dragging = false; });
        node.addEventListener("pointercancel", () => { dragging = false; });
        node.addEventListener("keydown", (event) => {
          const item = feeling(node.dataset.mixNode);
          if (!item || !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          const step = event.shiftKey ? 5 : 2;
          if (event.key === "ArrowLeft") item.x = Math.max(9, item.x - step);
          if (event.key === "ArrowRight") item.x = Math.min(91, item.x + step);
          if (event.key === "ArrowUp") item.y = Math.max(14, item.y - step);
          if (event.key === "ArrowDown") item.y = Math.min(82, item.y + step);
          node.style.left = `${item.x}%`;
          node.style.top = `${item.y}%`;
        });
      });
      if (state.showSummary) {
        bindMoodRating(content, { id: "mixed-mood-after", outputId: "mixed-mood-after-value", buttonId: "mixed-mood-compare", onSubmit: (moodAfter) => { state.moodAfter = moodAfter; const comparison = content.querySelector("#mixed-mood-comparison"); comparison.innerHTML = Number.isFinite(moodBefore) ? moodComparisonMarkup(moodBefore, moodAfter) : `<p>Your optional rating now: ${moodAfter} / 10. There is no before rating to compare.</p>`; comparison.hidden = false; } });
        content.querySelector("#mixed-save-map")?.addEventListener("click", () => { try { saveMap({ title: "Mixed Feelings Map", tool: "mixed-feelings", answers: JSON.parse(JSON.stringify(state)), moodCheck: state.moodAfter === null ? null : { before: moodBefore, after: state.moodAfter } }); content.querySelector("#mixed-result-status").textContent = "Saved on this device."; } catch { content.querySelector("#mixed-result-status").textContent = "This browser could not save the map."; } });
        content.querySelector("#mixed-download-map")?.addEventListener("click", () => downloadText("mixed-feelings-map.txt", summaryText()));
        content.querySelector("#mixed-copy-map")?.addEventListener("click", async () => { try { await navigator.clipboard.writeText(summaryText()); content.querySelector("#mixed-result-status").textContent = "Copied."; } catch { content.querySelector("#mixed-result-status").textContent = "Copy was blocked by this browser. Use Download instead."; } });
      }
    };
    render();
  }
}

const timelineEmotionBank = ["Surprised", "Afraid", "Angry", "Sad", "Relieved", "Guilty", "Ashamed", "Hopeful", "Confused", "Jealous", "Proud", "Embarrassed", "Lonely", "Excited", "Calm", "Overwhelmed", "Numb", "Disappointed"];
const timelineBodyBank = ["Heart racing", "Chest tight", "Hot", "Shaky", "Heavy", "Numb", "Restless", "Tired", "Tense", "Settled", "Hard to notice"];
const timelineChangeBank = [["new information", "◉"], ["someone said something", "◌"], ["I remembered something", "▣"], ["I felt threatened", "!"], ["I felt judged", "◎"], ["I realised something", "⌁"], ["the situation ended", "□"], ["my body changed", "≈"], ["another person responded", "◍"], ["I acted", "◆"], ["I had time to think", "◷"], ["nothing obvious", "·"], ["not sure", "?"]];
const timelineFirstShiftBank = ["the situation", "my thought", "my body", "my emotion", "someone else’s response", "not sure"];
const timelineStageTitles = (mode, index, total) => mode === "quick" ? ["Before", "During", "After"][index] || `Point ${index + 1}` : index === 0 ? "Start" : index === total - 1 ? "Now / afterwards" : `Shift ${index}`;
const timelineIntensityLabels = ["Faint", "Present", "Clear", "Strong", "Overwhelming"];

function renderEmotionTimeline(root, tool) {
  root.innerHTML = `<div class="wrap tool-page emotion-timeline-page"><a class="back-link" href="#tools">← All tools</a><section class="tool-heading"><p class="eyebrow">Feel & notice / Trace change</p><h1>${esc(tool.title)}</h1><p class="lead">${esc(tool.short)}</p><p class="privacy-note">Your timeline stays in this browser unless you choose “Save to My Maps”. It is a reconstruction, not a perfect record and not a diagnosis.</p></section><section id="timeline-mood-gate">${moodRatingMarkup({ id: "timeline-mood-before", outputId: "timeline-mood-before-value", buttonId: "timeline-mood-start", heading: "How are you feeling before you begin?", intro: "Slide to mark your overall mood. This is the existing starting check for the tool.", buttonText: "Open the emotion timeline" })}</section><div id="emotion-timeline-content" hidden></div><div class="tool-next row"><a class="chip" href="#compass">Emotion Compass</a><a class="chip" href="#tool/mixed-feelings">Mixed Feelings</a><a class="chip" href="#tool/body-check">Body Check</a></div></div>`;
  bindMoodRating(root, {
    id: "timeline-mood-before",
    outputId: "timeline-mood-before-value",
    buttonId: "timeline-mood-start",
    onSubmit: (moodBefore) => {
      root.querySelector("#timeline-mood-gate").hidden = true;
      const content = root.querySelector("#emotion-timeline-content");
      content.hidden = false;
      mountTimeline(content, moodBefore);
    },
  });

  function mountTimeline(content, moodBefore) {
    const state = { mode: null, event: "", anchor: "just before it happened", stages: [], transitions: [], turningPoint: null, constant: [], pauseStage: "", nextNotice: "", showSummary: false, moodAfter: null };
    const uid = () => `timeline-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const makeStage = () => ({ id: uid(), feelings: [], thought: "", body: [], fit: "", certainty: "clear", note: "" });
    const makeTransition = () => ({ changes: [], firstShift: "", note: "", meaning: "", meaningNote: "" });
    const stage = (id) => state.stages.find((item) => item.id === id);
    const transitionFor = (index) => state.transitions[index] || (state.transitions[index] = makeTransition());
    const ensureTransitions = () => { while (state.transitions.length < Math.max(0, state.stages.length - 1)) state.transitions.push(makeTransition()); state.transitions.length = Math.max(0, state.stages.length - 1); };
    const selectedFeeling = (item, label) => item.feelings.find((feeling) => feeling.label === label);
    const addStage = () => { if (state.stages.length >= 8) return; state.stages.push(makeStage()); ensureTransitions(); render(); };
    const removeStage = (index) => { if (state.stages.length <= 2) return; state.stages.splice(index, 1); ensureTransitions(); if (state.turningPoint !== null) state.turningPoint = Math.min(state.turningPoint, state.transitions.length - 1); render(); };
    const toggleEmotion = (item, label) => { const existing = selectedFeeling(item, label); item.feelings = existing ? item.feelings.filter((feeling) => feeling !== existing) : [...item.feelings, { label, intensity: 2 }]; render(true); };
    const toggleList = (item, key, value) => { item[key] = item[key].includes(value) ? item[key].filter((x) => x !== value) : [...item[key], value]; render(); };
    const transitionInsight = (transition) => {
      if (transition.meaning === "Yes") return "The situation may have felt different once its meaning changed. That does not show that either interpretation was simply correct or incorrect; it shows that appraisal was part of the emotional movement.";
      if (transition.changes.includes("new information") || transition.changes.includes("I realised something")) return "This shift was marked after information or a realisation. The sequence records when the situation began to mean something different to you.";
      if (transition.changes.includes("my body changed")) return "This shift was marked alongside a body change. The body may have been part of the sequence, without proving what caused the emotion.";
      if (transition.changes.includes("someone said something") || transition.changes.includes("another person responded")) return "Another person’s response was marked at this shift. Social reactions can change both what happens and what it comes to mean.";
      return "This is a description of the transition you marked, not a fixed explanation of why the feeling changed.";
    };
    const strongestStage = () => state.stages.reduce((best, item) => item.feelings.reduce((inner, current) => current.intensity > (inner?.intensity ?? -1) ? { stage: item, feeling: current } : inner, best), null);
    const summaryText = () => {
      const lines = [`Emotion Timeline`, `Event: ${state.event || "Not named"}`, `Starting point: ${state.anchor}`];
      state.stages.forEach((item, index) => { lines.push(`\n${timelineStageTitles(state.mode, index, state.stages.length)}\nFeelings: ${item.feelings.map((feeling) => `${feeling.label} (${timelineIntensityLabels[feeling.intensity]})`).join(", ") || "None selected"}\nThought: ${item.thought || "—"}\nBody: ${item.body.join(", ") || "—"}\nConfidence in order: ${item.certainty}`); if (index < state.transitions.length) { const t = state.transitions[index]; lines.push(`\nBetween this point and the next\nWhat changed: ${t.changes.join(", ") || "Not selected"}\nWhat shifted first: ${t.firstShift || "—"}\nMeaning changed: ${t.meaning || "—"}`); } });
      lines.push(`\nPresent throughout: ${state.constant.join(", ") || "Nothing selected"}`, `Turning point: ${state.turningPoint === null ? "Not selected" : state.turningPoint + 1}`, `Pause point: ${state.pauseStage ? timelineStageTitles(state.mode, state.stages.findIndex((item) => item.id === state.pauseStage), state.stages.length) : "Not selected"}`, `Next time notice: ${state.nextNotice || "Not selected"}`, `Mood before: ${moodBefore} / 10${state.moodAfter === null ? "" : `\nMood after: ${state.moodAfter} / 10`}`);
      return lines.join("\n");
    };
    const summaryHtml = () => {
      const high = strongestStage();
      return `<section class="timeline-summary" id="timeline-summary"><div class="timeline-summary-head"><div><p class="eyebrow">Your reconstructed sequence</p><h2>What changed, and when?</h2></div><span>${state.stages.length} points</span></div><div class="timeline-summary-track">${state.stages.map((item, index) => `<article class="timeline-summary-stage"><div class="timeline-summary-dot">${index + 1}</div><p class="eyebrow">${esc(timelineStageTitles(state.mode, index, state.stages.length))}</p><div class="timeline-summary-feelings">${item.feelings.length ? item.feelings.map((feeling) => `<span style="--timeline-feeling-size:${1 + feeling.intensity * .1}">${esc(feeling.label)} <small>${esc(timelineIntensityLabels[feeling.intensity])}</small></span>`).join("") : `<span class="muted">No feeling selected</span>`}</div>${item.thought ? `<p><b>Thought</b><br>${esc(item.thought)}</p>` : ""}${item.body.length ? `<p><b>Body</b><br>${esc(item.body.join(" · "))}</p>` : ""}</article>${index < state.transitions.length ? `<div class="timeline-summary-transition"><span>${state.transitions[index].changes.length ? esc(state.transitions[index].changes.join(" · ")) : "No transition selected"}</span></div>` : ""}`).join("")}</div><div class="timeline-pattern-grid"><section><p class="eyebrow">A cautious observation</p><h3>${high ? `${esc(high.feeling.label)} was the strongest feeling you recorded at ${esc(timelineStageTitles(state.mode, state.stages.findIndex((item) => item === high.stage), state.stages.length))}.` : "You have not marked a strongest feeling yet."}</h3><p>${state.turningPoint !== null ? esc(transitionInsight(state.transitions[state.turningPoint])) : "Select a turning point if you want to examine the largest shift more closely."}</p></section><section><p class="eyebrow">What stayed present?</p><p>${state.constant.length ? esc(state.constant.join(" · ")) : "Nothing was marked as present all the way through."}</p><p><b>Next time, notice:</b><br>${esc(state.nextNotice || "Not selected")}</p></section></div><div class="timeline-agency-panel"><p class="eyebrow">A pause point</p><h3>${state.pauseStage ? `You marked ${esc(timelineStageTitles(state.mode, state.stages.findIndex((item) => item.id === state.pauseStage), state.stages.length))} as a place to look for room.` : "You did not mark a pause point."}</h3><p>A pause point is not a claim that you should have acted differently. It is simply a place where you can ask what options, support or information might have existed.</p></div>${moodRatingMarkup({ id: "timeline-mood-after", outputId: "timeline-mood-after-value", buttonId: "timeline-mood-compare", heading: "How are you feeling now?", intro: "Slide to mark your overall mood again. This does not rate whether the timeline is accurate.", buttonText: "Show my mood change" })}<div id="timeline-mood-comparison" ${state.moodAfter === null ? "hidden" : ""}>${state.moodAfter === null ? "" : moodComparisonMarkup(moodBefore, state.moodAfter)}</div><div class="row timeline-summary-actions"><button type="button" class="button" id="timeline-save-map">Save to My Maps</button><button type="button" class="button secondary" id="timeline-download-map">Download timeline</button><button type="button" class="button secondary" id="timeline-copy-map">Copy text</button></div><p id="timeline-result-status" class="fine" role="status"></p></section>`;
    };
    const renderMode = () => {
      content.innerHTML = `<div class="timeline-workbench"><div class="timeline-intro"><p class="eyebrow">Build the sequence, not just the story</p><h2>Feelings can change without one becoming the “real” one.</h2><p>Choose a quick reconstruction or take more time to add thoughts, body cues and transitions.</p></div><div class="timeline-mode-grid"><button type="button" class="timeline-mode-card" data-timeline-mode="quick"><span>60–90 seconds</span><strong>Quick timeline</strong><p>Event, three points, strongest shift and one thing to notice next time.</p></button><button type="button" class="timeline-mode-card" data-timeline-mode="deep"><span>3–6 minutes</span><strong>Deep timeline</strong><p>Add multiple feelings, intensity, thoughts, body cues, meanings and pause points.</p></button></div><details class="timeline-why"><summary>What this tool is for</summary><p>Memory often compresses a complicated episode into one label. A sequence can show what arrived first, what changed after a response or realisation, and what remained afterwards.</p></details></div>`;
      content.querySelectorAll("[data-timeline-mode]").forEach((button) => button.addEventListener("click", () => { state.mode = button.dataset.timelineMode; state.stages = Array.from({ length: state.mode === "quick" ? 3 : 4 }, () => makeStage()); state.transitions = state.stages.slice(1).map(() => makeTransition()); render(); }));
    };
    const stageHtml = (item, index) => {
      const title = timelineStageTitles(state.mode, index, state.stages.length);
      return `<article class="timeline-stage-card" id="timeline-stage-${esc(item.id)}"><header><div class="timeline-stage-number">${index + 1}</div><div><p class="eyebrow">${esc(title)}</p><h3>${index === 0 ? "What was present first?" : index === state.stages.length - 1 ? "What remained afterwards?" : "What was present here?"}</h3></div>${state.stages.length > 2 ? `<button type="button" class="timeline-remove" data-timeline-remove="${index}">Remove</button>` : ""}</header><div class="timeline-emotion-bank">${timelineEmotionBank.map((label) => `<button type="button" class="timeline-emotion-chip ${selectedFeeling(item, label) ? "selected" : ""}" data-timeline-emotion="${esc(item.id)}" data-timeline-label="${esc(label)}">${esc(label)}</button>`).join("")}<button type="button" class="timeline-emotion-chip ${selectedFeeling(item, "Not sure") ? "selected" : ""}" data-timeline-emotion="${esc(item.id)}" data-timeline-label="Not sure">Not sure</button><label class="timeline-custom"><span class="sr-only">Add another feeling</span><input data-timeline-custom-input="${esc(item.id)}" placeholder="Something else…"><button type="button" data-timeline-custom="${esc(item.id)}">Add</button></label></div>${item.feelings.length ? `<div class="timeline-stage-feelings">${item.feelings.map((feeling, feelingIndex) => `<div class="timeline-stage-feeling"><div><b>${esc(feeling.label)}</b><small>${esc(timelineIntensityLabels[feeling.intensity])}</small></div><input type="range" min="0" max="4" value="${feeling.intensity}" aria-label="Intensity of ${esc(feeling.label)} at ${esc(title)}" data-timeline-intensity-stage="${esc(item.id)}" data-timeline-intensity-index="${feelingIndex}"></div>`).join("")}</div>` : `<p class="timeline-empty">Add one or more feelings. Multiple feelings can sit at the same point.</p>`}${state.mode === "deep" ? `<div class="timeline-deep-fields"><label class="field">What were you telling yourself here?<textarea data-timeline-thought="${esc(item.id)}" rows="2" placeholder="Optional: “They are going to leave” or “This is unfair”">${esc(item.thought)}</textarea></label><div class="timeline-body-block"><h4>What did your body do?</h4><div class="timeline-body-options">${timelineBodyBank.map((label) => `<button type="button" class="timeline-mini-choice ${item.body.includes(label) ? "selected" : ""}" data-timeline-body-stage="${esc(item.id)}" data-timeline-body="${esc(label)}">${esc(label)}</button>`).join("")}</div></div><div class="timeline-stage-question"><h4>Did the emotion feel like it fitted the moment?</h4><div class="timeline-mini-row">${["Yes", "Mostly", "Not really", "Not sure"].map((label) => `<button type="button" class="timeline-mini-choice ${item.fit === label ? "selected" : ""}" data-timeline-fit-stage="${esc(item.id)}" data-timeline-fit="${esc(label)}">${esc(label)}</button>`).join("")}</div></div></div>` : ""}<div class="timeline-certainty"><span>How certain is this position in the sequence?</span><div>${["clear", "maybe", "not sure"].map((label) => `<button type="button" class="timeline-mini-choice ${item.certainty === label ? "selected" : ""}" data-timeline-certainty-stage="${esc(item.id)}" data-timeline-certainty="${esc(label)}">${esc(label[0].toUpperCase() + label.slice(1))}</button>`).join("")}</div></div></article>`;
    };
    const transitionHtml = (transition, index) => `<div class="timeline-transition-card ${state.turningPoint === index ? "turning-point" : ""}" id="timeline-transition-${index}"><div class="timeline-transition-line" aria-hidden="true"></div><p class="eyebrow">Between ${esc(timelineStageTitles(state.mode, index, state.stages.length))} and ${esc(timelineStageTitles(state.mode, index + 1, state.stages.length))}</p><h4>What changed?</h4><div class="timeline-change-grid">${timelineChangeBank.map(([label, icon]) => `<button type="button" class="timeline-change-choice ${transition.changes.includes(label) ? "selected" : ""}" data-timeline-change-index="${index}" data-timeline-change="${esc(label)}"><span aria-hidden="true">${icon}</span>${esc(label)}</button>`).join("")}</div><label class="field">What happened between the shifts?<textarea data-timeline-transition-note="${index}" rows="2" placeholder="Optional: a short detail is enough…">${esc(transition.note)}</textarea>${state.mode === "deep" ? `<div class="timeline-transition-extra"><h4>What seemed to shift first?</h4><div class="timeline-mini-row">${timelineFirstShiftBank.map((label) => `<button type="button" class="timeline-mini-choice ${transition.firstShift === label ? "selected" : ""}" data-timeline-first-index="${index}" data-timeline-first="${esc(label)}">${esc(label)}</button>`).join("")}</div><h4>Did the meaning of the situation change?</h4><div class="timeline-mini-row">${["Yes", "Maybe", "No", "Not sure"].map((label) => `<button type="button" class="timeline-mini-choice ${transition.meaning === label ? "selected" : ""}" data-timeline-meaning-index="${index}" data-timeline-meaning="${esc(label)}">${esc(label)}</button>`).join("")}</div>${transition.meaning === "Yes" || transition.meaning === "Maybe" ? `<label class="field">What did it seem to mean before and after?<textarea data-timeline-meaning-note="${index}" rows="2" placeholder="Before: … After: …">${esc(transition.meaningNote)}</textarea></label>` : ""}</div>` : ""}<button type="button" class="timeline-turning-button" data-timeline-turning="${index}">${state.turningPoint === index ? "Turning point selected" : "Mark this as the biggest shift"}</button>${state.turningPoint === index ? `<button type="button" class="timeline-rewind-button" data-timeline-rewind="${index}">Rewind to this shift</button>` : ""}</div>`;
    const render = (preserveViewport = Boolean(state.mode)) => {
      const previousScrollY = preserveViewport ? window.scrollY : null;
      const previousTrack = preserveViewport ? content.querySelector(".timeline-track") : null;
      const previousTrackScrollLeft = previousTrack ? previousTrack.scrollLeft : 0;
      ensureTransitions();
      if (!state.mode) return renderMode();
      content.innerHTML = `<div class="timeline-workbench timeline-active"><div class="timeline-active-head"><div><p class="eyebrow">${state.mode === "quick" ? "Quick timeline" : "Deep timeline"}</p><h2>Start with the event, then let the sequence do the explaining.</h2></div><button type="button" class="timeline-reset" id="timeline-reset">Start again</button></div><section class="timeline-anchor"><label class="field"><span>What event or moment are you tracing?</span><input id="timeline-event" value="${esc(state.event)}" placeholder="e.g. an argument, a text message, an interview, bad news"></label><label class="field"><span>Where should the timeline begin?</span><select id="timeline-anchor-select">${["just before it happened", "when it happened", "when I noticed my reaction", "after it ended"].map((label) => `<option ${state.anchor === label ? "selected" : ""}>${label}</option>`).join("")}</select></label></section><p class="timeline-accuracy-note">Feelings can repeat, overlap or arrive out of order. Mark “maybe” or “not sure” rather than inventing certainty.</p><section class="timeline-track" aria-label="Your emotional timeline">${state.stages.map((item, index) => `${stageHtml(item, index)}${index < state.transitions.length ? transitionHtml(state.transitions[index], index) : ""}`).join("")}<button type="button" class="timeline-add-stage" id="timeline-add-stage" ${state.stages.length >= 8 ? "disabled" : ""}>Add another point</button></section><section class="timeline-reflection"><div class="timeline-reflection-head"><p class="eyebrow">Look across the sequence</p><h2>What was present beyond the individual stages?</h2></div><div class="timeline-reflection-grid"><div><h3>Was anything present all the way through?</h3><div class="timeline-choice-cloud">${["fear", "tension", "hope", "confusion", "shame", "love", "anger", "body tension", "nothing obvious"].map((label) => `<button type="button" class="timeline-mini-choice ${state.constant.includes(label) ? "selected" : ""}" data-timeline-constant="${esc(label)}">${esc(label)}</button>`).join("")}</div></div><div><h3>What might be useful to notice earlier next time?</h3><div class="timeline-choice-cloud">${["body activation", "fear", "shame", "assumptions", "urge to withdraw", "urge to attack", "need for reassurance", "need for space", "nothing in particular"].map((label) => `<button type="button" class="timeline-mini-choice ${state.nextNotice === label ? "selected" : ""}" data-timeline-next="${esc(label)}">${esc(label)}</button>`).join("")}</div></div></div><div class="timeline-pause"><h3>Was there any point with even a little room to choose what happened next?</h3><div class="timeline-choice-cloud">${state.stages.map((item, index) => `<button type="button" class="timeline-mini-choice ${state.pauseStage === item.id ? "selected" : ""}" data-timeline-pause="${esc(item.id)}">${esc(timelineStageTitles(state.mode, index, state.stages.length))}</button>`).join("")}</div><p class="fine">This is not about blame. It is simply a way to look for options, support or information at one point in the sequence.</p></div></section><div class="timeline-build-bar"><div><p class="eyebrow">Finish when it is useful</p><p>Build a visual summary when you want to see the event as a sequence rather than a single label.</p></div><button type="button" class="button" id="timeline-build-summary">Build my timeline</button></div>${state.showSummary ? summaryHtml() : ""}</div>`;
      content.querySelector("#timeline-event")?.addEventListener("input", (event) => { state.event = event.target.value; });
      content.querySelector("#timeline-anchor-select")?.addEventListener("change", (event) => { state.anchor = event.target.value; });
      content.querySelector("#timeline-reset")?.addEventListener("click", () => { state.mode = null; state.stages = []; state.transitions = []; state.showSummary = false; render(); });
      content.querySelector("#timeline-add-stage")?.addEventListener("click", addStage);
      content.querySelectorAll("[data-timeline-remove]").forEach((button) => button.addEventListener("click", () => removeStage(Number(button.dataset.timelineRemove))));
      content.querySelectorAll("[data-timeline-emotion]").forEach((button) => button.addEventListener("click", () => { const item = stage(button.dataset.timelineEmotion); if (item) toggleEmotion(item, button.dataset.timelineLabel); }));
      content.querySelectorAll("[data-timeline-custom]").forEach((button) => button.addEventListener("click", () => { const input = content.querySelector(`[data-timeline-custom-input="${button.dataset.timelineCustom}"]`); const item = stage(button.dataset.timelineCustom); if (item && input?.value.trim()) toggleEmotion(item, input.value.trim()); }));
      content.querySelectorAll("[data-timeline-intensity-stage]").forEach((input) => input.addEventListener("input", (event) => { const item = stage(input.dataset.timelineIntensityStage); const emotion = item?.feelings[Number(input.dataset.timelineIntensityIndex)]; if (emotion) emotion.intensity = Number(event.target.value); const parent = input.closest(".timeline-stage-feeling"); if (parent) parent.querySelector("small").textContent = timelineIntensityLabels[Number(event.target.value)]; }));
      content.querySelectorAll("[data-timeline-thought]").forEach((input) => input.addEventListener("input", (event) => { const item = stage(input.dataset.timelineThought); if (item) item.thought = event.target.value; }));
      content.querySelectorAll("[data-timeline-body-stage]").forEach((button) => button.addEventListener("click", () => { const item = stage(button.dataset.timelineBodyStage); if (item) toggleList(item, "body", button.dataset.timelineBody); }));
      content.querySelectorAll("[data-timeline-fit-stage]").forEach((button) => button.addEventListener("click", () => { const item = stage(button.dataset.timelineFitStage); if (item) { item.fit = button.dataset.timelineFit; render(); } }));
      content.querySelectorAll("[data-timeline-certainty-stage]").forEach((button) => button.addEventListener("click", () => { const item = stage(button.dataset.timelineCertaintyStage); if (item) { item.certainty = button.dataset.timelineCertainty; render(); } }));
      content.querySelectorAll("[data-timeline-change-index]").forEach((button) => button.addEventListener("click", () => { const transition = transitionFor(Number(button.dataset.timelineChangeIndex)); transition.changes = transition.changes.includes(button.dataset.timelineChange) ? transition.changes.filter((item) => item !== button.dataset.timelineChange) : [...transition.changes, button.dataset.timelineChange]; render(); }));
      content.querySelectorAll("[data-timeline-transition-note]").forEach((input) => input.addEventListener("input", (event) => { transitionFor(Number(input.dataset.timelineTransitionNote)).note = event.target.value; }));
      content.querySelectorAll("[data-timeline-first-index]").forEach((button) => button.addEventListener("click", () => { transitionFor(Number(button.dataset.timelineFirstIndex)).firstShift = button.dataset.timelineFirst; render(); }));
      content.querySelectorAll("[data-timeline-meaning-index]").forEach((button) => button.addEventListener("click", () => { transitionFor(Number(button.dataset.timelineMeaningIndex)).meaning = button.dataset.timelineMeaning; render(); }));
      content.querySelectorAll("[data-timeline-meaning-note]").forEach((input) => input.addEventListener("input", (event) => { transitionFor(Number(input.dataset.timelineMeaningNote)).meaningNote = event.target.value; }));
      content.querySelectorAll("[data-timeline-turning]").forEach((button) => button.addEventListener("click", () => { state.turningPoint = Number(button.dataset.timelineTurning); render(); }));
      content.querySelectorAll("[data-timeline-rewind]").forEach((button) => button.addEventListener("click", () => content.querySelector(`#timeline-transition-${button.dataset.timelineRewind}`)?.scrollIntoView({ behavior: "smooth", block: "center" })));
      content.querySelectorAll("[data-timeline-constant]").forEach((button) => button.addEventListener("click", () => { state.constant = state.constant.includes(button.dataset.timelineConstant) ? state.constant.filter((item) => item !== button.dataset.timelineConstant) : [...state.constant, button.dataset.timelineConstant]; render(); }));
      content.querySelectorAll("[data-timeline-next]").forEach((button) => button.addEventListener("click", () => { state.nextNotice = button.dataset.timelineNext; render(); }));
      content.querySelectorAll("[data-timeline-pause]").forEach((button) => button.addEventListener("click", () => { state.pauseStage = state.pauseStage === button.dataset.timelinePause ? "" : button.dataset.timelinePause; render(); }));
      content.querySelector("#timeline-build-summary")?.addEventListener("click", () => { state.showSummary = true; render(); setTimeout(() => content.querySelector("#timeline-summary")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0); });
      if (state.showSummary) {
        bindMoodRating(content, { id: "timeline-mood-after", outputId: "timeline-mood-after-value", buttonId: "timeline-mood-compare", onSubmit: (moodAfter) => { state.moodAfter = moodAfter; const comparison = content.querySelector("#timeline-mood-comparison"); comparison.innerHTML = Number.isFinite(moodBefore) ? moodComparisonMarkup(moodBefore, moodAfter) : `<p>Your optional rating now: ${moodAfter} / 10. There is no before rating to compare.</p>`; comparison.hidden = false; } });
        content.querySelector("#timeline-save-map")?.addEventListener("click", () => { try { saveMap({ title: "Emotion Timeline", tool: "emotion-timeline", answers: JSON.parse(JSON.stringify(state)), moodCheck: state.moodAfter === null ? null : { before: moodBefore, after: state.moodAfter } }); content.querySelector("#timeline-result-status").textContent = "Saved on this device."; } catch { content.querySelector("#timeline-result-status").textContent = "This browser could not save the timeline."; } });
        content.querySelector("#timeline-download-map")?.addEventListener("click", () => downloadText("emotion-timeline.txt", summaryText()));
        content.querySelector("#timeline-copy-map")?.addEventListener("click", async () => { try { await navigator.clipboard.writeText(summaryText()); content.querySelector("#timeline-result-status").textContent = "Copied."; } catch { content.querySelector("#timeline-result-status").textContent = "Copy was blocked by this browser. Use Download instead."; } });
      }
      if (preserveViewport && previousScrollY !== null) {
        requestAnimationFrame(() => {
          window.scrollTo(0, previousScrollY);
          const nextTrack = content.querySelector(".timeline-track");
          if (nextTrack) nextTrack.scrollLeft = previousTrackScrollLeft;
        });
      }
    };
    render();
  }
}

const sensoryStateOptions = ["Overloaded", "Restless", "Flat / shut down", "Scattered", "Numb", "Under-stimulated", "Tense", "Not sure"];
const sensoryIntrusiveOptions = ["Sound", "Light", "People", "Movement", "Touch", "Temperature", "Smell", "Visual clutter", "Internal body sensations", "Mental noise", "Pain or urgent physical symptoms", "Not sure"];
const sensoryDirectionOptions = ["Less input", "More input", "Different input", "Pause and orient"];
const sensoryResultOptions = ["Much better", "A little better", "No change", "Worse", "Not sure"];
const sensoryLoadLabels = ["Empty", "Underloaded", "Balanced", "Loaded", "Overloaded"];
const sensoryLocations = ["Home", "Work", "School", "Public place", "Transport", "Outdoors", "In bed", "Somewhere else"];
const sensoryCapacity = ["Almost none", "A little", "Some", "Plenty"];
const sensorySliderFields = [["sound", "Sound"], ["light", "Light"], ["people", "People"], ["movement", "Movement"], ["touch", "Touch"], ["temperature", "Temperature"], ["clutter", "Visual clutter"]];
const presentPlaceOptions = ["Home", "Work", "School or university", "Public place", "Transport", "Outdoors", "In bed", "Somewhere else"];
const presentTimeOptions = ["Morning", "Afternoon", "Evening", "Night", "Not sure"];
const presentDoingOptions = ["Resting", "Travelling", "Working", "Talking", "Waiting", "Recovering from something", "Not sure"];
const presentFactOptions = ["I am indoors", "I am outdoors", "I am sitting", "I am standing", "I am lying down", "I am alone", "I am not alone", "I can leave if I need to", "I cannot leave right now", "The event is happening now", "The event has ended", "I am not sure"];
const closerFeelingOptions = ["Uneasy", "Sad", "Angry", "Afraid", "Relieved", "Guilty", "Ashamed", "Hopeful", "Confused", "Jealous", "Proud", "Embarrassed", "Lonely", "Excited", "Calm", "Overwhelmed", "Numb", "Disappointed"];
const closerContextOptions = ["Something someone said", "A change or ending", "Uncertainty", "Feeling judged", "A decision", "A memory", "Pressure or demand", "Something in my body", "Nothing obvious", "Not sure yet"];
const closerBodyOptions = ["Tight chest", "Heavy", "Restless", "Hot", "Shaky", "Numb", "Fluttering", "Tired", "Settled", "Hard to notice", "Tense", "Cold"];
const closerBodyGroups = { Body: ["Tight chest", "Hot", "Shaky", "Numb", "Fluttering", "Tense", "Cold"], Energy: ["Heavy", "Restless", "Tired", "Settled", "Hard to notice"] };
const closerUrgeOptions = ["Withdraw", "Speak", "Seek reassurance", "Rest", "Fix it", "Leave", "Protect myself", "Get more information", "Do nothing", "Not sure yet"];
const closerMeaningOptions = ["Something feels unsafe", "Something matters to me", "A boundary may be involved", "I need clarity", "I may be carrying responsibility", "I need comfort", "I do not know yet"];
const closerHelpOptions = ["Space first", "Information", "Company", "Comfort", "A boundary", "Movement", "Rest", "Nothing yet"];
const closerActionOptions = ["Wait and re-check", "Ask for clarification", "Take space", "Send a message", "Do one practical thing", "Leave it unanswered for now", "Nothing yet"];

function renderPresentOrientation(root, tool) {
  root.innerHTML = `<div class="wrap tool-page present-orientation-page"><a class="back-link" href="#tools">← All tools</a><section class="tool-heading"><p class="eyebrow">Calm & sensory / Re-enter the room</p><h1>${esc(tool.title)}</h1><p class="lead">${esc(tool.short)}</p><p class="privacy-note">Use only what feels workable. You do not need to complete every sense. One useful anchor is enough.</p></section><section id="present-mood-gate">${moodRatingMarkup({ id: "present-mood-before", outputId: "present-mood-before-value", buttonId: "present-mood-start", heading: "How are you feeling before you begin?", intro: "This is the existing starting check. The tool will also ask how present the world feels.", buttonText: "Begin orientation" })}</section><div id="present-content" hidden></div><div class="tool-next row"><a class="chip" href="#tool/quick-reset">Quick Sensory Reset</a><a class="chip" href="#tool/state-check">Body & State Check</a><a class="chip" href="#account/maps">My Maps</a></div></div>`;
  bindMoodRating(root, { id: "present-mood-before", outputId: "present-mood-before-value", buttonId: "present-mood-start", heading: "How are you feeling before you begin?", intro: "This is the existing starting check. The tool will also ask how present the world feels.", buttonText: "Begin orientation", onSubmit: (moodBefore) => { root.querySelector("#present-mood-gate").hidden = true; const content = root.querySelector("#present-content"); content.hidden = false; mountOrientation(content, moodBefore); } });

  function mountOrientation(content, moodBefore) {
    const stages = ["start", "look", "listen", "contact", "orient", "facts", "summary"];
    const state = { stage: "start", presenceBefore: 0, presenceAfter: 0, mode: "guided", lens: "", look: "", lookDetails: [], nearest: "", farthest: "", contact: "", contactQuality: "", movement: "", place: "", time: "", doing: "", facts: [], thenNow: "", nowDifferent: [], result: "", environment: "", moodAfter: null };
    const choice = (key, options) => options.map((item) => `<button type="button" class="present-choice ${state[key] === item || state[key].includes?.(item) ? "selected" : ""}" data-present-choice="${key}" data-present-value="${esc(item)}">${esc(item)}</button>`).join("");
    const multiChoice = (key, options) => options.map((item) => `<button type="button" class="present-choice ${state[key].includes(item) ? "selected" : ""}" data-present-multi="${key}" data-present-value="${esc(item)}">${esc(item)}</button>`).join("");
    const presence = (key, id) => `<div class="present-distance"><p>How here does the present feel?</p><div class="present-distance-options"><button type="button" class="present-distance-card ${state[key] === 0 ? "selected" : ""}" data-present-presence="${key}" data-present-value="0"><strong>Far away</strong><span>The room or moment feels distant.</span></button><button type="button" class="present-distance-card ${state[key] === 1 ? "selected" : ""}" data-present-presence="${key}" data-present-value="1"><strong>Partly here</strong><span>I can connect with some of what is around me.</span></button><button type="button" class="present-distance-card ${state[key] === 2 ? "selected" : ""}" data-present-presence="${key}" data-present-value="2"><strong>Mostly here</strong><span>I can locate myself in the present.</span></button></div><span class="present-distance-line"><i style="width: ${state[key] * 50}%"></i></span><output id="${id}">${["Far away", "Partly here", "Mostly here"][state[key]]}</output></div>`;
    const anchorScene = () => `<div class="present-scene scene-${state.stage} focus-${Math.min(4, stages.indexOf(state.stage))}" aria-label="A quiet abstract room becoming clearer"><div class="present-room-outline"></div><div class="present-floor"></div><div class="present-nobody"><span></span></div><div class="present-object object-window">□</div><div class="present-object object-chair">⌒</div><div class="present-object object-lamp">◒</div><div class="present-sound-ring ring-one"></div><div class="present-sound-ring ring-two"></div><div class="present-sound-ring ring-three"></div></div>`;
    const nav = (nextLabel = "Continue") => `<div class="present-nav"><button type="button" class="button secondary" data-present-action="stop">I feel present enough to stop</button>${state.stage !== "start" ? "<button type=\"button\" class=\"button secondary\" data-present-action=\"back\">Back</button>" : ""}${nextLabel ? "<button type=\"button\" class=\"button\" data-present-action=\"next\">" + nextLabel + "</button>" : ""}</div>`;
    const summaryText = () => ["Orient to the Present", "", "Presence before: " + ["Far away", "Partly here", "Mostly here"][state.presenceBefore], "Lens: " + (state.lens || "Not selected"), "Look: " + (state.look || "Not selected"), "Nearest sound: " + (state.nearest || "Not selected"), "Farthest sound: " + (state.farthest || "Not selected"), "Contact: " + (state.contact || "Not selected"), "Place: " + (state.place || "Not selected"), "Time: " + (state.time || "Not selected"), "What I am doing: " + (state.doing || "Not selected"), "Present facts: " + (state.facts.join(", ") || "Not selected"), "Now versus then: " + (state.thenNow || "Not selected"), "Environment needs changing: " + (state.environment || "Not selected"), "Presence after: " + ["Far away", "Partly here", "Mostly here"][state.presenceAfter]].join("\\n");
    const stage = () => {
      if (state.stage === "start") return `<div class="present-stage-heading"><p class="eyebrow">Find the room again</p><h2>How far away does the present feel?</h2><p>Use this as a starting point, not a score. You may still feel distressed and become more present.</p></div>${presence("presenceBefore", "present-before-label")}<h3 class="present-question">Which route feels easiest?</h3><div class="present-choice-grid lens-grid">${choice("lens", ["Sight", "Sound", "Contact", "Movement", "Not sure"])}</div><div class="present-mode-row"><button type="button" class="chip ${state.mode === "guided" ? "selected" : ""}" data-present-mode="guided">Guided mode</button><button type="button" class="chip ${state.mode === "quiet" ? "selected" : ""}" data-present-mode="quiet">Quiet mode</button><button type="button" class="chip" data-present-action="fast">Quick orient</button></div><p class="present-note">${state.mode === "quiet" ? "Minimal words: look, listen, feel contact, locate yourself." : "You will follow one small sensory anchor at a time. Stop whenever you have enough."}</p><div class="present-nav">${state.lens ? "<button type=\"button\" class=\"button\" data-present-action=\"next\">Start with this route</button>" : ""}</div>`;
      if (state.stage === "look") return `<div class="present-stage-heading"><p class="eyebrow">LOOK</p><h2>Find one thing that is definitely here.</h2><p>Tap the closest match. You do not need to describe it in a sentence.</p></div>${anchorScene()}<div class="present-choice-grid">${choice("look", ["Something still", "Something moving", "Something bright", "Something dark", "Something near", "Something far", "Something familiar", "Something with a clear shape", "I would rather not use vision"])}</div>${state.look ? "<p class=\"present-followup\">What is it?</p><div class=\"present-choice-grid compact\">" + multiChoice("lookDetails", ["Colour", "Shape", "Texture", "Size", "Position", "Shadow", "Distance"]) + "</div>" : ""}${nav()}`;
      if (state.stage === "listen") return `<div class="present-stage-heading"><p class="eyebrow">LISTEN</p><h2>Which sound feels nearest?</h2><p>There is no need to search for a special sound. Notice what is already present.</p></div>${anchorScene()}<div class="present-choice-grid">${choice("nearest", ["Voices", "Silence", "Hum", "Traffic", "Music", "Movement", "Machine noise", "Something outside", "I would rather not use sound"])}</div><h3 class="present-question">Can you notice one farther away?</h3><div class="present-choice-grid compact">${choice("farthest", ["Outside", "Down the hall", "Across the room", "Very faint", "Not sure"])}</div>${nav()}`;
      if (state.stage === "contact") return `<div class="present-stage-heading"><p class="eyebrow">CONTACT</p><h2>Where is your body supported?</h2><p>Choose one point of contact. You can use movement instead if stillness is unhelpful.</p></div>${anchorScene()}<div class="present-choice-grid">${choice("contact", ["Feet on floor", "Back on chair", "Hands touching something", "Clothing on skin", "Blanket", "Object in hand", "Air on skin", "I would rather not use contact"])}</div><h3 class="present-question">What is it like?</h3><div class="present-choice-grid compact">${choice("contactQuality", ["Firm", "Soft", "Warm", "Cool", "Rough", "Smooth", "Moving", "Still"])}</div><h3 class="present-question">Would movement help?</h3><div class="present-choice-grid compact">${choice("movement", ["Stay still", "Stretch", "Stand", "Walk a few steps", "Press feet down", "Not sure"])}</div>${nav()}`;
      if (state.stage === "orient") return `<div class="present-stage-heading"><p class="eyebrow">ORIENT</p><h2>Where are you, and what is happening now?</h2><p>Choose concrete facts. You do not need to explain the whole situation.</p></div><div class="present-field-grid"><label class="field">Where are you?<select id="present-place"><option value="">Choose one</option>${presentPlaceOptions.map((item) => "<option " + (state.place === item ? "selected" : "") + ">" + esc(item) + "</option>").join("")}</select></label><label class="field">What part of the day is it?<select id="present-time"><option value="">Choose one</option>${presentTimeOptions.map((item) => "<option " + (state.time === item ? "selected" : "") + ">" + esc(item) + "</option>").join("")}</select></label><label class="field">What are you doing?<select id="present-doing"><option value="">Choose one</option>${presentDoingOptions.map((item) => "<option " + (state.doing === item ? "selected" : "") + ">" + esc(item) + "</option>").join("")}</select></label></div>${nav()}`;
      if (state.stage === "facts") return `<div class="present-stage-heading"><p class="eyebrow">PRESENT FACTS</p><h2>What is definitely true right now?</h2><p>Tap only what you can verify. Memory, anticipation and interpretation can stay separate.</p></div><div class="present-choice-grid">${multiChoice("facts", presentFactOptions)}</div><div class="present-then-now"><h3>Is your body reacting to now or to something else?</h3><div class="present-choice-grid compact">${choice("thenNow", ["Happening now", "A memory", "Anticipation", "Mixed", "Not sure"])}</div>${state.thenNow && state.thenNow !== "Happening now" ? "<p class=\"present-followup\">What is different about now?</p><div class=\"present-choice-grid compact\">" + multiChoice("nowDifferent", ["Different room", "Different people", "I am older now", "I can leave now", "I have my phone or support", "The event has ended", "Not sure yet"]) + "</div>" : ""}</div>${nav("Build present map")}`;
      return `<div class="present-stage-heading"><p class="eyebrow">RIGHT NOW</p><h2>You located yourself.</h2><p>${state.presenceAfter > state.presenceBefore ? "You reported feeling more present than when you started." : state.presenceAfter === state.presenceBefore ? "No major change yet. That is useful information too." : "The exercise felt less helpful. You can stop this approach or change the environment."}</p></div>${anchorScene()}<div class="present-map-grid"><div><span>Place</span><strong>${esc(state.place || "Not selected")}</strong></div><div><span>Time</span><strong>${esc(state.time || "Not selected")}</strong></div><div><span>Anchor</span><strong>${esc(state.look || state.nearest || "Not selected")}</strong></div><div><span>Contact</span><strong>${esc(state.contact || "Not selected")}</strong></div><div><span>Present fact</span><strong>${esc(state.facts[0] || "Not selected")}</strong></div><div><span>Now versus then</span><strong>${esc(state.thenNow || "Not selected")}</strong></div></div>${presence("presenceAfter", "present-after-label")}<h3 class="present-question">Does the environment itself need changing?</h3><div class="present-choice-grid compact">${choice("environment", ["No", "Yes, less input", "Yes, more space", "Yes, I want to leave", "Not sure"])}</div>${state.environment && state.environment !== "No" ? "<div class=\"present-handoff\"><strong>The room may be part of the problem.</strong><p>Orientation does not require staying still. You can change the environment or leave if that is what you need.</p><a class=\"button secondary\" href=\"#tool/quick-reset\">Open Quick Sensory Reset</a></div>" : ""}<section class="present-mood-after"><h3>Compare your overall mood</h3>${moodRatingMarkup({ id: "present-mood-after", outputId: "present-mood-after-value", buttonId: "present-mood-compare", heading: "How are you feeling now?", intro: "Optional: this compares overall mood, not whether you are calm.", buttonText: "Show the change" })}<div id="present-mood-comparison" hidden></div></section><div class="row present-result-actions"><button type="button" class="button" id="present-save-map">Save to My Maps</button><button type="button" class="button secondary" id="present-download-map">Download map</button><button type="button" class="button secondary" id="present-copy-map">Copy text</button></div><p id="present-result-status" class="fine" role="status"></p>`;
    };
    const render = () => {
      content.innerHTML = `<div class="present-workbench"><div class="present-progress"><span class="present-progress-line" style="width: ${Math.min(100, stages.indexOf(state.stage) * 17)}%"></span><span class="eyebrow">The room coming back into focus</span><strong>${state.stage === "summary" ? "Located" : state.stage.toUpperCase()}</strong></div>${stage()}</div>`;
      content.querySelectorAll("[data-present-choice]").forEach((button) => button.addEventListener("click", () => { state[button.dataset.presentChoice] = button.dataset.presentValue; render(); }));
      content.querySelectorAll("[data-present-multi]").forEach((button) => button.addEventListener("click", () => { const key = button.dataset.presentMulti; state[key] = state[key].includes(button.dataset.presentValue) ? state[key].filter((item) => item !== button.dataset.presentValue) : [...state[key], button.dataset.presentValue]; render(); }));
      content.querySelectorAll("[data-present-presence]").forEach((button) => button.addEventListener("click", () => { state[button.dataset.presentPresence] = Number(button.dataset.presentValue); render(); }));
      content.querySelectorAll("[data-present-mode]").forEach((button) => button.addEventListener("click", () => { state.mode = button.dataset.presentMode; render(); }));
      content.querySelector("#present-place")?.addEventListener("change", (event) => { state.place = event.target.value; });
      content.querySelector("#present-time")?.addEventListener("change", (event) => { state.time = event.target.value; });
      content.querySelector("#present-doing")?.addEventListener("change", (event) => { state.doing = event.target.value; });
      content.querySelectorAll("[data-present-action]").forEach((button) => button.addEventListener("click", () => {
        const value = button.dataset.presentAction;
        if (value === "fast") { state.lens = "Contact"; state.stage = "summary"; state.presenceAfter = Math.max(state.presenceBefore, 1); state.contact = "Feet on floor"; state.facts = ["I am here"]; render(); return; }
        if (value === "stop") { state.stage = "summary"; state.presenceAfter = state.presenceBefore; render(); return; }
        if (value === "back") { state.stage = stages[Math.max(0, stages.indexOf(state.stage) - 1)]; render(); return; }
        if (value === "next") { if (state.stage === "start" && !state.lens) return; state.stage = stages[Math.min(stages.length - 1, stages.indexOf(state.stage) + 1)]; render(); }
      }));
      if (state.stage === "summary") {
        bindMoodRating(content, { id: "present-mood-after", outputId: "present-mood-after-value", buttonId: "present-mood-compare", heading: "How are you feeling now?", intro: "Optional: this compares overall mood, not whether you are calm.", buttonText: "Show the change", onSubmit: (moodAfter) => { state.moodAfter = moodAfter; const comparison = content.querySelector("#present-mood-comparison"); comparison.innerHTML = Number.isFinite(moodBefore) ? moodComparisonMarkup(moodBefore, moodAfter) : `<p>Your optional rating now: ${moodAfter} / 10. There is no before rating to compare.</p>`; comparison.hidden = false; } });
        const entry = { title: "Orient to the Present", tool: "grounding", answers: JSON.parse(JSON.stringify(state)), moodCheck: state.moodAfter === null ? null : { before: moodBefore, after: state.moodAfter } };
        content.querySelector("#present-save-map")?.addEventListener("click", () => { try { saveMap(entry); content.querySelector("#present-result-status").textContent = "Saved on this device."; } catch { content.querySelector("#present-result-status").textContent = "This browser could not save the map."; } });
        content.querySelector("#present-download-map")?.addEventListener("click", () => downloadText("orient-to-the-present.txt", summaryText()));
        content.querySelector("#present-copy-map")?.addEventListener("click", async () => { try { await navigator.clipboard.writeText(summaryText()); content.querySelector("#present-result-status").textContent = "Copied."; } catch { content.querySelector("#present-result-status").textContent = "Copy was blocked by this browser. Use Download instead."; } });
      }
    };
    render();
  }
}

function renderQuickSensoryReset(root, tool) {
  root.innerHTML = `<div class="wrap tool-page sensory-reset-page"><a class="back-link" href="#tools">← All tools</a><section class="tool-heading"><p class="eyebrow">Calm & sensory / Tune the system</p><h1>${esc(tool.title)}</h1><p class="lead">${esc(tool.short)}</p><p class="privacy-note">Your choices stay in this browser unless you choose “Save to My Maps”. This describes what you notice; it does not diagnose why it is happening.</p></section><section id="sensory-reset-mood-gate">${moodRatingMarkup({ id: "sensory-reset-mood-before", outputId: "sensory-reset-mood-before-value", buttonId: "sensory-reset-mood-start", heading: "How are you feeling before you begin?", intro: "This is the existing starting check. You can compare it at the end if useful.", buttonText: "Open the sensory mixer" })}</section><div id="sensory-reset-content" hidden></div><div class="tool-next row"><a class="chip" href="#tool/state-check">Body & State Check</a><a class="chip" href="#tool/body-check">Body Check</a><a class="chip" href="#account/maps">My Maps</a></div></div>`;
  bindMoodRating(root, { id: "sensory-reset-mood-before", outputId: "sensory-reset-mood-before-value", buttonId: "sensory-reset-mood-start", onSubmit: (moodBefore) => { root.querySelector("#sensory-reset-mood-gate").hidden = true; const content = root.querySelector("#sensory-reset-content"); content.hidden = false; mountSensoryReset(content, moodBefore); } });

  function mountSensoryReset(content, moodBefore) {
    const stages = ["entry", "identify", "mixer", "plan", "experiment", "summary"];
    const state = { stage: "entry", route: "", system: "", intrusive: "", direction: "", sliders: { sound: 0, light: 0, people: 0, movement: 0, touch: 0, temperature: 0, clutter: 0 }, location: "", capacity: "", canChange: "", social: "", space: "", discreet: false, tested: false, result: "", loadBefore: 3, loadAfter: 3, note: "", moodAfter: null };
    const pick = (key, value) => state[key] === value ? "selected" : "";
    const choices = (key, options) => options.map((item) => `<button type="button" class="sensory-choice ${pick(key, item)}" data-sensory-choice="${key}" data-sensory-value="${esc(item)}">${esc(item)}</button>`).join("");
    const load = (key, id) => `<label class="sensory-load-meter">How loaded does your system feel?<output id="${id}-value">${sensoryLoadLabels[state[key]]}</output><input id="${id}" type="range" min="0" max="4" value="${state[key]}"><span><i>Empty</i><i>Balanced</i><i>Overloaded</i></span></label>`;
    const action = (label, value, extra = "") => `<button type="button" class="button ${extra}" data-sensory-action="${value}">${label}</button>`;
    const optionList = (items, current) => items.map((item) => "<option " + (current === item ? "selected" : "") + ">" + esc(item) + "</option>").join("");
    const sliderList = () => sensorySliderFields.map(([key, label]) => "<label class=\"sensory-slider\"><span>" + label + "</span><output id=\"sensory-slider-" + key + "-value\">" + (state.sliders[key] === 0 ? "comfortable" : state.sliders[key] < 0 ? "less" : "more") + "</output><input type=\"range\" min=\"-2\" max=\"2\" value=\"" + state.sliders[key] + "\" data-sensory-slider=\"" + key + "\" aria-label=\"" + label + " input\"></label>").join("");
    const plan = () => {
      if (state.discreet) return "Press your feet into the floor and adjust your posture discreetly for 30–60 seconds.";
      if (state.capacity === "Almost none") return "Put one source of input down or move one step toward a quieter, less demanding position.";
      if (state.canChange === "No") return state.direction === "More input" ? "Press your hands together, move your feet or use familiar sound if available." : "Soften your visual focus, adjust posture or reduce one input you can control.";
      if (state.intrusive === "Sound" && state.direction === "Less input") return "Reduce one source of sound for 60 seconds.";
      if (state.intrusive === "Light" && state.direction === "Less input") return "Move to slightly dimmer light or soften one bright source.";
      if (state.intrusive === "People" && state.direction === "Less input") return "Move toward the edge of the space or create a little physical distance.";
      if ((state.intrusive === "Movement" || state.system === "Restless") && state.direction === "More input") return "Stand, walk or move gently for 60 seconds.";
      if (state.system === "Flat / shut down" || state.direction === "More input") return "Add one gentle source of input: movement, familiar music or texture.";
      if (state.direction === "Pause and orient") return "Look around slowly, feel your feet or seat, and notice one stable object.";
      if (state.direction === "Different input") return "Change one quality of input: familiar sound, fresh air, a different seat or softer texture.";
      return "Reduce one source of demand for 60 seconds, then check what changed.";
    };
    const resultButtons = () => sensoryResultOptions.map((item) => "<button type=\"button\" class=\"sensory-choice " + pick("result", item) + "\" data-sensory-result=\"" + esc(item) + "\">" + esc(item) + "</button>").join("");
    const identifyStage = () => `<div class="sensory-stage-heading"><p class="eyebrow">1 / Locate the mismatch</p><h2>What is your system doing right now?</h2><p>Choose the closest description, not a diagnosis.</p></div><div class="sensory-choice-grid">${choices("system", sensoryStateOptions)}</div><h3 class="sensory-question">What feels most intrusive or absent?</h3><div class="sensory-choice-grid">${choices("intrusive", sensoryIntrusiveOptions)}</div>${state.intrusive === "Pain or urgent physical symptoms" ? "<div class=\"sensory-safety-notice\"><strong>This may need medical attention rather than a sensory reset.</strong><p>If you have severe pain, breathing difficulty, faintness, new neurological symptoms or severe allergic-type symptoms, stop here and seek urgent help.</p></div>" : ""}<p class="sensory-support-copy">Usually liking quiet is not the same as quiet helping right now. We are mapping this moment first.</p>${load("loadBefore", "sensory-load-identify")}<div class="sensory-nav">${action("Back", "back", "secondary")}${action("Continue", "next")}</div>`;
    const planExtras = () => (state.intrusive === "People" ? "<h3 class=\"sensory-question\">What kind of social presence would help?</h3><div class=\"sensory-choice-grid compact\">" + choices("social", ["Someone talking to me", "Someone nearby but quiet", "Reassurance", "Practical help", "No one right now"]) + "</div>" : "") + (state.direction === "Less input" ? "<h3 class=\"sensory-question\">What does space mean here?</h3><div class=\"sensory-choice-grid compact\">" + choices("space", ["Less noise", "Fewer people", "Physical distance", "No touch", "Less demand", "No talking", "Visual privacy"]) + "</div>" : "");
    const summaryText = () => ["Quick Sensory Reset", "", "System state: " + (state.system || "Not selected"), "Most intrusive: " + (state.intrusive || "Not selected"), "Direction: " + (state.direction || "Not selected"), "Location: " + (state.location || "Not selected"), "Capacity: " + (state.capacity || "Not selected"), "Tried: " + plan(), "Before load: " + sensoryLoadLabels[state.loadBefore], "Result: " + (state.result || "Not recorded"), "After load: " + sensoryLoadLabels[state.loadAfter], "Note: " + (state.note || "None")].join("\\n");
    const stage = () => {
      if (state.stage === "entry") return `<div class="sensory-stage-heading"><p class="eyebrow">Tune, do not diagnose</p><h2>What does your system need more or less of?</h2><p>Start with the direction that feels closest. You can change your mind later.</p></div><div class="sensory-route-grid"><button type="button" class="sensory-route-card ${state.direction === "Less input" ? "selected" : ""}" data-sensory-direction="Less input"><strong>LESS</strong><span>Everything is too much.</span></button><button type="button" class="sensory-route-card ${state.direction === "More input" ? "selected" : ""}" data-sensory-direction="More input"><strong>MORE</strong><span>I need stimulation or movement.</span></button><button type="button" class="sensory-route-card ${state.direction === "Pause and orient" ? "selected" : ""}" data-sensory-direction="Pause and orient"><strong>PAUSE</strong><span>I do not know yet.</span></button></div><button type="button" class="sensory-emergency" data-sensory-action="fast"><strong>I need something fast</strong><span>Skip reflection and try a 20–30 second reset.</span></button>${load("loadBefore", "sensory-load-before")}<div class="sensory-nav">${state.direction ? action("Continue", "next") : ""}</div>`;
      if (state.stage === "identify") return identifyStage();
      if (state.stage === "mixer") return `<div class="sensory-stage-heading"><p class="eyebrow">2 / Tune the inputs</p><h2>How does the environment feel?</h2><p>These are current conditions, not fixed preferences. Move only the sliders that seem relevant.</p></div><div class="sensory-mixer">${sliderList()}</div><p class="sensory-support-copy">Less, more or different input can all be useful. The goal is a better match, not always less stimulation.</p><div class="sensory-nav">${action("Back", "back", "secondary")}${action("Continue", "next")}</div>`;
      if (state.stage === "plan") return `<div class="sensory-stage-heading"><p class="eyebrow">3 / Make it feasible</p><h2>What can you change right now?</h2><p>Choose the smallest option that fits your setting and capacity.</p></div><div class="sensory-field-grid"><label class="field">Where are you?<select id="sensory-location"><option value="">Choose one</option>${optionList(sensoryLocations, state.location)}</select></label><label class="field">How much capacity do you have?<select id="sensory-capacity"><option value="">Choose one</option>${optionList(sensoryCapacity, state.capacity)}</select></label></div><h3 class="sensory-question">Can you change the environment?</h3><div class="sensory-choice-grid compact">${choices("canChange", ["Yes", "Partly", "No"])}</div>${planExtras()}<div class="sensory-toggle-row"><button type="button" class="chip ${state.discreet ? "selected" : ""}" data-sensory-action="toggle-discreet">I need something discreet</button><button type="button" class="chip" data-sensory-action="familiar">Something familiar may help</button></div><div class="sensory-plan-card"><span>Smallest useful experiment</span><strong>${esc(plan())}</strong><p>Try the cheapest, easiest change first. One thing at a time.</p></div><div class="sensory-nav">${action("Back", "back", "secondary")}${action("Try one small thing", "next")}</div>`;
      if (state.stage === "experiment") return `<div class="sensory-stage-heading"><p class="eyebrow">4 / Change one variable</p><h2>Try this, then compare.</h2><p>Stop, change or skip it if it feels unhelpful. Breathing is optional.</p></div><div class="sensory-experiment-card"><span>Try for 30–90 seconds</span><h3>${esc(plan())}</h3>${state.tested ? "<div class=\"sensory-result-block\"><strong>What changed?</strong><div class=\"sensory-result-grid\">" + resultButtons() + "</div>" + load("loadAfter", "sensory-load-after") + "<label class=\"field\">What did you notice?<textarea id=\"sensory-note\" rows=\"3\" placeholder=\"The urge changed, the body changed, nothing changed...\">" + esc(state.note) + "</textarea></label></div>" : "<button type=\"button\" class=\"button\" data-sensory-action=\"test\">Start the 60-second test</button>"}</div><div class="sensory-nav">${action("Back", "back", "secondary")}${state.tested ? action("Build my reset map", "next") : action("Skip the experiment", "next", "secondary")}</div>`;
      return `<div class="sensory-stage-heading"><p class="eyebrow">Your reset map</p><h2>Notice the mismatch, then update the map.</h2><p>${state.result === "Much better" || state.result === "A little better" ? "This change seemed useful in this moment. Keep it as a possibility, not a rule." : "The first test did not clearly help. That is information too—you may need a different direction or no intervention."}</p></div><div class="sensory-before-after"><article><span>Before</span><strong>${sensoryLoadLabels[state.loadBefore]}</strong><small>Reported system load</small></article><div class="sensory-comparison-line"></div><article><span>After</span><strong>${state.tested ? sensoryLoadLabels[state.loadAfter] : "Not tested"}</strong><small>After one variable changed</small></article></div><div class="sensory-summary-grid"><div><span>Direction</span><strong>${esc(state.direction || "Pause and orient")}</strong></div><div><span>Most intrusive</span><strong>${esc(state.intrusive || "Not sure")}</strong></div><div><span>Tried</span><strong>${esc(plan())}</strong></div><div><span>Result</span><strong>${esc(state.result || "Not recorded")}</strong></div></div><div class="sensory-takeaway"><span>Useful takeaway</span><p>${state.result === "Much better" || state.result === "A little better" ? "A small change in the environment or input seemed to help more than forcing yourself to calm down." : "You do not have to conclude that the problem is you. This variable simply did not give a clear signal."}</p></div><section class="sensory-mood-after"><h3>Compare your overall mood</h3>${moodRatingMarkup({ id: "sensory-reset-mood-after", outputId: "sensory-reset-mood-after-value", buttonId: "sensory-reset-mood-compare", heading: "How are you feeling now?", intro: "Optional: this compares overall mood, not whether the situation is solved.", buttonText: "Show the change" })}<div id="sensory-reset-mood-comparison" hidden></div></section><div class="row sensory-result-actions"><button type="button" class="button" id="sensory-save-map">Save to My Maps</button><button type="button" class="button secondary" id="sensory-download-map">Download map</button><button type="button" class="button secondary" id="sensory-copy-map">Copy text</button></div><p id="sensory-result-status" class="fine" role="status"></p>`;
    };
    const render = () => {
      content.innerHTML = `<div class="sensory-reset-workbench"><div class="sensory-progress"><span class="eyebrow">Quick sensory reset</span><strong>${state.stage === "entry" ? "Start" : state.stage === "summary" ? "Learn" : "Step " + stages.indexOf(state.stage)}</strong></div>${stage()}</div>`;
      content.querySelectorAll("[data-sensory-direction]").forEach((button) => button.addEventListener("click", () => { state.direction = button.dataset.sensoryDirection; render(); }));
      content.querySelectorAll("[data-sensory-choice]").forEach((button) => button.addEventListener("click", () => { state[button.dataset.sensoryChoice] = button.dataset.sensoryValue; render(); }));
      content.querySelectorAll("[data-sensory-result]").forEach((button) => button.addEventListener("click", () => { state.result = button.dataset.sensoryResult; render(); }));
      content.querySelectorAll("[data-sensory-slider]").forEach((input) => input.addEventListener("input", (event) => { state.sliders[event.target.dataset.sensorySlider] = Number(event.target.value); const value = Number(event.target.value); content.querySelector("#sensory-slider-" + event.target.dataset.sensorySlider + "-value").textContent = value === 0 ? "comfortable" : value < 0 ? "less" : "more"; }));
      content.querySelector("#sensory-location")?.addEventListener("change", (event) => { state.location = event.target.value; });
      content.querySelector("#sensory-capacity")?.addEventListener("change", (event) => { state.capacity = event.target.value; });
      content.querySelector("#sensory-note")?.addEventListener("input", (event) => { state.note = event.target.value; });
      content.querySelector("#sensory-load-before")?.addEventListener("input", (event) => { state.loadBefore = Number(event.target.value); content.querySelector("#sensory-load-before-value").textContent = sensoryLoadLabels[state.loadBefore]; });
      content.querySelector("#sensory-load-identify")?.addEventListener("input", (event) => { state.loadBefore = Number(event.target.value); content.querySelector("#sensory-load-identify-value").textContent = sensoryLoadLabels[state.loadBefore]; });
      content.querySelector("#sensory-load-after")?.addEventListener("input", (event) => { state.loadAfter = Number(event.target.value); content.querySelector("#sensory-load-after-value").textContent = sensoryLoadLabels[state.loadAfter]; });
      content.querySelectorAll("[data-sensory-action]").forEach((button) => button.addEventListener("click", () => {
        const value = button.dataset.sensoryAction;
        if (value === "toggle-discreet") { state.discreet = !state.discreet; render(); return; }
        if (value === "familiar") { state.direction = "Different input"; render(); return; }
        if (value === "fast") { state.direction = "Pause and orient"; state.stage = "experiment"; render(); return; }
        if (value === "test") { state.tested = true; render(); return; }
        if (value === "back") { state.stage = stages[Math.max(0, stages.indexOf(state.stage) - 1)]; render(); return; }
        if (value === "next") { if (state.stage === "entry" && !state.direction) return; if (state.stage === "plan" && !state.capacity) state.capacity = "A little"; state.stage = stages[Math.min(stages.length - 1, stages.indexOf(state.stage) + 1)]; render(); }
      }));
      if (state.stage === "summary") {
        bindMoodRating(content, { id: "sensory-reset-mood-after", outputId: "sensory-reset-mood-after-value", buttonId: "sensory-reset-mood-compare", heading: "How are you feeling now?", intro: "Optional: this compares overall mood, not whether the situation is solved.", buttonText: "Show the change", onSubmit: (moodAfter) => { state.moodAfter = moodAfter; const comparison = content.querySelector("#sensory-reset-mood-comparison"); comparison.innerHTML = Number.isFinite(moodBefore) ? moodComparisonMarkup(moodBefore, moodAfter) : `<p>Your optional rating now: ${moodAfter} / 10. There is no before rating to compare.</p>`; comparison.hidden = false; } });
        const entry = { title: "Quick Sensory Reset", tool: "quick-reset", answers: JSON.parse(JSON.stringify(state)), moodCheck: state.moodAfter === null ? null : { before: moodBefore, after: state.moodAfter } };
        content.querySelector("#sensory-save-map")?.addEventListener("click", () => { try { saveMap(entry); content.querySelector("#sensory-result-status").textContent = "Saved on this device."; } catch { content.querySelector("#sensory-result-status").textContent = "This browser could not save the map."; } });
        content.querySelector("#sensory-download-map")?.addEventListener("click", () => downloadText("quick-sensory-reset.txt", summaryText()));
        content.querySelector("#sensory-copy-map")?.addEventListener("click", async () => { try { await navigator.clipboard.writeText(summaryText()); content.querySelector("#sensory-result-status").textContent = "Copied."; } catch { content.querySelector("#sensory-result-status").textContent = "Copy was blocked by this browser. Use Download instead."; } });
      }
    };
    render();
  }
}

function renderCloserFeelingsCheckIn(root, tool) {
  root.innerHTML = `<div class="wrap tool-page closer-feelings-page"><a class="back-link" href="#tools">← All tools</a><section class="tool-heading"><p class="eyebrow">Feel & notice / Build a clearer map</p><h1>${esc(tool.title)}</h1><p class="lead">${esc(tool.short)}</p><p class="privacy-note">Your choices stay in this browser unless you choose “Save to My Maps”. There is no single correct feeling, and uncertainty is useful information.</p></section><section id="closer-mood-gate">${moodRatingMarkup({ id: "closer-mood-before", outputId: "closer-mood-before-value", buttonId: "closer-mood-start", heading: "How are you feeling before you begin?", intro: "This is the existing starting check. We will compare it with the end if you choose to rate again.", buttonText: "Open the closer feelings map" })}</section><div id="closer-feelings-content" hidden></div><div class="tool-next row"><a class="chip" href="#compass">Emotion Compass</a><a class="chip" href="#tool/body-check">Body Check</a><a class="chip" href="#account/maps">My Maps</a></div></div>`;
  bindMoodRating(root, { id: "closer-mood-before", outputId: "closer-mood-before-value", buttonId: "closer-mood-start", onSubmit: (moodBefore) => { root.querySelector("#closer-mood-gate").hidden = true; const content = root.querySelector("#closer-feelings-content"); content.hidden = false; mountCloserFeelings(content, moodBefore); } });

  function mountCloserFeelings(content, moodBefore) {
    const stages = ["choose", "context", "body", "urge", "meaning", "choice", "micro", "summary"];
    const stageNames = { choose: "Feeling", context: "Context", body: "Body", urge: "Urge", meaning: "What may matter", choice: "Choice", micro: "Test", summary: "Map" };
    const state = { stage: "choose", feeling: "", feelingTwo: "", certainty: "", context: [], contextNote: "", body: [], urge: [], meaning: [], meaningNote: "", help: [], chosenAction: "", experimentMode: "observe", microChoice: "", microResult: "", experimentChange: "", interpretationShift: "", intensityBefore: 2, intensityAfter: 2, moodAfter: null };
    const selected = (list, value) => Array.isArray(list) && list.includes(value) ? "selected" : "";
    const toggle = (key, value) => { state[key] = state[key].includes(value) ? state[key].filter((item) => item !== value) : [...state[key], value]; render(); };
    const stageIndex = () => stages.indexOf(state.stage);
    const move = (next) => { state.stage = next || stages[Math.min(stageIndex() + 1, stages.length - 1)]; render(); content.querySelector(".closer-stage-heading")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
    const currentFeeling = () => state.feeling || "Not named yet";
    const listText = (items) => items.length ? items.join(", ") : "Not selected";
    const branch = (label, value, kind = "") => `<div class="closer-branch ${kind}"><span>${esc(label)}</span><strong>${esc(value || "Not added yet")}</strong></div>`;
    const summaryBranch = (label, value, stage) => `<button type="button" class="closer-summary-branch" data-closer-edit="${stage}"><span>${esc(label)}</span><strong>${esc(value || "Not added yet")}</strong><small>Revisit this branch ↗</small></button>`;
    const mapHtml = () => `<div class="closer-map-panel"><div class="closer-map-kicker">Your feeling map</div><div class="closer-map"><div class="closer-map-orbit orbit-one"></div><div class="closer-map-orbit orbit-two"></div><div class="closer-feeling-orb"><span>FEELING</span><strong>${esc(currentFeeling())}</strong>${state.feelingTwo ? `<small>+ ${esc(state.feelingTwo)}</small>` : ""}</div><div class="closer-branches">${branch("Context", listText(state.context), state.context.length ? "is-filled" : "")}${branch("Body", listText(state.body), state.body.length ? "is-filled" : "")}${branch("Urge", listText(state.urge), state.urge.length ? "is-filled" : "")}${branch("What may matter", listText(state.meaning), state.meaning.length ? "is-filled" : "")}${branch("Help", listText(state.help), state.help.length ? "is-filled" : "")}</div></div><div class="closer-map-foot"><span>${stageIndex() + 1} of ${stages.length - 1} steps</span><span>${state.certainty === "not sure" ? "Uncertainty is allowed" : "Add only what is useful"}</span></div></div>`;
    const stepper = () => `<div class="closer-stepper" aria-label="Closer feelings check-in progress">${stages.slice(0, -1).map((stage, index) => `<span class="${index <= stageIndex() ? "is-done" : ""} ${stage === state.stage ? "is-current" : ""}"><b>${index + 1}</b>${stageNames[stage]}</span>`).join("")}</div>`;
    const choices = (key, options, multi = true) => `<div class="closer-choice-grid">${options.map((option) => `<button type="button" class="closer-choice ${selected(state[key], option)}" data-closer-choice="${esc(key)}" data-closer-value="${esc(option)}" aria-pressed="${state[key].includes(option)}"><span>${esc(option)}</span>${state[key].includes(option) ? "<small>Added</small>" : ""}</button>`).join("")}</div>`;
    const intensity = (key, id) => `<label class="closer-intensity">How intense is this feeling right now?<output id="${id}-value">${state[key]} / 4</output><input id="${id}" type="range" min="0" max="4" value="${state[key]}"></label>`;
    const microPrompt = () => {
      if (state.body.some((item) => ["Heavy", "Tired"].includes(item))) return state.experimentMode === "act" ? "Try one minute of rest or lower stimulation, then notice what changes." : "Observe the heaviness or tiredness for 60 seconds without trying to change it, then notice what shifts.";
      if (state.body.includes("Restless")) return state.experimentMode === "act" ? "Stand up and move gently for 60 seconds, then notice whether the restless energy changes." : "Notice the restless energy for 60 seconds without directing it, then see whether it changes on its own.";
      if (state.meaning.includes("I need clarity")) return state.experimentMode === "act" ? "Write the one question you actually need answered, without trying to solve everything." : "Notice the pull toward clarity for 60 seconds, then ask what information is genuinely missing.";
      if (state.urge.some((item) => ["Withdraw", "Leave"].includes(item))) return "Take 60 seconds of space, then notice whether the pull to withdraw changes.";
      if (state.urge.includes("Seek reassurance")) return "Wait 60 seconds, then name the exact reassurance or information you want.";
      if (state.urge.includes("Fix it")) return "Write down the one part of this situation you can actually change.";
      if (state.urge.includes("Speak")) return "Draft one clear sentence, but do not send it yet. Notice what you want the sentence to do.";
      return "Change your posture or place for 60 seconds, then check whether the feeling has shifted at all.";
    };
    const synthesis = () => {
      if (!state.feeling && !state.context.length && !state.body.length && !state.urge.length) return "You left the feeling open, which is still a result. The map shows where you can notice next.";
      const urge = state.urge[0] ? `the urge to ${state.urge[0].toLowerCase()}` : "the pull to respond";
      const meaning = state.meaning[0] ? ` You linked it with ${state.meaning[0].toLowerCase()}.` : " You have not forced a meaning before it is clear.";
      const experiment = state.experimentChange === "Urge got weaker" ? " The urge became less urgent, even if the feeling itself remained." : state.experimentChange === "Feeling changed" ? " The feeling itself shifted during the experiment." : state.experimentChange === "Body changed" ? " Your body signal shifted, which gives you one changeable part of the experience to keep noticing." : state.experimentChange === "Nothing changed" ? " Nothing shifted in that short test, which is useful information rather than a failed exercise." : "";
      return `The feeling became more specific when you separated the body signal from ${urge}. That does not tell you what you must do; it gives you more room to choose.${meaning}${experiment}`;
    };
    const summaryText = () => [`Closer Feelings Check-In`, ``, `Feeling: ${currentFeeling()}${state.feelingTwo ? ` + ${state.feelingTwo}` : ""}`, `Context: ${listText(state.context)}${state.contextNote ? ` — ${state.contextNote}` : ""}`, `Body: ${listText(state.body)}`, `Urge: ${listText(state.urge)}`, `Chosen action: ${state.chosenAction || "Not chosen"}`, `What may matter: ${listText(state.meaning)}${state.meaningNote ? ` — ${state.meaningNote}` : ""}`, `What might help: ${listText(state.help)}`, `Experiment mode: ${state.experimentMode}`, `Micro-experiment: ${state.microChoice || "Not tried"}`, `What changed: ${state.experimentChange || "Not recorded"}`, `Did interpretation change: ${state.interpretationShift || "Not recorded"}`, `Feeling intensity: ${state.intensityBefore}/4 before${state.microResult ? `, ${state.intensityAfter}/4 after` : ""}`, ``, synthesis(), ``, `Nothing here has to be resolved right now. The map is enough.`, ``, `Mood before: ${moodBefore}/10${state.moodAfter === null ? "" : `\nMood after: ${state.moodAfter}/10`}`].join("\n");
    const bodyChoices = () => Object.entries(closerBodyGroups).map(([group, options]) => `<div class="closer-body-choice-group"><span class="closer-choice-heading">${group}</span>${options.map((option) => `<button type="button" class="closer-choice ${selected(state.body, option)}" data-closer-choice="body" data-closer-value="${esc(option)}" aria-pressed="${state.body.includes(option)}"><span>${esc(option)}</span>${state.body.includes(option) ? "<small>Added</small>" : ""}</button>`).join("")}</div>`).join("");
    const experimentPanel = () => {
      const changes = ["Urge got stronger", "Urge got weaker", "Body changed", "Feeling changed", "Nothing changed", "Not sure"];
      const interpretations = ["Yes", "Slightly", "No", "Not sure"];
      const changeButtons = changes.map((item) => "<button type=\"button\" class=\"closer-mini-choice " + (state.experimentChange === item ? "selected" : "") + "\" data-closer-experiment-change=\"" + esc(item) + "\">" + esc(item) + "</button>").join("");
      const interpretationButtons = interpretations.map((item) => "<button type=\"button\" class=\"closer-mini-choice " + (state.interpretationShift === item ? "selected" : "") + "\" data-closer-interpretation=\"" + esc(item) + "\">" + esc(item) + "</button>").join("");
      return `<div class="closer-stage-heading"><p class="eyebrow">7 / Test one small thing</p><h2>Would you like to see what changes the map?</h2><p>This is a gentle experiment, not a demand to calm down or solve the situation.</p><div class="closer-experiment-modes"><button type="button" class="closer-experiment-mode ${state.experimentMode === "observe" ? "selected" : ""}" data-closer-experiment-mode="observe"><strong>Observe for 60 seconds</strong><span>Notice what changes without intervening.</span></button><button type="button" class="closer-experiment-mode ${state.experimentMode === "act" ? "selected" : ""}" data-closer-experiment-mode="act"><strong>Try one small action</strong><span>Do something tiny, then compare.</span></button></div><div class="closer-experiment-card"><span class="eyebrow">Adaptive 60-second experiment</span><h3>${esc(microPrompt())}</h3><p>${state.microResult ? "Notice what happened, then record the new intensity below." : "Try it only if it feels appropriate. You can skip it."}</p>${state.microResult ? intensity("intensityAfter", "closer-intensity-after") : ""}</div>${state.microResult ? "<div class=\"closer-experiment-result\"><span>What changed?</span><div class=\"closer-mini-choice-grid\">" + changeButtons + "</div><span>Did your interpretation change at all?</span><div class=\"closer-mini-choice-grid\">" + interpretationButtons + "</div><label class=\"field\"><span>What changed the map?</span><textarea id=\"closer-micro-note\" rows=\"3\" placeholder=\"Posture, information, reassurance, memory, space...\">" + esc(state.microChoice) + "</textarea></label></div>" : ""}</div>`;
    };
    const summaryPanel = () => `<div class="closer-stage-heading"><p class="eyebrow">Your map / Notice, differentiate, decide</p><h2>Here is what you built.</h2><p>${esc(synthesis())}</p><p class="closer-edit-hint">Click a branch to revisit it. Nothing here has to be resolved right now—the map is enough.</p></div><div class="closer-summary-grid">${summaryBranch("Feeling", currentFeeling() + (state.feelingTwo ? " + " + state.feelingTwo : ""), "choose")}${summaryBranch("Context", listText(state.context), "context")}${summaryBranch("Body", listText(state.body), "body")}${summaryBranch("Urge", listText(state.urge), "urge")}${summaryBranch("Chosen action", state.chosenAction || "Not chosen", "choice")}${summaryBranch("What may matter", listText(state.meaning), "meaning")}${summaryBranch("What might help", listText(state.help), "summary")}</div><div class="closer-before-after"><article><span>Before</span><strong>${state.intensityBefore} / 4</strong><small>First feeling state</small></article><div class="closer-comparison-line" aria-hidden="true"></div><article><span>Current</span><strong>${state.microResult ? state.intensityAfter + " / 4" : "Not tested"}</strong><small>${state.microResult ? "After the small experiment" : "You chose not to force a test"}</small></article></div><div class="closer-help-pick"><h3>What might support you now?</h3>${choices("help", closerHelpOptions)}</div><div class="closer-synthesis"><span>Careful synthesis</span><p>${esc(synthesis())}</p></div><section class="closer-mood-after"><h3>Compare your overall mood</h3>${moodRatingMarkup({ id: "closer-mood-after", outputId: "closer-mood-after-value", buttonId: "closer-mood-compare", heading: "How are you feeling now?", intro: "This is optional. It compares overall mood, not whether the situation is solved.", buttonText: "Show the change" })}<div id="closer-mood-comparison" hidden></div></section><div class="row closer-result-actions"><button type="button" class="button" id="closer-save-map">Save to My Maps</button><button type="button" class="button secondary" id="closer-download-map">Download map</button><button type="button" class="button secondary" id="closer-copy-map">Copy text</button></div><p id="closer-result-status" class="fine" role="status"></p>`;
    const choiceButton = (label, action, extra = "") => `<button type="button" class="button ${extra}" data-closer-action="${action}">${label}</button>`;
    const stageBody = () => {
      if (state.stage === "choose") return `<div class="closer-stage-heading"><p class="eyebrow">1 / Name it lightly</p><h2>What feeling is asking for your attention?</h2><p>Choose the closest word. It can be approximate. You can add a second feeling later if two are present.</p></div><div class="closer-feeling-picker">${closerFeelingOptions.map((item) => `<button type="button" class="closer-feeling-chip ${state.feeling === item ? "selected" : ""}" data-closer-feeling="${esc(item)}">${esc(item)}</button>`).join("")}</div><div class="closer-custom-row"><label class="field">Or use your own word<input id="closer-custom-feeling" value="" placeholder="e.g. flat, torn, tender"></label>${choiceButton("Add this feeling", "custom-feeling", "secondary")}</div><div class="closer-custom-row closer-second-feeling-row"><label class="field">Are two feelings present?<input id="closer-feeling-two" value="" placeholder="Optional second feeling"></label>${choiceButton("Add a second", "second-feeling", "secondary")}</div>${intensity("intensityBefore", "closer-intensity-before")}<div class="closer-uncertainty-row"><button type="button" class="chip ${state.certainty === "not sure" ? "selected" : ""}" data-closer-certainty="not sure">I’m not sure yet</button><button type="button" class="chip ${state.certainty === "clear" ? "selected" : ""}" data-closer-certainty="clear">I know the feeling</button></div><p class="closer-route-note">${state.certainty === "not sure" ? "That narrows the task. We’ll start with something concrete instead of making you guess." : state.feelingTwo ? `Both ${esc(state.feeling)} and ${esc(state.feelingTwo)} can stay visible.` : "You are not agreeing with the feeling forever—just giving the moment a working name."}</p>`;
      if (state.stage === "context") return `<div class="closer-stage-heading"><p class="eyebrow">2 / Place it</p><h2>What was around the feeling?</h2><p>Tap anything that gives the moment a little shape. Skip what does not fit.</p></div>${choices("context", closerContextOptions)}<label class="field">A few words, if useful<textarea id="closer-context-note" rows="3" placeholder="What was happening just before it changed?">${esc(state.contextNote)}</textarea></label>`;
      if (state.stage === "body") return `<div class="closer-stage-heading"><p class="eyebrow">3 / Notice the body</p><h2>What is your body doing?</h2><p>You do not need to explain the sensation. A rough signal is enough. Tap a body area or choose from the quick lists.</p><div class="closer-body-visual ${state.body.includes("Heavy") ? "body-heavy" : ""} ${state.body.includes("Shaky") ? "body-shaky" : ""} ${state.body.includes("Restless") ? "body-restless" : ""}" aria-label="Interactive body map"><button type="button" class="body-zone zone-head ${state.body.includes("Hot") ? "is-selected" : ""}" data-closer-body-zone="Hot" aria-label="Select hot">●</button><button type="button" class="body-zone zone-chest ${state.body.includes("Tight chest") ? "is-selected" : ""}" data-closer-body-zone="Tight chest" aria-label="Select tight chest">●</button><button type="button" class="body-zone zone-left-hand ${state.body.includes("Shaky") ? "is-selected" : ""}" data-closer-body-zone="Shaky" aria-label="Select shaky">●</button><button type="button" class="body-zone zone-right-hand ${state.body.includes("Shaky") ? "is-selected" : ""}" data-closer-body-zone="Shaky" aria-label="Select shaky">●</button><button type="button" class="body-zone zone-legs ${state.body.includes("Restless") ? "is-selected" : ""}" data-closer-body-zone="Restless" aria-label="Select restless">●</button><span class="closer-body-hint">Tap a marked area to add or remove a signal</span></div><div class="closer-body-choice-groups">${bodyChoices()}</div></div>`;
      if (state.stage === "urge") return `<div class="closer-stage-heading"><p class="eyebrow">4 / Notice the pull</p><h2>What is the feeling drawing you toward?</h2><p>This is the urge—not an instruction. You can notice it without obeying it.</p>${choices("urge", closerUrgeOptions)}<div class="closer-ring-deck"><div class="closer-ring feeling-ring"><span>Feeling</span><strong>${esc(currentFeeling())}</strong></div><div class="closer-ring urge-ring"><span>Urge</span><strong>${esc(listText(state.urge))}</strong></div><div class="closer-ring action-ring"><span>Chosen action</span><strong>${esc(state.chosenAction || "Not chosen yet")}</strong></div></div></div>`;
      if (state.stage === "meaning") return `<div class="closer-stage-heading"><p class="eyebrow">5 / Find the thread</p><h2>What might matter here?</h2><p>This is a possibility, not a verdict. Keep the meaning that helps you see more clearly.</p>${choices("meaning", closerMeaningOptions)}<label class="field">Anything else you want to keep in view<textarea id="closer-meaning-note" rows="3" placeholder="A need, value, fear or question...">${esc(state.meaningNote)}</textarea></label>`;
      if (state.stage === "choice") return `<div class="closer-stage-heading"><p class="eyebrow">6 / Make room to choose</p><h2>What do you actually want to do?</h2><p>Your action can differ from the urge. There is no requirement to act while the map is still forming.</p><div class="closer-choice-contrast"><div><span>Urge</span><strong>${esc(listText(state.urge))}</strong></div><div class="closer-choice-arrow">→</div><div><span>Chosen action</span><strong>${esc(state.chosenAction || "Choose below")}</strong></div></div><div class="closer-choice-grid">${closerActionOptions.map((option) => `<button type="button" class="closer-choice ${state.chosenAction === option ? "selected" : ""}" data-closer-action-choice="${esc(option)}"><span>${esc(option)}</span></button>`).join("")}</div><p class="closer-small-option">Already know what you want to do? Choose it and skip the experiment.</p></div>`;
      if (state.stage === "micro") return experimentPanel();
      if (state.stage === "summary") return summaryPanel();
      if (state.stage === "micro") return `<div class="closer-stage-heading"><p class="eyebrow">7 / Test one small thing</p><h2>Would you like to see what changes the map?</h2><p>This is a gentle experiment, not a demand to calm down or solve the situation.</p><div class="closer-experiment-card"><span class="eyebrow">60-second experiment</span><h3>${esc(microPrompt())}</h3><p>${state.microResult ? "Notice what happened, then record the new intensity below." : "Try it only if it feels appropriate. You can skip it."}</p>${state.microResult ? intensity("intensityAfter", "closer-intensity-after") : ""}</div>${state.microResult ? `<div class="closer-experiment-result"><span>What changed the map?</span><label class="field"><textarea id="closer-micro-note" rows="3" placeholder="Posture, information, reassurance, memory, space...">${esc(state.microChoice)}</textarea></label></div>` : ""}</div>`;
      return `<div class="closer-stage-heading"><p class="eyebrow">Your map / Notice, differentiate, decide</p><h2>Here is what you built.</h2><p>${esc(synthesis())}</p></div><div class="closer-summary-grid">${branch("Feeling", `${currentFeeling()}${state.feelingTwo ? ` + ${state.feelingTwo}` : ""}`)}${branch("Context", listText(state.context))}${branch("Body", listText(state.body))}${branch("Urge", listText(state.urge))}${branch("Chosen action", state.chosenAction || "Not chosen")}${branch("What may matter", listText(state.meaning))}${branch("What might help", listText(state.help))}</div><div class="closer-before-after"><article><span>Before</span><strong>${state.intensityBefore} / 4</strong><small>First feeling state</small></article><div class="closer-comparison-line" aria-hidden="true"></div><article><span>Current</span><strong>${state.microResult ? `${state.intensityAfter} / 4` : "Not tested"}</strong><small>${state.microResult ? "After the small experiment" : "You chose not to force a test"}</small></article></div><div class="closer-help-pick"><h3>What might support you now?</h3>${choices("help", closerHelpOptions)}</div><div class="closer-synthesis"><span>Careful synthesis</span><p>${esc(synthesis())}</p></div><section class="closer-mood-after"><h3>Compare your overall mood</h3>${moodRatingMarkup({ id: "closer-mood-after", outputId: "closer-mood-after-value", buttonId: "closer-mood-compare", heading: "How are you feeling now?", intro: "This is optional. It compares overall mood, not whether the situation is solved.", buttonText: "Show the change" })}<div id="closer-mood-comparison" hidden></div></section><div class="row closer-result-actions"><button type="button" class="button" id="closer-save-map">Save to My Maps</button><button type="button" class="button secondary" id="closer-download-map">Download map</button><button type="button" class="button secondary" id="closer-copy-map">Copy text</button></div><p id="closer-result-status" class="fine" role="status"></p>`;
    };
    const render = () => {
      content.innerHTML = `${stepper()}${mapHtml()}<section class="closer-stage">${stageBody()}<div class="closer-nav">${state.stage !== "choose" ? choiceButton("Back", "back", "secondary") : ""}${state.stage === "summary" ? "" : state.stage === "micro" && !state.microResult ? choiceButton("Try this for 60 seconds", "try", "") : state.stage === "micro" && state.microResult ? choiceButton("Continue to your map", "next", "") : choiceButton(state.stage === "choose" ? "Continue to context" : state.stage === "context" ? "Continue to body" : state.stage === "body" ? "Continue to urge" : state.stage === "urge" ? "Continue to what may matter" : state.stage === "meaning" ? "Continue to choice" : state.stage === "choice" ? "Continue to experiment" : "Continue", "next", "")}${state.stage === "micro" && !state.microResult ? choiceButton("Skip the experiment", "next", "secondary") : ""}</div></section></div>`;
      content.querySelectorAll("[data-closer-feeling]").forEach((button) => button.addEventListener("click", () => { state.feeling = button.dataset.closerFeeling; state.certainty = "clear"; render(); }));
      content.querySelector("[data-closer-action='custom-feeling']")?.addEventListener("click", () => { const value = content.querySelector("#closer-custom-feeling")?.value.trim(); if (value) { state.feeling = value; state.certainty = "clear"; render(); } });
      content.querySelectorAll("[data-closer-certainty]").forEach((button) => button.addEventListener("click", () => { state.certainty = button.dataset.closerCertainty; render(); }));
      content.querySelectorAll("[data-closer-choice]").forEach((button) => button.addEventListener("click", () => toggle(button.dataset.closerChoice, button.dataset.closerValue)));
      content.querySelectorAll("[data-closer-body-zone]").forEach((button) => button.addEventListener("click", () => toggle("body", button.dataset.closerBodyZone)));
      content.querySelectorAll("[data-closer-action-choice]").forEach((button) => button.addEventListener("click", () => { state.chosenAction = button.dataset.closerActionChoice; render(); }));
      content.querySelectorAll("[data-closer-experiment-mode]").forEach((button) => button.addEventListener("click", () => { state.experimentMode = button.dataset.closerExperimentMode; render(); }));
      content.querySelectorAll("[data-closer-experiment-change]").forEach((button) => button.addEventListener("click", () => { state.experimentChange = button.dataset.closerExperimentChange; render(); }));
      content.querySelectorAll("[data-closer-interpretation]").forEach((button) => button.addEventListener("click", () => { state.interpretationShift = button.dataset.closerInterpretation; render(); }));
      content.querySelectorAll("[data-closer-edit]").forEach((button) => button.addEventListener("click", () => { if (button.dataset.closerEdit === "summary") { content.querySelector(".closer-help-pick")?.scrollIntoView({ behavior: "smooth", block: "center" }); } else { state.stage = button.dataset.closerEdit; render(); } }));
      content.querySelectorAll("[data-closer-action]").forEach((button) => button.addEventListener("click", () => {
        if (button.dataset.closerAction === "back") { move(stages[Math.max(stageIndex() - 1, 0)]); return; }
        const contextNote = content.querySelector("#closer-context-note"); if (contextNote) state.contextNote = contextNote.value;
        const meaningNote = content.querySelector("#closer-meaning-note"); if (meaningNote) state.meaningNote = meaningNote.value;
        const microNote = content.querySelector("#closer-micro-note"); if (microNote) state.microChoice = microNote.value;
        const action = button.dataset.closerAction;
        if (action === "second-feeling") { const value = content.querySelector("#closer-feeling-two")?.value.trim(); if (value && value.toLowerCase() !== state.feeling.toLowerCase()) { state.feelingTwo = value; state.certainty = "clear"; render(); } return; }
        if (action === "try") { state.microResult = "tested"; state.microChoice = state.microChoice || "A small shift was tested for 60 seconds."; render(); return; }
        if (action === "skip") { move(stages[Math.min(stageIndex() + 1, stages.length - 1)]); return; }
        move(stages[Math.min(stageIndex() + 1, stages.length - 1)]);
      }));
      ["closer-intensity-before", "closer-intensity-after"].forEach((id) => content.querySelector(`#${id}`)?.addEventListener("input", (event) => { const key = id.includes("before") ? "intensityBefore" : "intensityAfter"; state[key] = Number(event.target.value); content.querySelector(`#${id}-value`).textContent = `${state[key]} / 4`; }));
      if (state.stage === "summary") {
        bindMoodRating(content, { id: "closer-mood-after", outputId: "closer-mood-after-value", buttonId: "closer-mood-compare", onSubmit: (moodAfter) => { state.moodAfter = moodAfter; const comparison = content.querySelector("#closer-mood-comparison"); comparison.innerHTML = Number.isFinite(moodBefore) ? moodComparisonMarkup(moodBefore, moodAfter) : `<p>Your optional rating now: ${moodAfter} / 10. There is no before rating to compare.</p>`; comparison.hidden = false; } });
        const entry = { title: "Closer Feelings Check-In", tool: "emotion-check-in", answers: JSON.parse(JSON.stringify(state)), moodCheck: state.moodAfter === null ? null : { before: moodBefore, after: state.moodAfter } };
        content.querySelector("#closer-save-map")?.addEventListener("click", () => { try { saveMap(entry); content.querySelector("#closer-result-status").textContent = "Saved on this device."; } catch { content.querySelector("#closer-result-status").textContent = "This browser could not save the map."; } });
        content.querySelector("#closer-download-map")?.addEventListener("click", () => downloadText("closer-feelings-check-in.txt", summaryText()));
        content.querySelector("#closer-copy-map")?.addEventListener("click", async () => { try { await navigator.clipboard.writeText(summaryText()); content.querySelector("#closer-result-status").textContent = "Copied."; } catch { content.querySelector("#closer-result-status").textContent = "Copy was blocked by this browser. Use Download instead."; } });
      }
    };
    render();
  }
}

function renderSensoryProfile(root, tool) {
  const domains = [
    ["sound", "Sound", "≈", ["music", "repetitive sounds", "sudden sounds", "voices", "background noise", "high pitches", "bass"]],
    ["light", "Light", "☼", ["bright light", "flicker", "glare", "screen light", "dim light", "visual clutter"]],
    ["touch", "Touch", "◌", ["deep pressure", "light touch", "clothing textures", "unexpected touch", "hugs", "temperature", "messy textures"]],
    ["smell", "Smell", "✿", ["perfume", "food smells", "cleaning products", "natural smells", "familiar smells", "strong smells"]],
    ["temperature", "Temperature", "◐", ["warmth", "cool air", "cold surfaces", "heat", "temperature changes", "fresh air"]],
    ["movement", "Movement", "↝", ["rocking", "pacing", "spinning", "walking", "stretching", "heavy work", "stillness"]],
    ["crowding", "Crowding", "◎", ["large groups", "close bodies", "queues", "blocked exits", "familiar people", "unpredictable movement"]],
    ["body", "Body signals", "♧", ["hunger", "thirst", "temperature", "pain", "tiredness", "needing the toilet", "restlessness", "illness"]],
  ];
  const settings = ["Home", "Work", "School / university", "Public spaces", "Transport", "Social settings", "Sleep / rest", "Exercise", "Shopping", "Healthcare"];
  const contexts = ["tired", "stressed", "focused", "social", "alone", "unfamiliar place", "familiar place", "work / study", "home", "crowded", "after poor sleep", "in pain", "hungry", "excited", "trying to concentrate", "trying to rest"];
  const signs = ["I stop following conversation", "sounds feel sharper", "I get irritable", "my body tenses", "I scan for exits", "I cannot think", "I go quiet", "I want to move", "I stop noticing hunger or thirst", "I become restless", "I need isolation", "Nothing obvious yet"];
  const supports = ["headphones", "sunglasses", "dimmer light", "movement break", "pressure", "predictable routine", "quieter seat", "leave early", "fresh air", "fewer people", "written information", "transition warning", "snack or water", "familiar object", "no change needed"];
  const functions = ["helps focus", "helps calm", "helps wake me up", "helps me tolerate the environment", "feels pleasant", "helps me connect", "not sure yet"];
  const impacts = ["not really", "mildly", "concentration", "sleep", "social life", "work / study", "eating", "travel", "self-care", "relationships", "leaving the house"];
  const blank = () => ({ direction: 0, context: 2, control: "not sure", predictability: 2, subtypes: [], contexts: [], functions: [], impacts: [], signs: [], supports: [], strengths: [], note: "" });
  const state = { setting: "Home", active: null, stage: "atlas", profiles: {} };
  const profileFor = () => state.profiles[`${state.setting}:${state.active}`] || (state.profiles[`${state.setting}:${state.active}`] = blank());
  const current = () => state.active ? profileFor() : null;
  const toggle = (array, value) => { const index = array.indexOf(value); if (index >= 0) array.splice(index, 1); else array.push(value); };
  const escAttr = (value) => esc(String(value)).replace(/"/g, "&quot;");
  const buttons = (items, key, values) => items.map((item) => `<button type="button" class="sensory-atlas-chip ${values.includes(item) ? "selected" : ""}" data-sp-toggle="${key}" data-sp-value="${escAttr(item)}">${esc(item)}</button>`).join("");
  const slider = (id, value, min, max, labels) => { const display = id === "sp-direction" ? directionText(value) : id === "sp-context" ? contextText(value) : labels[value - min] || value; return `<label class="sensory-atlas-slider"><span class="sensory-atlas-slider-reading"><output id="${id}-value">${display}</output></span><input id="${id}" type="range" min="${min}" max="${max}" value="${value}"><span class="sensory-atlas-range-ends"><i>${labels[0]}</i><i>${labels[labels.length - 1]}</i></span></label>`; };
  const directionText = (value) => value < -1 ? "I often want less" : value < 1 ? "Neutral or mixed" : "I often want more";
  const contextText = (value) => ["Consistent", "Usually similar", "Depends", "Highly context-dependent"][value] || "Depends";
  const directionNeed = (value) => value < -1 ? "less input" : value > 1 ? "more input" : "different or carefully matched input";
  const mapNodes = () => domains.map(([id, label, icon]) => { const saved = state.profiles[`${state.setting}:${id}`]; const tone = saved ? (saved.direction < -1 ? "less" : saved.direction > 1 ? "more" : "mixed") : "empty"; return `<button type="button" class="sensory-atlas-node node-${id} ${state.active === id ? "active" : ""} tone-${tone}" data-sp-domain="${id}"><span>${icon}</span><strong>${label}</strong><small>${saved ? directionText(saved.direction) : "Not explored"}</small></button>`; }).join("");
  const atlas = () => `<div class="sensory-atlas-intro"><p class="eyebrow">Calm & sensory / Personal sensory atlas</p><h1>Build a sensory manual for real situations.</h1><p class="lead">${esc(tool.short)}</p><p>Use this when the same input seems helpful in one situation but difficult in another. It helps you identify the combination of input, context, control and predictability that tends to work for you.</p><div class="sensory-purpose-grid"><article><span>Use it when</span><strong>your environment keeps feeling like the wrong fit</strong></article><article><span>It helps you</span><strong>separate preference from overload and uncertainty</strong></article><article><span>You leave with</span><strong>early signs and practical adjustments you can try</strong></article></div></div><section class="sensory-atlas-shell"><div class="sensory-atlas-top"><div><p class="eyebrow">Start with a setting</p><h2>Where are you mapping?</h2></div><label class="field"><span class="sr-only">Setting</span><select id="sensory-atlas-setting">${settings.map((item) => `<option ${item === state.setting ? "selected" : ""}>${item}</option>`).join("")}</select></label></div><div class="sensory-atlas-map" aria-label="Sensory areas"><div class="sensory-atlas-centre"><span>MY</span><strong>sensory<br>atlas</strong><small>${esc(state.setting)}</small></div>${mapNodes()}</div><p class="sensory-atlas-instruction">Choose one area to begin. You can leave others blank, return later, and build different maps for different settings.</p><div class="sensory-atlas-next"><button class="button" type="button" data-sp-action="manual">Build my manual</button></div></section>`;
  const explore = () => {
    const p = current();
    const domain = domains.find(([id]) => id === state.active);
    const [id, label, icon, subtypes] = domain;
    return `<div class="sensory-atlas-intro compact"><button type="button" class="back-link" data-sp-action="atlas">← Back to atlas</button><p class="eyebrow">${icon} ${esc(label)} · ${esc(state.setting)}</p><h1>What combinations work for you?</h1><p class="lead">There is no single answer. Map the input, the context and what you can change.</p></div><section class="sensory-atlas-explore domain-${id}"><div class="sensory-atlas-question"><h2>How much do you usually want?</h2>${slider("sp-direction", p.direction, -2, 2, ["I often want less", "Neutral or mixed", "I often want more"])}</div><div class="sensory-atlas-question"><h2>How much does context change the answer?</h2>${slider("sp-context", p.context, 0, 3, ["Consistent", "Usually similar", "Depends", "Highly dependent"])}</div><div class="sensory-atlas-question"><h2>Does control over the input change how it feels?</h2><div class="sensory-atlas-choice-grid">${buttons(["A lot", "Somewhat", "Not much", "Not sure"], "control", [p.control])}</div><p class="sensory-atlas-example">For example: choosing music may feel different from hearing someone else’s music.</p></div><div class="sensory-atlas-question"><h2>How predictable does it need to be?</h2>${slider("sp-predictability", p.predictability, 0, 3, ["Sudden is okay", "Some warning helps", "Mostly predictable", "Steady / expected"] )}</div><div class="sensory-atlas-question"><h2>Which kinds of ${esc(label.toLowerCase())} matter here?</h2><div class="sensory-atlas-chip-grid">${buttons(subtypes, "subtypes", p.subtypes)}</div></div><div class="sensory-atlas-question"><h2>When does this tend to change?</h2><div class="sensory-atlas-chip-grid">${buttons(contexts, "contexts", p.contexts)}</div></div><div class="sensory-atlas-question"><h2>What does the input do for you?</h2><div class="sensory-atlas-chip-grid">${buttons(functions, "functions", p.functions)}</div></div><div class="sensory-atlas-question"><h2>What happens when the fit is wrong?</h2><div class="sensory-atlas-chip-grid">${buttons(impacts, "impacts", p.impacts)}</div></div><div class="sensory-atlas-question"><h2>What is the first sign you notice?</h2><div class="sensory-atlas-chip-grid">${buttons(signs, "signs", p.signs)}</div></div><div class="sensory-atlas-question"><h2>What helps early?</h2><div class="sensory-atlas-chip-grid">${buttons(supports, "supports", p.supports)}</div></div><div class="sensory-atlas-question"><h2>Does this ever help you in a strength-based way?</h2><div class="sensory-atlas-chip-grid">${buttons(["notice detail", "enjoy music deeply", "notice changes quickly", "movement helps focus", "detect discomfort early", "enjoy texture", "create useful routines", "notice atmosphere", "not sure yet"], "strengths", p.strengths)}</div></div><label class="field sensory-atlas-note">Anything else about this pattern?<textarea id="sp-note" rows="3" maxlength="700" placeholder="For example: I like bass when I choose it, but overlapping voices make thinking difficult.">${esc(p.note)}</textarea><p class="sensory-atlas-note-help">Use observations rather than a fixed label.</p></label><div class="sensory-atlas-actions"><button type="button" class="button secondary" data-sp-action="atlas">Back to atlas</button><button type="button" class="button" data-sp-action="save-domain">Save this area</button></div></section>`;
  };
  const summary = () => {
    const entries = Object.entries(state.profiles).filter(([key, p]) => p && key.startsWith(`${state.setting}:`));
    const cards = entries.map(([key, p]) => { const id = key.split(":")[1]; const domain = domains.find(([value]) => value === id); if (!domain) return ""; const label = domain[1]; return `<article class="sensory-manual-card"><div><span class="eyebrow">${esc(label)}</span><h3>${esc(directionText(p.direction))}</h3><p>${esc(contextText(p.context))}; control matters ${esc(p.control)}.</p></div><div class="sensory-manual-details"><span><b>Often changes with</b>${esc(p.contexts.join(" · ") || "No context selected")}</span><span><b>Early signs</b>${esc(p.signs.join(" · ") || "Not selected")}</span><span><b>Useful supports</b>${esc(p.supports.join(" · ") || "Not selected")}</span></div><button type="button" class="chip" data-sp-domain="${id}">Edit ${esc(label)}</button></article>`; }).join("");
    const allSupports = [...new Set(entries.flatMap(([, p]) => p.supports))];
    const allSigns = [...new Set(entries.flatMap(([, p]) => p.signs))];
    return `<div class="sensory-atlas-intro compact"><button type="button" class="back-link" data-sp-action="atlas">← Back to atlas</button><p class="eyebrow">Your sensory manual · ${esc(state.setting)}</p><h1>What combinations tend to work for you?</h1><p class="lead">This is a practical description of patterns you noticed—not a score, diagnosis or fixed identity.</p></div><section class="sensory-manual"><div class="sensory-manual-overview"><h2>Strongest patterns</h2><p>${entries.length ? `You mapped ${entries.length} area${entries.length === 1 ? "" : "s"} for ${esc(state.setting)}. Patterns can be different at home, at work, in transport or when tired.` : "Choose at least one area to build your manual."}</p></div><div class="sensory-manual-grid">${cards || '<p class="sensory-atlas-empty">No areas mapped yet.</p>'}</div><div class="sensory-manual-columns"><div><h3>Useful adjustments</h3><p>${esc(allSupports.join(" · ") || "Add supports to an area as you explore it.")}</p></div><div><h3>Early warning signs</h3><p>${esc(allSigns.join(" · ") || "Add signs to an area as you explore it.")}</p></div></div><div class="sensory-atlas-actions"><button type="button" class="button" data-sp-action="save-map">Save to My Maps</button><button type="button" class="button secondary" data-sp-action="download">Download manual</button><button type="button" class="button secondary" data-sp-action="copy">Copy manual</button></div><p id="sensory-atlas-status" class="fine" role="status"></p></section>`;
  };
  const manualText = () => Object.entries(state.profiles).filter(([key]) => key.startsWith(`${state.setting}:`)).map(([key, p]) => `${key.split(":")[1]} — ${directionText(p.direction)}; ${contextText(p.context)}; control: ${p.control}\nChanges with: ${p.contexts.join(", ") || "not selected"}\nEarly signs: ${p.signs.join(", ") || "not selected"}\nUseful supports: ${p.supports.join(", ") || "not selected"}\n`).join("\n");
  const render = () => { root.innerHTML = `<div class="wrap sensory-profile-page">${state.stage === "atlas" ? atlas() : state.stage === "explore" ? explore() : summary()}</div>`; bind(); };
  const bind = () => {
    root.querySelector("#sensory-atlas-setting")?.addEventListener("change", (event) => { state.setting = event.target.value; state.active = null; state.stage = "atlas"; render(); });
    root.querySelectorAll("[data-sp-domain]").forEach((button) => button.addEventListener("click", () => { state.active = button.dataset.spDomain; state.stage = "explore"; render(); }));
    root.querySelectorAll("[data-sp-toggle]").forEach((button) => button.addEventListener("click", () => { const p = current(); const key = button.dataset.spToggle; if (key === "control") p.control = button.dataset.spValue; else toggle(p[key], button.dataset.spValue); render(); }));
    root.querySelector("#sp-direction")?.addEventListener("input", (event) => { current().direction = Number(event.target.value); root.querySelector("#sp-direction-value").textContent = directionText(current().direction); });
    root.querySelector("#sp-context")?.addEventListener("input", (event) => { current().context = Number(event.target.value); root.querySelector("#sp-context-value").textContent = contextText(current().context); });
    root.querySelector("#sp-predictability")?.addEventListener("input", (event) => { current().predictability = Number(event.target.value); root.querySelector("#sp-predictability-value").textContent = ["Sudden is okay", "Some warning helps", "Mostly predictable", "Steady / expected"][current().predictability]; });
    root.querySelector("#sp-note")?.addEventListener("input", (event) => { current().note = event.target.value; });
    root.querySelectorAll("[data-sp-action]").forEach((button) => button.addEventListener("click", () => { const action = button.dataset.spAction; if (action === "atlas") { state.stage = "atlas"; state.active = null; render(); } else if (action === "manual") { state.stage = "summary"; render(); } else if (action === "save-domain") { state.stage = "atlas"; state.active = null; render(); } else if (action === "save-map") { try { saveMap({ title: `Sensory manual · ${state.setting}`, tool: "sensory-profile", answers: JSON.parse(JSON.stringify(state.profiles)) }); root.querySelector("#sensory-atlas-status").textContent = "Saved on this device."; } catch { root.querySelector("#sensory-atlas-status").textContent = "This browser could not save the manual."; } } else if (action === "download") downloadText("sensory-manual.txt", manualText()); else if (action === "copy") navigator.clipboard?.writeText(manualText()).then(() => { root.querySelector("#sensory-atlas-status").textContent = "Copied."; }).catch(() => { root.querySelector("#sensory-atlas-status").textContent = "Copy was blocked by this browser. Use Download instead."; }); }));
  };
  render();
}

function renderCbtJournal(root, tool) {
  const state = {
    screen: "start",
    mode: "quick",
    stageIndex: 0,
    facts: "",
    narrator: "",
    confidenceBefore: 70,
    feelings: [],
    body: [],
    urges: [],
    behaviour: [],
    context: [],
    immediate: "",
    later: "",
    believable: "",
    uncertain: "",
    lens: "Evidence",
    alternative: "",
    branch: "Test the interpretation",
    values: "",
    experiment: "",
    prediction: "",
    outcome: "",
    confidenceAfter: 55,
    shiftedBy: "",
  };
  const emotionOptions = ["Anxious", "Hurt", "Angry", "Sad", "Ashamed", "Confused", "Relieved", "Numb", "Other"];
  const bodyOptions = ["Tight", "Heavy", "Hot", "Shaky", "Restless", "Numb", "Tired", "Hard to notice"];
  const urgeOptions = ["Withdraw", "Check or seek reassurance", "Explain myself", "Fix it now", "Argue", "Freeze", "Avoid", "Rest"];
  const behaviourOptions = ["Checked", "Asked for reassurance", "Withdrew", "Avoided", "Explained", "Argued", "Apologised", "Distracted myself", "Froze", "Took action"];
  const contextOptions = ["Tired", "Hungry", "Overstimulated", "Conflict", "Pain or illness", "Low mood", "Stressed", "Not sure"];
  const lensOptions = ["Evidence", "A friend", "Future-self", "Probability", "Cost", "Values", "Behavioural test"];
  const branchOptions = ["Test the interpretation", "Gather information", "Solve a practical problem", "Set a boundary", "Recover first", "Tolerate uncertainty", "Leave it unresolved"];
  const stages = () => state.mode === "deep" ? ["camera", "narrator", "feeling", "loop", "editor", "next", "experiment"] : ["camera", "narrator", "feeling", "editor", "next", "experiment"];
  const stageLabels = { camera: "Camera", narrator: "Narrator", feeling: "Feeling", loop: "Pattern", editor: "Editor", next: "Next move", experiment: "Test" };
  const toggle = (key, value) => {
    state[key] = state[key].includes(value) ? state[key].filter((item) => item !== value) : [...state[key], value];
  };
  const chips = (key, values) => values.map((value) => `<button type="button" class="chip ${state[key].includes(value) ? "active" : ""}" data-cbt-toggle="${esc(key)}" data-cbt-value="${esc(value)}" aria-pressed="${state[key].includes(value)}">${esc(value)}</button>`).join("");
  const field = (key, label, placeholder, rows = 3) => `<label class="field cbt-field"><span>${esc(label)}</span><textarea data-cbt-field="${esc(key)}" rows="${rows}" placeholder="${esc(placeholder)}">${esc(state[key])}</textarea></label>`;
  const range = (key, label) => `<label class="field cbt-confidence"><span><b>${esc(label)}</b><output id="cbt-${esc(key)}-value">${state[key]}%</output></span><input type="range" min="0" max="100" step="5" value="${state[key]}" data-cbt-range="${esc(key)}"><small>0% = a possibility only · 100% = feels certain</small></label>`;
  const pageFrame = (eyebrow, title, intro, body, actions = "") => `<div class="wrap tool-page cbt-journal-page"><a class="back-link" href="#tools">← All tools</a><section class="tool-heading"><p class="eyebrow">Think & organise / ${esc(eyebrow)}</p><h1>${esc(title)}</h1><p class="lead">${esc(intro)}</p></section>${body}${actions ? `<div class="cbt-actions row">${actions}</div>` : ""}</div>`;
  const start = () => pageFrame("A thought investigator", tool.title, "A short, non-diagnostic way to separate what happened from the story your mind added, then choose a fair next move.", `<section class="cbt-intro-card"><div class="cbt-intro-mark" aria-hidden="true">C → N → E</div><div><p class="eyebrow">Thoughts are hypotheses, not verdicts.</p><h2>Investigate the moment without forcing a positive answer.</h2><p>Use the camera, narrator and editor to notice facts, interpretation and alternatives. You can stop with a clearer map; nothing has to be disproved.</p></div></section><div class="cbt-mode-grid"><button type="button" class="cbt-mode-card" data-cbt-mode="quick"><span class="eyebrow">1–2 minutes</span><h3>Quick check</h3><p>Facts → story → feeling → one useful next move.</p><strong>Start quick check →</strong></button><button type="button" class="cbt-mode-card" data-cbt-mode="deep"><span class="eyebrow">5–10 minutes</span><h3>Deep thought record</h3><p>Add the loop, context, evidence and a small behavioural test.</p><strong>Open deep record →</strong></button></div><section class="cbt-overwhelm-card"><div><p class="eyebrow">Too overwhelmed to think?</p><h3>Start with your body or surroundings first.</h3><p>You can come back to the thought later. Choose a lower-demand route.</p></div><button type="button" class="button secondary" data-cbt-action="overwhelmed">Show lower-demand routes</button></section><p class="privacy-note">Your notes stay in this browser unless you choose to save or download them. This is a reflective tool, not a clinical assessment.</p>`);
  const overwhelmed = () => pageFrame("Lower-demand route", "You do not have to solve the thought first.", "A clearer body or environment can make thinking more available later.", `<section class="cbt-route-grid"><a class="cbt-route-card" href="#tool/state-check"><span>01</span><h3>Body & State Check</h3><p>Notice sleep, food, pain, energy and sensory load.</p></a><a class="cbt-route-card" href="#tool/grounding"><span>02</span><h3>Orient the present</h3><p>Find a few verifiable facts about where you are now.</p></a><a class="cbt-route-card" href="#tool/quick-reset"><span>03</span><h3>Quick Sensory Reset</h3><p>Test one small change in the input around you.</p></a><a class="cbt-route-card" href="#tool/load-balancer"><span>04</span><h3>Overload load-balancer</h3><p>See what can be reduced, moved or paused.</p></a></section>`, `<button type="button" class="button secondary" data-cbt-action="back-start">Back to the journal</button>`);
  const stageBody = (stage) => {
    if (stage === "camera") return `<section class="cbt-stage-card cbt-camera-stage"><div class="cbt-stage-glyph" aria-hidden="true">◉</div><p class="eyebrow">CAMERA · observable facts</p><h2>What could a camera record?</h2><p>Leave out the explanation for a moment. Include words, actions, timing and anything you directly noticed.</p>${field("facts", "What happened?", "For example: They replied two days later with one sentence.", 4)}<p class="cbt-helper">If you are unsure, write one sentence that another person could verify.</p></section>`;
    if (stage === "narrator") return `<section class="cbt-stage-card cbt-narrator-stage"><div class="cbt-stage-glyph" aria-hidden="true">✎</div><p class="eyebrow">NARRATOR · interpretation</p><h2>What did your mind say it meant?</h2><p>This is the story or prediction—not a fact, and not something you have to argue away.</p>${field("narrator", "The interpretation", "My mind said this meant…", 4)}${range("confidenceBefore", "How strong does that interpretation feel right now?")}</section>`;
    if (stage === "feeling") return `<section class="cbt-stage-card"><p class="eyebrow">FEELING · separate the layers</p><h2>What showed up after the story?</h2><p>Choose only what is useful. The feeling, body and urge do not prove the interpretation true.</p><div class="cbt-choice-section"><h3>Feeling</h3><div class="cbt-chip-grid">${chips("feelings", emotionOptions)}</div></div><div class="cbt-choice-section"><h3>Body or energy</h3><div class="cbt-chip-grid">${chips("body", bodyOptions)}</div></div><div class="cbt-choice-section"><h3>Urge</h3><div class="cbt-chip-grid">${chips("urges", urgeOptions)}</div></div></section>`;
    if (stage === "loop") return `<section class="cbt-stage-card"><p class="eyebrow">PATTERN · what kept it going?</p><h2>What did you do next—and what did it change?</h2><p>Short-term relief can be real and still have a later cost. This is description, not blame.</p><div class="cbt-choice-section"><h3>Behaviour or safety move</h3><div class="cbt-chip-grid">${chips("behaviour", behaviourOptions)}</div></div><div class="cbt-choice-section"><h3>What else may have shaped the moment?</h3><div class="cbt-chip-grid">${chips("context", contextOptions)}</div></div>${field("immediate", "Immediate result", "What changed in the next few minutes?", 2)}${field("later", "Later effect", "What happened later, or what might this keep going?", 2)}</section>`;
    if (stage === "editor") return `<section class="cbt-stage-card cbt-editor-stage"><div class="cbt-stage-glyph" aria-hidden="true">↺</div><p class="eyebrow">EDITOR · widen the map</p><h2>What makes the story believable—and less certain?</h2><p>Look for evidence without cross-examining yourself. Missing information and exceptions count too.</p>${field("believable", "What makes this interpretation believable?", "Direct observations, past patterns or details that support it…", 3)}${field("uncertain", "What makes it less certain?", "Another explanation, missing information or an exception…", 3)}<div class="cbt-choice-section"><h3>Choose a lens</h3><div class="cbt-chip-grid">${lensOptions.map((value) => `<button type="button" class="chip ${state.lens === value ? "active" : ""}" data-cbt-lens="${esc(value)}" aria-pressed="${state.lens === value}">${esc(value)}</button>`).join("")}</div><p class="cbt-helper" id="cbt-lens-prompt">${esc({ Evidence: "What can you point to directly?", "A friend": "What would you say to a friend with the same facts?", "Future-self": "What might be clearer with a little distance?", Probability: "What other outcomes are possible, and how likely do they seem?", Cost: "What does holding this story lead you to do?", Values: "What response fits what matters to you?", "Behavioural test": "What could you try that would give you better information?" }[state.lens])}</p></div></section>`;
    if (stage === "next") return `<section class="cbt-stage-card"><p class="eyebrow">CHOOSE · not every thought needs disputing</p><h2>What would be most useful now?</h2><p>Sometimes the best response is to rethink. Sometimes it is to gather information, solve, set a boundary, recover or leave it unresolved.</p><div class="cbt-branch-grid">${branchOptions.map((value) => `<button type="button" class="cbt-branch ${state.branch === value ? "active" : ""}" data-cbt-branch="${esc(value)}" aria-pressed="${state.branch === value}"><b>${esc(value)}</b><span>${esc({ "Test the interpretation": "Try a small, fair check.", "Gather information": "Find out what is still missing.", "Solve a practical problem": "Move one concrete part.", "Set a boundary": "Protect something important.", "Recover first": "Change your state before deciding.", "Tolerate uncertainty": "Stop feeding the loop for now.", "Leave it unresolved": "You do not need closure today." }[value])}</span></button>`).join("")}</div>${field("alternative", "What else could be true?", "A balanced position can still include a real problem or risk.", 3)}${field("values", "What matters in how you respond?", "For example: honesty, care, dignity, rest, fairness or clarity…", 2)}</section>`;
    return `<section class="cbt-stage-card cbt-experiment-stage"><p class="eyebrow">TEST · learn from what happens</p><h2>Would a small experiment help?</h2><p>Choose something that gathers information or changes one part of the loop. You can skip this and finish the map.</p>${field("experiment", "The smallest fair test or next action", "For example: wait before checking, ask one clear question, or take ten minutes away from the noise…", 3)}${field("prediction", "What do you predict will happen?", "Use ordinary language, not fake precision.", 2)}<label class="field"><span>What happened when you tested it?</span><select data-cbt-field="outcome"><option value="" ${!state.outcome ? "selected" : ""}>Not tested yet</option><option ${state.outcome === "supported" ? "selected" : ""} value="supported">It supported the interpretation</option><option ${state.outcome === "complicated" ? "selected" : ""} value="complicated">It complicated the interpretation</option><option ${state.outcome === "not-supported" ? "selected" : ""} value="not-supported">It did not support the interpretation</option><option ${state.outcome === "changed" ? "selected" : ""} value="changed">The situation changed before I could tell</option></select></label>${range("confidenceAfter", "How strong does the interpretation feel now?")}${field("shiftedBy", "What shifted your certainty most?", "New information, body state, distance, another person, the test—or nothing yet…", 2)}</section>`;
  };
  const stageScreen = () => {
    const list = stages();
    const stage = list[state.stageIndex] || list[0];
    const progress = Math.round(((state.stageIndex + 1) / list.length) * 100);
    const back = state.stageIndex ? `<button type="button" class="button secondary" data-cbt-action="back-stage">← Back</button>` : `<button type="button" class="button secondary" data-cbt-action="back-start">← Start</button>`;
    const next = state.stageIndex === list.length - 1 ? `<button type="button" class="button" data-cbt-action="finish">Finish the map →</button>` : `<button type="button" class="button" data-cbt-action="next-stage">Continue to ${esc(stageLabels[list[state.stageIndex + 1]])} →</button>`;
    return pageFrame(`${state.mode === "deep" ? "Deep thought record" : "Quick check"} · ${state.stageIndex + 1}/${list.length}`, stageLabels[stage], "One layer at a time. Skip anything that does not fit.", `<div class="cbt-progress" aria-label="Journal progress"><div class="cbt-progress-track"><span style="width:${progress}%"></span></div><div class="cbt-progress-labels">${list.map((item, index) => `<span class="${index <= state.stageIndex ? "is-done" : ""}">${esc(stageLabels[item])}</span>`).join("")}</div></div>${stageBody(stage)}`, `${back}${next}`);
  };
  const result = () => {
    const feeling = state.feelings.join(" · ") || "Not named";
    const confidenceChanged = state.confidenceAfter - state.confidenceBefore;
    const changeText = confidenceChanged === 0 ? "unchanged" : confidenceChanged > 0 ? `up ${confidenceChanged} points` : `down ${Math.abs(confidenceChanged)} points`;
    const alternative = state.alternative.trim() || "I can hold this as a possibility while I gather information or choose a response that fits my values.";
    const cards = [
      ["What happened", state.facts || "Not recorded"],
      ["First interpretation", state.narrator || "Not recorded"],
      ["Feeling / body / urge", `${feeling} · ${state.body.join(" · ") || "body not named"} · ${state.urges.join(" · ") || "urge not named"}`],
      ["What made it believable", state.believable || "Not recorded"],
      ["What made it less certain", state.uncertain || "Not recorded"],
      ["What you did", state.behaviour.join(" · ") || "Not recorded"],
      ["Short-term result", state.immediate || "Not recorded"],
      ["Longer-term effect", state.later || "Not recorded"],
    ];
    const loop = [
      ["Trigger", state.facts || "The situation"],
      ["Thought", state.narrator || "The interpretation"],
      ["Feeling", feeling],
      ["Urge", state.urges.join(" · ") || "Not named"],
      ["Behaviour", state.behaviour.join(" · ") || "Not recorded"],
      ["Short-term", state.immediate || "Not recorded"],
      ["Longer-term", state.later || "Not recorded"],
    ];
    return pageFrame("Your working map", "A thought is now a map, not a verdict.", "You have separated the event, interpretation, response and next experiment. Keep the parts that help; leave the rest.", `<section class="cbt-result-hero"><div><p class="eyebrow">${esc(state.branch)}</p><h2>${esc(alternative)}</h2><p>Your interpretation feels ${state.confidenceBefore}% believable at first and ${state.confidenceAfter}% now (${changeText}). That is information, not a pass or fail.</p></div><div class="cbt-confidence-visual"><span>Belief</span><strong>${state.confidenceBefore}% → ${state.confidenceAfter}%</strong><div class="cbt-confidence-bars"><i style="height:${Math.max(8, state.confidenceBefore)}%"></i><i style="height:${Math.max(8, state.confidenceAfter)}%"></i></div></div></section><section class="cbt-map-section"><p class="eyebrow">The loop you noticed</p><div class="cbt-loop-map">${loop.map(([label, value], index) => `<article><span>${index + 1}</span><b>${esc(label)}</b><p>${esc(value)}</p></article>`).join("")}</div></section><section class="cbt-summary-grid">${cards.map(([label, value]) => `<article><span class="eyebrow">${esc(label)}</span><p>${esc(value)}</p></article>`).join("")}</section><section class="cbt-next-panel"><p class="eyebrow">Useful next move</p><h3>${esc(state.branch)}</h3><p>${esc(state.experiment || state.values || "Nothing has to be resolved right now. You can leave the map here and return with more information.")}</p>${state.prediction ? `<p><b>Prediction:</b> ${esc(state.prediction)}</p>` : ""}${state.outcome ? `<p><b>What happened:</b> ${esc({ supported: "The test supported the interpretation.", complicated: "The test complicated the interpretation.", "not-supported": "The test did not support the interpretation.", changed: "The situation changed before you could tell." }[state.outcome] || state.outcome)}</p>` : ""}</section><p class="cbt-disclaimer">This is a descriptive reflection, not a diagnosis or proof that a thought is inaccurate. If the situation may be unsafe or genuinely harmful, information, support, a boundary or leaving may be more useful than challenging yourself.</p><div class="row cbt-result-actions"><button type="button" class="button" data-cbt-action="save">Save to My Maps</button><button type="button" class="button secondary" data-cbt-action="download">Download map</button><button type="button" class="button secondary" data-cbt-action="copy">Copy text</button><button type="button" class="button secondary" data-cbt-action="restart">Start another</button></div><p id="cbt-result-status" class="fine" role="status"></p>`);
  };
  const mapText = () => `CBT journal\n\nWhat happened: ${state.facts || "—"}\nFirst interpretation: ${state.narrator || "—"}\nBelief: ${state.confidenceBefore}% → ${state.confidenceAfter}%\nFeeling: ${state.feelings.join(", ") || "—"}\nBody: ${state.body.join(", ") || "—"}\nUrge: ${state.urges.join(", ") || "—"}\nBehaviour: ${state.behaviour.join(", ") || "—"}\nContext: ${state.context.join(", ") || "—"}\nWhat made it believable: ${state.believable || "—"}\nWhat made it less certain: ${state.uncertain || "—"}\nMore balanced position: ${state.alternative || "—"}\nBranch: ${state.branch}\nExperiment / next move: ${state.experiment || "—"}\nPrediction: ${state.prediction || "—"}\nOutcome: ${state.outcome || "—"}\nWhat shifted certainty most: ${state.shiftedBy || "—"}`;
  const render = () => {
    root.innerHTML = state.screen === "start" ? start() : state.screen === "overwhelmed" ? overwhelmed() : state.screen === "result" ? result() : stageScreen();
    bind();
  };
  const bind = () => {
    root.querySelectorAll("[data-cbt-mode]").forEach((button) => button.addEventListener("click", () => { state.mode = button.dataset.cbtMode; state.screen = "stage"; state.stageIndex = 0; render(); }));
    root.querySelectorAll("[data-cbt-toggle]").forEach((button) => button.addEventListener("click", () => { toggle(button.dataset.cbtToggle, button.dataset.cbtValue); render(); }));
    root.querySelectorAll("[data-cbt-lens]").forEach((button) => button.addEventListener("click", () => { state.lens = button.dataset.cbtLens; render(); }));
    root.querySelectorAll("[data-cbt-branch]").forEach((button) => button.addEventListener("click", () => { state.branch = button.dataset.cbtBranch; render(); }));
    root.querySelectorAll("[data-cbt-field]").forEach((element) => element.addEventListener("input", () => { state[element.dataset.cbtField] = element.value; }));
    root.querySelectorAll("[data-cbt-field]").forEach((element) => element.addEventListener("change", () => { state[element.dataset.cbtField] = element.value; }));
    root.querySelectorAll("[data-cbt-range]").forEach((element) => element.addEventListener("input", () => { state[element.dataset.cbtRange] = Number(element.value); const output = root.querySelector(`#cbt-${element.dataset.cbtRange}-value`); if (output) output.textContent = `${element.value}%`; }));
    root.querySelectorAll("[data-cbt-action]").forEach((button) => button.addEventListener("click", async () => {
      const action = button.dataset.cbtAction;
      if (action === "overwhelmed") { state.screen = "overwhelmed"; render(); return; }
      if (action === "back-start") { state.screen = "start"; render(); return; }
      if (action === "back-stage") { state.stageIndex = Math.max(0, state.stageIndex - 1); render(); return; }
      if (action === "next-stage") { state.stageIndex = Math.min(stages().length - 1, state.stageIndex + 1); render(); return; }
      if (action === "finish") { state.screen = "result"; render(); return; }
      if (action === "restart") { Object.assign(state, { screen: "start", stageIndex: 0, facts: "", narrator: "", feelings: [], body: [], urges: [], behaviour: [], context: [], immediate: "", later: "", believable: "", uncertain: "", alternative: "", experiment: "", prediction: "", outcome: "", shiftedBy: "", confidenceBefore: 70, confidenceAfter: 55 }); render(); return; }
      const status = root.querySelector("#cbt-result-status");
      if (action === "save") { try { saveMap({ title: `CBT journal · ${state.narrator || "working map"}`, tool: "cbt-journal", answers: JSON.parse(JSON.stringify(state)) }); if (status) status.textContent = "Saved on this device."; } catch { if (status) status.textContent = "This browser could not save the map. Use Download instead."; } return; }
      if (action === "download") { downloadText("cbt-journal.txt", mapText()); if (status) status.textContent = "Downloaded."; return; }
      if (action === "copy") { try { await navigator.clipboard.writeText(mapText()); if (status) status.textContent = "Copied."; } catch { if (status) status.textContent = "Copy was blocked by this browser. Use Download instead."; } }
    }));
  };
  render();
}

export function renderTool(root, id) {
  const tool = tools.find((t) => t.id === id);
  if (!tool) {
    root.innerHTML = `<div class="wrap">${area("Tool not found", "Let’s find another way in.", "Browse the toolbox or tell us what would make it useful.")}<a class="button" href="#tools">Browse tools</a></div>`;
    return;
  }
  if (tool.id === "maps") {
    renderMaps(root);
    return;
  }
  if (tool.id === "body-check") {
    renderBodyCheck(root, tool);
    return;
  }
  if (tool.id === "state-check") {
    renderStateCheck(root, tool);
    return;
  }
  if (tool.id === "mixed-feelings") {
    renderMixedFeelings(root, tool);
    return;
  }
  if (tool.id === "emotion-timeline") {
    renderEmotionTimeline(root, tool);
    return;
  }
  if (tool.id === "grounding") {
    renderPresentOrientation(root, tool);
    return;
  }
  if (tool.id === "quick-reset") {
    renderQuickSensoryReset(root, tool);
    return;
  }
  if (tool.id === "emotion-check-in") {
    renderCloserFeelingsCheckIn(root, tool);
    return;
  }
  if (tool.id === "sensory-profile") {
    renderSensoryProfile(root, tool);
    return;
  }
  if (tool.id === "sensory-recipe") {
    renderSensoryRecipe(root, tool);
    return;
  }
  if (tool.id === "social-battery") {
    renderSocialBattery(root, tool);
    return;
  }
  if (tool.id === "load-balancer") {
    renderLoadBalancer(root, tool);
    return;
  }
  if (tool.id === "masking-map") {
    renderMaskingMap(root, tool);
    return;
  }
  if (tool.id === "cbt-journal") {
    renderCbtJournal(root, tool);
    return;
  }
  if (tool.id === "brain-dump") {
    renderBrainDump(root, tool);
    return;
  }
  if (tool.id === "thought-map") {
    renderThoughtMap(root, tool);
    return;
  }
  if (tool.id === "reality-map") {
    renderRealityMap(root, tool);
    return;
  }
  root.innerHTML = `<div class="wrap tool-page"><a class="back-link" href="#tools">← All tools</a><section class="tool-heading"><p class="eyebrow">${esc(toolGroups.find((g) => g[0] === tool.group)?.[1] || "Tool")} / ${esc(tool.kind === "pattern" ? "Creative pause" : tool.kind === "sound" ? "Sound & sensation" : "Interactive prompt")}</p><h1>${esc(tool.title)}</h1><p class="lead">${esc(tool.short)}</p><p class="privacy-note">Draft saving follows your Account settings. Save a finished reflection to My Maps when it helps. Cross-device syncing is optional in Account.</p></section><section id="tool-mood-gate">${moodRatingMarkup({ id: "tool-mood-before", outputId: "tool-mood-before-value", buttonId: "tool-mood-start", heading: "How are you feeling before you begin?", intro: "Slide to mark your overall mood. This starting point stays in this tab while you use the tool.", buttonText: "Open this tool →" })}<button type="button" class="button secondary" id="tool-skip-rating">Skip the rating and open this tool</button></section><div id="tool-content" hidden></div><div class="tool-next row"><a class="chip" href="#tool/state-check">Check my body/state</a><a class="chip" href="#questions">Work through a difficult question</a><a class="chip" href="#account/maps">My Maps</a></div></div>`;
  bindMoodRating(root, {
    id: "tool-mood-before",
    outputId: "tool-mood-before-value",
    buttonId: "tool-mood-start",
    onSubmit: (moodBefore) => {
      root.querySelector("#tool-mood-gate").hidden = true;
      const content = root.querySelector("#tool-content");
      content.hidden = false;
      mountTool(content, moodBefore);
    },
  });

  root.querySelector("#tool-skip-rating").onclick = () => { root.querySelector("#tool-mood-gate").hidden = true; const content = root.querySelector("#tool-content"); content.hidden = false; mountTool(content, null); };

  function mountTool(content, moodBefore) {
    content.innerHTML = `${tool.kind === "pattern" ? patternControls() : ""}<form id="feature-form" class="tool-form">${tool.fields.map(fieldHtml).join("")}${tool.fields.length ? `<div class="row"><button class="button" type="submit">Build my reflection ↗</button><button class="button secondary" type="reset">Clear this form</button></div>` : `<p class="fine">Use the interactive controls above, then build a reflection to compare your mood.</p><div class="row"><button class="button" type="submit">Build my reflection ↗</button></div>`}</form>${tool.kind === "pattern" ? `<div id="pattern-preview" class="pattern-preview" aria-label="Decorative animated pattern"></div>` : ""}${tool.kind === "sound" ? `<div class="row"><button type="button" class="button" id="sound-play">Play mix</button><button type="button" class="button secondary" id="sound-stop">Stop sound</button><p class="fine" id="sound-status" role="status">Silent until you press Play. No audio is recorded or transmitted.</p></div>` : ""}<section id="tool-result" class="tool-result" hidden aria-live="polite"></section>`;
    const form = content.querySelector("#feature-form");
    form.querySelectorAll("input[type=range]").forEach(
      (range) =>
        (range.oninput = () => {
          range.parentElement.querySelector(".range-value").value =
            `${range.value} / ${range.max}`;
          updateCreative();
        }),
    );
    form.onsubmit = (e) => {
      e.preventDefault();
      try {
      const results = {};
      tool.fields.forEach((f) => {
        results[f.id] = readField(f, form);
      });
      let extra = tool.id === "brain-dump" ? renderBrainMap(results) : "";
      const result = content.querySelector("#tool-result");
      result.hidden = false;
      result.innerHTML =
        `<div class="result-topline"><p class="eyebrow">Your working notes</p></div><h2>${esc(tool.title)}</h2><p class="fine">These are your notes, not an interpretation produced by the site.</p><div class="result-summary">${
          tool.fields
            .map((f) => {
              const v = results[f.id];
              const val = Array.isArray(v) ? v.join(" · ") : v;
              return val
                ? `<section><b>${esc(f.label)}</b><p>${esc(val)}</p></section>`
                : "";
            })
            .join("") ||
          "<p>No notes added yet. Save nothing or return to the questions whenever you like.</p>"
        }</div>${extra}${moodRatingMarkup({ id: "tool-mood-after", outputId: "tool-mood-after-value", buttonId: "tool-mood-compare", heading: "How are you feeling now?", intro: "After trying the activity, slide to mark your overall mood again.", buttonText: "Show my mood change →" })}<div id="mood-comparison" hidden></div><div class="row mood-result-actions" id="result-actions"><button id="save-map" type="button" class="button">Save to My Maps</button><button id="download-map" class="button secondary" type="button">Download these notes</button><button id="copy-map" class="button secondary" type="button">Copy text</button></div><p id="result-status" class="fine" role="status"></p>`;
      const entry = {
        title: tool.title,
        tool: tool.id,
        answers: results,
        moodCheck: null,
      };
      const text = () =>
        `${tool.title}\n\n` +
        tool.fields
          .map((f) => {
            let v = results[f.id];
            return `${f.label}: ${Array.isArray(v) ? v.join(", ") : v || "—"}`;
          })
          .join("\n\n") +
        `\n\nMood before activity: ${entry.moodCheck?.before ?? moodBefore ?? "Not recorded"}` +
        (entry.moodCheck
          ? `\nMood after activity: ${entry.moodCheck.after} / 10\nMood rating change: ${entry.moodCheck.after - entry.moodCheck.before} points`
          : "");
      bindMoodRating(content, {
        id: "tool-mood-after",
        outputId: "tool-mood-after-value",
        buttonId: "tool-mood-compare",
        onSubmit: (moodAfter) => {
          entry.moodCheck = Number.isFinite(moodBefore) ? { before: moodBefore, after: moodAfter } : null;
          const comparison = content.querySelector("#mood-comparison");
          comparison.innerHTML = Number.isFinite(moodBefore) ? moodComparisonMarkup(moodBefore, moodAfter) : `<p>Your optional rating now: ${moodAfter} / 10. There is no before rating to compare.</p>`;
          comparison.hidden = false;
          content.querySelector("#result-actions").hidden = false;
          comparison.scrollIntoView({ behavior: "smooth", block: "center" });
        },
      });
      content.querySelector("#save-map").onclick = () => {
        try {
          saveMap(entry);
          content.querySelector("#result-status").textContent =
            "Saved on this device. Other people who use this browser profile may be able to see it.";
        } catch {
          content.querySelector("#result-status").textContent =
            "This browser could not save the note. Try Download instead.";
        }
      };
      content.querySelector("#download-map").onclick = () =>
        downloadText(`${tool.id}.txt`, text());
      content.querySelector("#copy-map").onclick = async () => {
        try {
          await navigator.clipboard.writeText(text());
          content.querySelector("#result-status").textContent = "Copied.";
        } catch {
          content.querySelector("#result-status").textContent =
            "Copy was blocked by this browser. Use Download instead.";
        }
      };
      result.scrollIntoView({ behavior: "smooth" });
      } catch (error) {
        const result = content.querySelector("#tool-result");
        if (result) {
          result.hidden = false;
          result.innerHTML = `<p class="notice" role="alert">The reflection could not be built. Your answers are still here—please try again.</p>`;
          result.scrollIntoView({ behavior: "smooth" });
        }
        console.error("Could not build reflection:", error);
      }
    };
    form.onreset = () => {
      setTimeout(() => {
        content.querySelector("#tool-result").hidden = true;
        updateCreative();
      }, 0);
    };
    if (tool.kind === "pattern") {
      content
        .querySelectorAll("input,select")
        .forEach((el) => el.addEventListener("input", updateCreative));
      content
        .querySelectorAll("select")
        .forEach((el) => el.addEventListener("change", updateCreative));
      updateCreative();
    }
    if (tool.kind === "sound") {
      let context = null,
        nodes = [];
      const stop = () => {
        for (const n of nodes)
          try {
            n.stop?.();
            n.disconnect?.();
          } catch {}
        nodes = [];
        content.querySelector("#sound-status").textContent = "Sound stopped.";
      };
      content.querySelector("#sound-stop").onclick = stop;
      content.querySelector("#sound-play").onclick = async () => {
        stop();
        try {
          const C = window.AudioContext || window.webkitAudioContext;
          if (!C) throw Error();
          context = context || new C();
          await context.resume();
          const form = content.querySelector("#feature-form"),
            master = context.createGain();
          master.gain.value = 0.11;
          master.connect(context.destination);
          const noise = context.createBufferSource();
          const buffer = context.createBuffer(
              1,
              context.sampleRate * 2,
              context.sampleRate,
            ),
            samples = buffer.getChannelData(0);
          for (let i = 0; i < samples.length; i++)
            samples[i] = (Math.random() * 2 - 1) * 0.22;
          noise.buffer = buffer;
          noise.loop = true;
          const filter = context.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.value = 600;
          const gain = context.createGain();
          gain.gain.value = +form.elements.rain.value / 10;
          noise.connect(filter).connect(gain).connect(master);
          noise.start();
          nodes.push(noise, filter, gain, master);
          for (const [id, freq] of [
            ["tone", 110],
            ["pulse", 55],
          ]) {
            const amount = +form.elements[id].value;
            if (amount > 0) {
              const oscillator = context.createOscillator(),
                g = context.createGain();
              oscillator.type = "sine";
              oscillator.frequency.value = freq;
              g.gain.value = amount / 2200;
              oscillator.connect(g).connect(master);
              oscillator.start();
              nodes.push(oscillator, g);
            }
          }
          content.querySelector("#sound-status").textContent =
            "A quiet, computer-generated mix is playing. Lower the sliders or stop whenever you like.";
        } catch {
          content.querySelector("#sound-status").textContent =
            "Audio is not available in this browser.";
        }
      };
      form.addEventListener("input", () => {
        if (nodes.length)
          content.querySelector("#sound-status").textContent =
            "Changes take effect next time you press Play.";
      });
    }
  }
}
function patternControls() {
  return "";
}
function updateCreative() {
  const box = document.getElementById("pattern-preview");
  if (!box) return;
  const f = document.querySelector("#feature-form"),
    count = +f.elements.density.value,
    shape = f.elements.shape.value,
    palette = f.elements.colour.value,
    motion = f.elements.motion.value;
  const palettes = {
      "Forest & amber": ["#395c4d", "#e6ad51", "#8eaa83"],
      "Berry & lilac": ["#7b4474", "#d887a9", "#bea6da"],
      "Ocean & sky": ["#286c78", "#75bad1", "#bddeca"],
      "Soft greens": ["#61865e", "#bed39c", "#e7d8a0"],
    },
    colors = palettes[palette];
  box.innerHTML = Array.from(
    { length: count },
    (_, i) =>
      `<span class="pattern-piece ${motion === "Still" ? "still" : motion === "Gentle pulse" ? "pulse" : ""}" style="--piece:${colors[i % colors.length]};--turn:${i * 17}deg">${shape === "Circle" ? "●" : shape === "Square" ? "■" : shape === "Triangle" ? "▲" : "✿"}</span>`,
  ).join("");
}
export function renderMaps(root, context = {}) {
  const maps = loadMaps();
  root.innerHTML = `<div class="wrap">${area(context.sync ? "Private account saving" : "Private local saving", "My Maps.", context.sync ? "Your saved observations and experiments sync with your private account. Check the sync indicator before leaving." : "Your saved observations and experiments stay on this device. Choose Saved work in Account to enable private account syncing.")}<div class="notice"><b>Shared device?</b> Other people using this browser profile could open these notes. Download and then clear them on shared devices.</div><div class="row"><button class="button secondary" id="export-maps">Download my maps</button><button class="button secondary" id="clear-maps">Delete all saved notes</button><a href="#tools">Back to tools</a></div><section class="maps-list">${
    maps
      .map(
        (m) =>
          `<article class="map-note"><div class="row spaced"><div><span class="badge">${esc(m.status || "New observation")}</span><h3>${esc(m.title)}</h3><small>${new Date(m.savedAt).toLocaleString()}</small></div><button class="chip" data-delete-map="${esc(m.id)}">Delete note</button></div><details class="map-edit"><summary>Edit these observations</summary><form data-edit-map="${esc(m.id)}">${Object.entries(m.answers || {}).map(([k,v],i)=>`<label class="field">${esc(k)}<textarea name="answer-${i}" rows="3">${esc(Array.isArray(v)?v.join(", "):v)}</textarea></label>`).join("")}<button class="button" type="submit">Save changes</button><p role="status"></p></form></details><div class="map-note-body">${Object.entries(
            m.answers || {},
          )
            .map(
              ([k, v]) =>
                `<section><b>${esc(k.replace(/-/g, " "))}</b><p>${esc(Array.isArray(v) ? v.join(", ") : v)}</p></section>`,
            )
            .join(
              "",
            )}</div>${m.moodCheck ? moodComparisonMarkup(m.moodCheck.before, m.moodCheck.after) : ""}<label class="field">Update the status<select data-status="${esc(m.id)}">${["New observation", "Possible pattern", "Seems reliable", "Testing this", "No longer fits"].map((x) => `<option ${m.status === x ? "selected" : ""}>${x}</option>`).join("")}</select></label></article>`,
      )
      .join("") ||
    '<div class="empty">Nothing saved yet. In a tool, choose “Save to My Maps” when a note is useful to keep.</div>'
  }</section></div>`;
  root.querySelectorAll('[data-edit-map]').forEach(form => { form.onsubmit = event => {
    event.preventDefault();
    try { const next = loadMaps().map(map => map.id !== form.dataset.editMap ? map : {...map, updatedAt:new Date().toISOString(), answers:Object.fromEntries(Object.keys(map.answers || {}).map((key,i)=>[key,form.elements.namedItem(`answer-${i}`).value]))});
      localStorage.setItem(mapKey,JSON.stringify(next)); renderMaps(root,context);
    } catch { form.querySelector('[role=status]').textContent='Changes could not be saved. Copy your changes before leaving.'; }
  }; });
  root.querySelector("#export-maps").onclick = () =>
    downloadText(
      "my-maps.json",
      JSON.stringify(maps, null, 2),
      "application/json",
    );
  root.querySelector("#clear-maps").onclick = () => {
    if (
      confirm(
        "Delete every saved note from this browser? This cannot be undone.",
      )
    ) {
      localStorage.removeItem(mapKey);
      renderMaps(root, context);
    }
  };
  root.querySelectorAll("[data-delete-map]").forEach(
    (b) =>
      (b.onclick = () => {
        localStorage.setItem(
          mapKey,
          JSON.stringify(
            loadMaps().filter((m) => m.id !== b.dataset.deleteMap),
          ),
        );
        renderMaps(root, context);
      }),
  );
  root.querySelectorAll("[data-status]").forEach(
    (s) =>
      (s.onchange = () => {
        const next = loadMaps().map((m) =>
          m.id === s.dataset.status ? { ...m, status: s.value } : m,
        );
        localStorage.setItem(mapKey, JSON.stringify(next));
      }),
  );
}
function downloadText(name, text, type = "text/plain") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1200);
}

export function renderCompass(root, emotions, onChoose) {
  root.innerHTML = `<div class="wrap emotion-page">${area("Feel & notice", "A feeling has more than one dimension.", "Touch or drag the graph to explore nearby feelings. Choose a word that fits, or leave it open.")}${moodRatingMarkup({ id: "compass-mood-before", outputId: "compass-mood-before-value", buttonId: "compass-mood-start", heading: "How are you feeling before you begin?", intro: "Slide to mark your overall mood. This starting point stays in this tab while you explore the compass.", buttonText: "Open the emotion compass →" })}</div>`;
  bindMoodRating(root, {
    id: "compass-mood-before",
    outputId: "compass-mood-before-value",
    buttonId: "compass-mood-start",
    onSubmit: (moodBefore) =>
      renderCompassContent(root, emotions, onChoose, moodBefore),
  });
}

export function renderEmbeddedCompass(root, emotions, onChoose) {
  // Use the identical compass engine in the shared daily check-in dialog,
  // skipping the standalone route's preliminary mood question.
  renderCompassContent(root, emotions, onChoose, null, {embedded:true});
}

function renderCompassContent(root, emotions, onChoose, moodBefore, options={}) {
  let x = 0,
    y = 0,
    current = null,
    family = "All";
  const excludedCompassState = ["sexually", "aroused"].join(" ");
  const familyColors = {
    Fear: "#cc7850",
    Anger: "#c54564",
    Sadness: "#6779d5",
    Surprise: "#18a59c",
    Joy: "#84a937",
    Love: "#d28a3e",
  };
  root.innerHTML = `<div class="wrap emotion-page">${area("Feel & notice", "A feeling has more than one dimension.", "Touch or drag the graph to explore nearby feelings. Choose a word that fits, or leave it open.")}<section class="emotion-intro-note"><p><b>First, check your state.</b> Sleep, hunger, illness, pain, stimulants and sensory load can colour a moment. They deserve their own check, not an emotional label.</p><a class="button" href="#tool/state-check">Open the body & state check →</a></section><div class="tabs emotion-level-tabs"><button class="active" data-level="compass">Compass</button><button data-level="families">Browse feeling families</button><button data-level="state">Body & state cues</button></div><section id="emotion-compass-panel" class="compass-redesign"><div class="compass-card"><p class="compass-direct-instructions">Tap or drag on the graph to explore. Keyboard: use arrow keys to move.</p><div class="compass-plot" id="compass-plot" role="group" tabindex="0" aria-label="Feeling compass. Tap or drag to move, or use arrow keys while focused. Left is unpleasant, right pleasant, top high energy, bottom low energy."><div class="plot-vlabel">HIGH ENERGY</div><div class="plot-horizontal" aria-hidden="true"></div><div class="plot-vertical" aria-hidden="true"></div><button type="button" class="feeling-marker" id="marker" aria-label="Your current position on the compass">+</button><div class="plot-bottom">LOW ENERGY</div><div class="plot-left">UNPLEASANT</div><div class="plot-right">PLEASANT</div></div><p id="compass-feedback" class="compass-sr-feedback sr-only" role="status" aria-live="polite"></p><section id="compass-emotion-detail" class="compass-emotion-detail" aria-live="polite" aria-label="Closest feeling and its explanation"></section></div><aside class="emotion-side"><p class="eyebrow">Possible fits near this position</p><p id="quadrant-copy">These are suggestions to explore, not labels assigned to you.</p><div id="compass-suggestions" class="compass-suggestions"></div><button class="button" type="button" id="checkin-link">Reflect on this feeling ↗</button><p class="fine">This opens a separate, gentle feelings check-in—not the eight-question emotion-to-action tool.</p></aside></section><section class="emotion-word-browser"><div class="section-head"><div><p class="eyebrow">The full word wheel</p><h2>Or find a word that feels close.</h2></div><p class="fine">107 distinct emotion labels, with both “Dismayed” wheel contexts preserved. Select as many feelings as fit, or none.</p></div><label class="field">Search all emotion words<input id="emotion-search" type="search" placeholder="Try tender, exhausted, frustrated…"></label><div class="family-filters" id="family-filters">${["All", "Fear", "Anger", "Sadness", "Surprise", "Joy", "Love"].map((f) => `<button class="chip ${f === "All" ? "active" : ""}" data-family="${f}">${f === "All" ? "All feeling words" : f}</button>`).join("")}</div><div id="emotion-word-results" class="emotion-word-results"></div><div class="mixed-result" id="selected-feelings"></div></section><section id="emotion-profile" class="profile-card" hidden></section><section id="emotion-checkin" class="emotion-checkin" hidden></section><section class="state-compass" id="state-panel" hidden><div class="section-head"><div><p class="eyebrow">State compass · separate from emotion words</p><h2>What else is in the mix?</h2></div><p class="fine">Energy-related, physical, social and sensory states can exist alongside emotions. These are cues to consider, not labels that explain everything.</p></div><div class="state-tags">${stateItems.filter(([label]) => label.toLowerCase() !== excludedCompassState).map(([label, desc]) => `<label class="state-tag"><input type="checkbox" value="${esc(label)}"><span><b>${esc(label)}</b><small>${esc(desc)}</small></span></label>`).join("")}</div><label class="field">Something missing? Add your own state<input id="custom-state" placeholder="e.g. jet-lagged, restless, low blood sugar"></label><p id="state-summary" class="fine" aria-live="polite"></p><a class="button" href="#tool/state-check">Use the fuller state check →</a></section><section class="body-sensations"><p class="eyebrow">From noticing to next steps</p><h2>No single feeling has to decide what happens next.</h2><p>Choose an optional next route. Or stop here.</p><div class="row"><a class="button secondary" href="#tool/body-check">Notice body sensations</a><a class="button secondary" href="#tool/emotion-timeline">Explore a feeling timeline</a><a class="button secondary" href="#tool/mixed-feelings">Make room for mixed feelings</a><a class="button secondary" href="#questions">Explore a decision or challenge</a></div></section></div>`;
  const stateCoordinates = {
    "Tired": [-8, -62], "Sleepy": [-4, -82], "Exhausted": [-30, -92],
    "Wired": [-18, 69], "Restless": [-33, 48], "Hungry": [-22, -24],
    "Hangry": [-62, 28], "Thirsty": [-22, -42], "Ill or in pain": [-70, -54],
    "Overstimulated": [-68, 55], "Understimulated": [-28, -5], "Caffeine-heavy": [-8, 57],
    "Foggy": [-33, -49], "Numb": [-28, -32], "Frazzled": [-57, 33],
    "Overloaded": [-66, 12], "Lonely": [-58, -28],
  };
  const compassStateItems = stateItems.filter(([label]) => label.toLowerCase() !== excludedCompassState);
  const existingLabels = new Set(emotions.map((emotion) => emotion.label.toLowerCase()));
  const stateCandidates = compassStateItems
    .filter(([label]) => !existingLabels.has(label.toLowerCase()))
    .map(([label, description]) => {
      const [sx, sy] = stateCoordinates[label] || [0, 0];
      return {
        id: "state-" + label.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        label, family: "Body / state", parent: null, x: sx, y: sy,
        profile: {
          definition: description,
          function: "This body or context cue may help explain a change in energy, attention, or emotion. It is information to check, not a complete explanation.",
          analogy: "Like a dashboard light: useful to notice, but it does not tell the whole story by itself.",
          situations: "It may appear alongside changes in sleep, food, fluids, health, sensory input, caffeine, social contact, or demands.",
          body: "Notice what is actually present for you; there is no single required body response.",
          thought: "You might notice a pull to rest, eat, drink, move, reduce input, seek company, or pause before interpreting the feeling.",
          need: "A practical body check, choice, comfort, recovery, reduced input, or support may be relevant.",
          confused: "A state can overlap with emotion and influence its intensity without making the emotion unreal.",
          support: "Check basic conditions gently, then see whether the emotional meaning changes. A body state and an emotion can coexist.",
        },
      };
    });
  stateCandidates.push(
    { id: "state-hyper", label: "Hyper / highly activated", family: "Body / state", x: 12, y: 84, profile: { definition: "A plain-language description of unusually high energy, movement, speed, or activation; it is not a diagnosis.", function: "It can describe energy, stimulation, excitement, stress, or several of these together.", analogy: "An engine revving high; the reason for the revs still needs context.", situations: "It may appear with excitement, novelty, urgency, stress, sleep changes, stimulants, or sensory seeking.", body: "Some people notice faster movement, speech, heartbeat, or difficulty settling; others do not.", thought: "Thoughts may feel quick, jump between ideas, or focus strongly on what feels interesting or urgent.", need: "Movement, lower input, rest, or a clear next step may help depending on context.", confused: "High activation can feel pleasant, unpleasant, or mixed; the energy axis cannot determine its cause.", support: "Check what changed in sleep, stimulation, caffeine, stress, and surroundings." } },
    { id: "state-wired-tired", label: "Wired and tired", family: "Body / state", x: -24, y: 24, profile: { definition: "Tiredness and high activation appearing together.", function: "It can flag that energy and alertness are not moving in the same direction.", analogy: "A low battery with too many tabs still open.", situations: "It may appear after long demands, disrupted sleep, stress, illness, or late stimulation.", body: "You may feel depleted but restless, tense, or unable to settle; this varies.", thought: "You might want to stop and also feel unable to switch off.", need: "A gentle transition, lower stimulation, food or drink if needed, rest, or support.", confused: "It can resemble anxiety or agitation, but those words do not identify the cause.", support: "Reduce demands where possible and check practical body-state factors; no breathing pattern is required." } }
  );
  const candidates = [...emotions, ...stateCandidates];
  const familyActions = {
    Fear: "check, pause, seek safety or support", Anger: "protect a boundary or address a blockage",
    Sadness: "seek comfort, connection, rest or time", Surprise: "pause, gather information and update your view",
    Joy: "stay with or share something rewarding", Love: "care for a valued bond while respecting choice",
  };
  const showCompassDetail = (candidate) => {
    if (!candidate) return;
    current = candidate;
    const profile = candidate.profile || profileFor(candidate);
    const actions = familyActions[candidate.family] || "pause, check what matters, and choose what feels workable";
    const cards = [
      ["Definition", profile.definition], ["Possible function", profile.function],
      ["Analogy", profile.analogy], ["Situations it may appear in", profile.situations],
      ["Body sensations / symptoms", profile.body],
      ["Thoughts or action urges", profile.thought + " Possible action pull: " + actions + "."],
      ["Possible needs", profile.need], ["Easy to confuse with", profile.confused],
      ["What might help", profile.support],
    ];
    root.querySelector("#compass-emotion-detail").innerHTML =
      '<div class="compass-profile-heading"><span class="family-orb" style="--emotion-color:' + (familyColors[candidate.family] || "#647f70") + '">' + esc(candidate.family.slice(0, 1)) + '</span><div><p class="eyebrow">' + esc(candidate.family) + (candidate.parent ? " / " + esc(candidate.parent) : "") + '</p><h2>' + esc(candidate.label) + '</h2></div></div><p class="profile-caution">A nearby possibility, not a label assigned by the graph. Keep it, change it, or leave it.</p><div class="compass-profile-grid">' + cards.map(([heading, text]) => '<article><h3>' + esc(heading) + '</h3><p>' + esc(text || "No description has been added yet.") + '</p></article>').join("") + '</div>';
  };
  const renderPosition = () => {
    const marker = root.querySelector("#marker");
    marker.style.left = (8 + (x + 100) * 0.42) + "%";
    marker.style.top = (8 + (100 - y) * 0.42) + "%";
    const pleasant = x > 24 ? "pleasant" : x < -24 ? "unpleasant" : "mixed or neither";
    const energy = y > 33 ? "higher energy" : y < -33 ? "lower energy" : "middle energy";
    root.querySelector("#compass-feedback").textContent = pleasant + " · " + energy + ". Nearby words updated.";
    root.querySelector("#quadrant-copy").textContent = "Three words are closest to this position. Any of them may fit, or none may.";
    const holder = root.querySelector("#compass-suggestions");
    const matches = nearestEmotions(candidates, x, y, 3);
    holder.replaceChildren();
    matches.forEach((candidate, index) => {
      const suggestion = document.createElement("button");
      suggestion.type = "button";
      suggestion.className = "compass-suggestion" + (index === 0 ? " selected" : "");
      suggestion.setAttribute("aria-pressed", String(index === 0));
      suggestion.innerHTML = '<b>' + esc(candidate.label) + '</b><small>' + esc(candidate.family) + (candidate.parent ? " · " + esc(candidate.parent) : "") + '</small>';
      suggestion.addEventListener("click", () => {
        holder.querySelectorAll(".compass-suggestion").forEach((other) => {
          const selected = other === suggestion;
          other.classList.toggle("selected", selected);
          other.setAttribute("aria-pressed", String(selected));
        });
        showCompassDetail(candidate);
      });
      holder.append(suggestion);
    });
    if (matches.length) showCompassDetail(matches[0]);
  };
  const updateResults = () => {
    const q = root.querySelector("#emotion-search").value.trim().toLowerCase();
    const fam = family;
    const shown = emotions.filter(
      (e) =>
        (fam === "All" || e.family === fam) &&
        (!q ||
          [e.label, e.family, e.parent || ""]
            .join(" ")
            .toLowerCase()
            .includes(q)),
    );
    root.querySelector("#emotion-word-results").innerHTML = shown.length
      ? shown
          .map(
            (e) =>
              `<button type="button" class="emotion-word" data-emotion="${esc(e.id)}" style="--emotion-color:${familyColors[e.family]}"><b>${esc(e.label)}</b><small>${esc(e.family)}${e.parent ? " · " + esc(e.parent) : ""}</small></button>`,
          )
          .join("")
      : `<div class="empty">No matching wheel word. Search the separate state cues, or add a word of your own during the feelings check-in.</div>`;
    root.querySelectorAll("[data-emotion]").forEach(
      (btn) =>
        (btn.onclick = () => {
          current = emotions.find((e) => e.id === btn.dataset.emotion);
          const profile = profileFor(current);
          const saved = selected.has(current.id);
          root.querySelector("#emotion-profile").hidden = false;
          root.querySelector("#emotion-profile").innerHTML =
            `<div class="profile-head"><span class="family-orb" style="--emotion-color:${familyColors[current.family]}">${current.family.slice(0, 1)}</span><div><p class="eyebrow">${esc(current.family)}${current.parent ? " / " + esc(current.parent) : ""}</p><h2>${esc(current.label)}</h2></div><button class="icon-button" id="close-profile" aria-label="Close emotion notes">×</button></div><p class="profile-caution">A starting description, not a definition of you. Words have fuzzy edges; this one may not fit your experience.</p><div class="profile-grid">${[
              ["Definition", profile.definition],
              ["A possible function", profile.function],
              ["An analogy", profile.analogy],
              ["Situations it may appear in", profile.situations],
              ["Body sensations", profile.body],
              ["Thoughts you might notice", profile.thought],
              ["Possible needs", profile.need],
              ["Easy to confuse with", profile.confused],
              ["What might help", profile.support],
            ]
              .map(
                ([h, t]) => `<article><h3>${h}</h3><p>${esc(t)}</p></article>`,
              )
              .join(
                "",
              )}</div><div class="row"><button class="button" id="toggle-feeling">${saved ? "Remove from mixed feelings" : "Add to my mixed feelings"}</button><button class="button secondary" id="begin-emotion-checkin">${options.embedded ? "Use this feeling in daily check-in" : "Start a feelings check-in"}</button></div>`;
          root.querySelector("#close-profile").onclick = () =>
            (root.querySelector("#emotion-profile").hidden = true);
          root.querySelector("#toggle-feeling").onclick = () => {
            if (selected.has(current.id)) selected.delete(current.id);
            else selected.set(current.id, current);
            updateResults();
            renderSelected();
            updateProfileButton();
          };
          root.querySelector("#begin-emotion-checkin").onclick = () =>
            renderCheckIn(current.label);
          root
            .querySelector("#emotion-profile")
            .scrollIntoView({ behavior: "smooth", block: "start" });
        }),
    );
    renderSelected();
  };
  const selected = new Map();
  const renderSelected = () => {
    root.querySelector("#selected-feelings").innerHTML = selected.size
      ? `<p><b>Words you chose</b> — mixed feelings can coexist.</p><div class="emotion-list">${[...selected.values()].map((e) => `<button type="button" data-remove="${e.id}">${esc(e.label)} ×</button>`).join("")}</div><button class="button secondary" type="button" id="checkin-selected">${options.embedded ? "Use these words in daily check-in" : "Check in with these words"}</button>`
      : "";
    root.querySelectorAll("[data-remove]").forEach(
      (b) =>
        (b.onclick = () => {
          selected.delete(b.dataset.remove);
          renderSelected();
          updateResults();
        }),
    );
    root
      .querySelector("#checkin-selected")
      ?.addEventListener("click", () =>
        renderCheckIn([...selected.values()].map((e) => e.label).join(", ")),
      );
  };
  const updateProfileButton = () => {
    if (!current) return;
    const b = root.querySelector("#toggle-feeling");
    if (b)
      b.textContent = selected.has(current.id)
        ? "Remove from mixed feelings"
        : "Add to my mixed feelings";
  };
  function renderCheckIn(chosen = "") {
    if(options.embedded){
      const label=String(chosen||current?.label||"").trim();
      if(label)onChoose?.({label});
      return;
    }
    const box = root.querySelector("#emotion-checkin");
    box.hidden = false;
    renderCheckInForm(chosen, moodBefore);
    box.scrollIntoView({ behavior: "smooth" });
  }
  function renderCheckInForm(chosen, moodBefore) {
    const box = root.querySelector("#emotion-checkin");
    box.innerHTML = `<p class="eyebrow">A separate feelings check-in</p><h2>Stay curious about this feeling.</h2><p>This is not the eight-question emotion-to-action reflection. It is an optional, short check-in attached to the compass.</p><form id="feelings-form">${[
        ["word", "What word or words fit right now?"],
        [
          "where",
          "Where were you, and what happened just before the feeling changed?",
        ],
        [
          "body",
          "What, if anything, do you notice in your body, energy or surroundings?",
        ],
        ["urge", "What are you drawn to do, if anything?"],
        ["need", "What might matter or need attention?"],
        [
          "help",
          "Would support, rest, information, movement, company, a boundary, or “nothing yet” be useful?",
        ],
      ]
        .map(
          ([id, label]) =>
            `<label class="field">${label}<textarea name="${id}" ${id === "word" ? `placeholder="${esc(chosen)}"` : ""}></textarea></label>`,
        )
        .join(
          "",
        )}<div class="row"><button class="button">Finish check-in</button><button class="button secondary" id="close-checkin" type="button">Close without saving</button></div></form><div id="feelings-summary" class="notice" hidden></div><p class="fine">Nothing is sent to the site. Save this check-in to My Maps only if you choose to.</p>`;
    box.querySelector("#close-checkin").onclick = () => (box.hidden = true);
    box.querySelector("form").onsubmit = (e) => {
      e.preventDefault();
      const d = Object.fromEntries(
        [...new FormData(e.target)].map(([k, v]) => [k, v.trim()]),
      );
      const summary = box.querySelector("#feelings-summary");
      summary.hidden = false;
      summary.innerHTML = `<h3>Your check-in</h3>${Object.entries(d)
        .filter(([, v]) => v)
        .map(([k, v]) => `<p><b>${esc(k)}</b><br>${esc(v)}</p>`)
        .join("")}${moodRatingMarkup({
          id: "compass-checkin-after",
          outputId: "compass-checkin-after-value",
          buttonId: "compass-checkin-compare",
          heading: "How are you feeling now?",
          intro: "After the check-in, slide to mark your overall mood again.",
          buttonText: "Show my mood change →",
        })}<div id="compass-mood-comparison" hidden></div><button class="button" id="save-feelings" type="button" hidden>Save to My Maps</button><p class="fine" id="save-feelings-status" role="status"></p>`;
      bindMoodRating(box, {
        id: "compass-checkin-after",
        outputId: "compass-checkin-after-value",
        buttonId: "compass-checkin-compare",
        onSubmit: (moodAfter) => {
          const comparison = box.querySelector(
            "#compass-mood-comparison",
          );
          comparison.innerHTML = moodComparisonMarkup(
            moodBefore,
            moodAfter,
          );
            comparison.hidden = false;
            comparison.scrollIntoView({ behavior: "smooth", block: "center" });
            const saveButton = box.querySelector("#save-feelings");
          saveButton.hidden = false;
          saveButton.onclick = () => {
            try {
              saveMap({
                title: "Feelings check-in",
                tool: "emotion-check-in",
                answers: d,
                moodCheck: { before: moodBefore, after: moodAfter },
              });
              box.querySelector("#save-feelings-status").textContent =
                "Saved on this device.";
            } catch {
              box.querySelector("#save-feelings-status").textContent =
                "Could not save here. You can keep these notes in this tab.";
            }
          };
        },
      });
    };
  }
  if(options.embedded){
    root.classList.add("ns-embedded-compass");
    root.querySelector("#checkin-link").textContent="Use this feeling in my daily check-in →";
    const note=root.querySelector(".emotion-side .fine");
    if(note)note.textContent="Your chosen word will be added to the same check-in you open from Home or Lifestyle. Nothing is saved until you confirm.";
  }
  root.querySelector("#checkin-link").onclick = () =>
    renderCheckIn(current?.label || "");
  root.querySelector("#emotion-search").oninput = updateResults;
  root.querySelectorAll("[data-family]").forEach(
    (b) =>
      (b.onclick = () => {
        family = b.dataset.family;
        root
          .querySelectorAll("[data-family]")
          .forEach((x) => x.classList.toggle("active", x === b));
        updateResults();
      }),
  );
  root.querySelectorAll("[data-level]").forEach(
    (b) =>
      (b.onclick = () => {
        const level = b.dataset.level;
        root
          .querySelectorAll("[data-level]")
          .forEach((x) => x.classList.toggle("active", x === b));
        root.querySelector("#emotion-compass-panel").hidden =
          level !== "compass";
        root.querySelector(".emotion-word-browser").hidden = level === "state";
        root.querySelector("#state-panel").hidden = level !== "state";
      }),
  );
  root.querySelector("#state-panel").onchange = () => {
    const chosen = [...root.querySelectorAll(".state-tag input:checked")].map(
      (c) => c.value,
    );
    const extra = root.querySelector("#custom-state").value.trim();
    if (extra) chosen.push(extra);
    root.querySelector("#state-summary").textContent = chosen.length
      ? `You selected: ${chosen.join(" · ")}. These can coexist with any emotion.`
      : "Choose any cues that feel relevant, or none.";
  };
  root.querySelector("#custom-state").oninput = () =>
    root.querySelector("#state-panel").onchange();
  const plot = root.querySelector("#compass-plot");
  let dragging = false;
  const pointer = (ev) => {
    const r = plot.getBoundingClientRect();
    x = Math.max(
      -100,
      Math.min(100, ((ev.clientX - r.left) / r.width - 0.5) * 200),
    );
    y = Math.max(
      -100,
      Math.min(100, (0.5 - (ev.clientY - r.top) / r.height) * 200),
    );
    renderPosition();
  };
  plot.onpointerdown = (ev) => {
    dragging = true;
    plot.setPointerCapture(ev.pointerId);
    pointer(ev);
  };
  plot.onpointermove = (ev) => {
    if (dragging) pointer(ev);
  };
  plot.onpointerup = () => (dragging = false);
  plot.onpointercancel = () => (dragging = false);
  // With the visual sliders gone, preserve precise non-pointer control.
  plot.addEventListener("keydown", event => {
    const step=event.shiftKey?20:8;
    if(event.key==="ArrowLeft")x=Math.max(-100,x-step);
    else if(event.key==="ArrowRight")x=Math.min(100,x+step);
    else if(event.key==="ArrowUp")y=Math.min(100,y+step);
    else if(event.key==="ArrowDown")y=Math.max(-100,y-step);
    else if(event.key==="Home"){x=0;y=0;}
    else return;
    event.preventDefault();
    renderPosition();
  });
  root.querySelectorAll("[data-level]").forEach((b) => {
    if (b.dataset.level === "state")
      root.querySelector("#state-panel").hidden = true;
  });
  root.querySelector("#state-panel").onchange();
  renderPosition();
  updateResults();
}

const routes = [
  [
    "spiralling",
    "I’m spiralling",
    ["state-check", "grounding", "reality-map", "worry-sort"],
    "Start with a state check, then separate what happened from what the worry says it means.",
  ],
  [
    "decision",
    "I can’t make a decision",
    ["brain-dump", "values-discovery", "decision-map", "future-perspectives"],
    "Externalise the options, name the values, then look for a reversible next step.",
  ],
  [
    "argument",
    "We had an argument",
    ["quick-reset", "conversation-map", "repair", "needs-clarifier"],
    "If useful, settle first; then map what happened and what each person may need.",
  ],
  [
    "start",
    "I can’t get started",
    ["state-check", "friction", "motivation-map", "small-step"],
    "Check energy and access; locate the barrier; choose one meaningful small move.",
  ],
  [
    "feeling",
    "I don’t know what I’m feeling",
    ["state-check", "body-check", "compass", "emotion-check-in"],
    "Start with state and sensations, then use the emotion words only if they fit.",
  ],
  [
    "self",
    "I feel bad about myself",
    [
      "reality-map",
      "personal-rules",
      "assumption-finder",
      "pattern-experiment",
    ],
    "Separate a specific event from a global judgement and find one assumption to test.",
  ],
  [
    "overload",
    "Everything feels too much",
    ["quick-reset", "load-balancer", "brain-dump", "small-step"],
    "Begin with less analysis, then reduce one demand and choose what can wait.",
  ],
];
export function renderRoutes(root) {
  root.innerHTML = `<div class="wrap">${area("Routes rather than tools", "You don’t need to know what to search for.", "Choose a familiar starting point. Each route offers a handful of tools in a suggested order; skip, change or stop whenever you like.")}<div class="grid">${routes.map(([id, label, ids, desc]) => `<button type="button" class="card route-card" data-route="${id}"><span class="index">↗</span><h3>${label}</h3><p>${desc}</p><span class="arrow">Explore route →</span></button>`).join("")}</div><section id="route-detail" class="route-detail" hidden></section></div>`;
  root.querySelectorAll("[data-route]").forEach(
    (b) =>
      (b.onclick = () => {
        const [, label, ids, desc] = routes.find(
          (r) => r[0] === b.dataset.route,
        );
        const box = root.querySelector("#route-detail");
        box.hidden = false;
        box.innerHTML = `<p class="eyebrow">A possible sequence</p><h2>${label}</h2><p>${desc}</p><ol class="route-steps">${ids
          .map((id) => {
            const t = tools.find((x) => x.id === id) || {
              id: "compass",
              title: "Emotion compass",
              short: "Describe the moment in your own words.",
            };
            return `<li><a href="#tool/${t.id}"><b>${esc(t.title)}</b><small>${esc(t.short)}</small><span>Open →</span></a></li>`;
          })
          .join(
            "",
          )}</ol><button class="button secondary" id="route-close">Close this route</button>`;
        box.querySelector("#route-close").onclick = () => (box.hidden = true);
        box.scrollIntoView({ behavior: "smooth" });
      }),
  );
}

export function renderCommunity(root, initial = "feedback") {
  const embed = (url) => { const target = new URL(url); target.searchParams.set("embedded", "true"); return target.toString(); };
  root.innerHTML = `<div class="wrap">${area("Community", "Help shape what we make next.", "Vote for the questions you want explored, suggest improvements, challenge an idea, or share a counterexample.")}<div class="notice community-note"><b>Thoughtful disagreement belongs here.</b> “This didn’t fit me” or “another explanation may be…” can be more useful than simple agreement. Please don’t submit passwords or urgent/private health details to a public project form.</div><div class="form-tabs"><button class="chip" data-form="feedback">Community feedback</button><button class="chip" data-form="appFeedback">App feedback</button><button class="chip" data-form="volunteer">Volunteer Guild</button></div><section id="community-form"></section><div class="community-mail"><p>Prefer a direct email? Contact <a href="mailto:nobodyssimple@outlook.com">nobodyssimple@outlook.com</a>.</p><p class="fine">The forms are operated by Google. Their responses and notification settings are controlled in Google Forms, not by this website. See the setup guide before launch to verify who receives submissions.</p></div></div>`;
  const show = (kind) => {
    const url = kind === "feedback" ? forms.feedback : kind === "appFeedback" ? forms.appFeedback : forms.volunteer,
      label = kind === "feedback" ? "Community Feedback form" : kind === "appFeedback" ? "App feedback form" : "Volunteer Guild";
    root
      .querySelectorAll("[data-form]")
      .forEach((b) => b.classList.toggle("active", b.dataset.form === kind));
    root.querySelector("#community-form").innerHTML =
      `<div class="embed-shell"><div class="embed-title"><p class="eyebrow">${kind === "feedback" ? "Ideas, votes & counterexamples" : kind === "appFeedback" ? "Tell us about using Nobody’s Simple" : "Join the contributor guild"}</p><h2>${label}</h2><a href="${url}" rel="noopener noreferrer" target="_blank">Open this form in a new tab ↗</a></div><iframe src="${embed(url)}" title="Nobody’s Simple ${label}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
  };
  root
    .querySelectorAll("[data-form]")
    .forEach((b) => (b.onclick = () => show(b.dataset.form)));
  show(initial);
}

export function renderInstall(root) {
  root.innerHTML = `<div class="wrap install-page">${area("Carry the field guide with you", "Nobody’s Simple, on your home screen.", "This is a web app. Add it to your phone like an app—no app-store listing needed.")}<section class="install-steps"><article><span>01</span><h2>iPhone or iPad</h2><p>Open this site in Safari. Tap the Share button, then choose <b>Add to Home Screen</b>.</p></article><article><span>02</span><h2>Android</h2><p>Open the site in Chrome. Open the browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>.</p></article><article><span>03</span><h2>Desktop</h2><p>If your browser shows an install icon in the address bar or menu, choose it to add the site as an app window.</p></article></section><div class="notice">The public curriculum and tools can be available offline after a visit. Embedded videos, Google Forms and publishing need an internet connection. Notes saved to My Maps stay in this browser profile.</div><a class="button" href="#home">Back to the homepage</a></div>`;
}

export const formLinks = forms;
