/* Nobody's Simple — Stage 8 service worker.
 * A small, reliable install cache and deliberate offline fallback. Public
 * static assets may be cached; Firebase requests and personal data never are.
 * New assets are cached when visited rather than forcing a large precache.
 */
const CACHE = 'nobodyssimple-release-v300-community-reading';
const OWN_CACHE_PREFIXES = ['nobodyssimple-v', 'nobodyssimple-release-v'];
const SCOPE = self.registration.scope;
const OFFLINE = new URL('offline.html', SCOPE).href;
const INSTALL_ESSENTIAL = ['offline.html'];
// Static SDK code only; never cache Firebase authentication or database traffic.
const SDK_FILES = ['firebase-app.js','firebase-auth.js','firebase-firestore.js','firebase-app-check.js'].map(x=>'https://www.gstatic.com/firebasejs/13.0.0/'+x);
const INSTALL_OPTIONAL = [
  'ns-blog-domains.mjs',
  'ns-character-loadout.mjs', 'ns-loadout-catalogue.mjs', 'ns-character-loadout.css',
  'ns-destination-banners.css', 'banner-art/ns-banner-community-forum.webp', 'banner-art/ns-banner-direct-messages.webp', 'banner-art/ns-banner-gratitude.webp', 'banner-art/ns-banner-learn.webp',
  'index.html', 'ns-learn-reading.mjs', 'ns-learn-depth.mjs', 'learn-content/narcissism-depth.mjs', 'learn-content/reputation-repair-models.mjs', 'learn-content/reputation-repair-perspectives.mjs', 'ns-reputation-perspectives.mjs', 'learn-content/reading-openings.mjs', 'learn-content/reading-additional.mjs', 'learn-content/reading-interpersonal.mjs', 'learn-content/interpersonal-adaptations.mjs', 'ns-learn-reading-player.mjs', 'ns-learn-reading.css', 'accounts.mjs', 'account-storage.mjs', 'account-policy.mjs', 'account-sync.mjs', 'account-config.mjs', 'account-i18n.mjs', 'account-free.mjs', 'core.mjs', 'ns-field-guide-notebook.mjs', 'ns-field-guide-notebook.css', 'ns-notebook-helpers.mjs', 'ns-notebook-attachments.mjs', 'ns-notebook-indexer.html', 'ns-quick-tools.mjs', 'ns-quick-tools.css', 'logo.png', 'manifest.webmanifest',
  'styles.css', 'account.css', 'strategy.css', 'community.css', 'ns-community-campfire.css', 'community-ui.mjs', 'community-art/lantern-gathering.svg', 'community-art/quiet-letters.svg', 'community-art/campfire-reference-hero.svg', 'community-art/campfire-hero.svg', 'community-art/lantern-seat.svg', 'community-art/campfire-card.svg',
  'app-design.css', 'ns-shell.css', 'ns-home.css',
  'ns-tool-library.css', 'ns-learn.css', 'ns-learn-courses.css', 'ns-learn-catalog-v2.css', 'ns-learn-makeover.css', 'ns-strategy-player.css', 'ns-atlas-immersion.css', 'ns-psychology-language-player.css', 'ns-learn-immersive.css', 'ns-contingent-selfworth.css', 'ns-contingent-selfworth-player.mjs', 'learn-content/contingent-self-worth-unit.json', 'ns-learn-catalog-v2.mjs', 'ns-learn-content-v2.mjs', 'ns-learn-engine-v2.mjs', 'ns-learn-progress-v2.mjs', 'ns-learn-player-v2.mjs', 'ns-strategy-player.mjs', 'ns-strategy-curriculum.mjs', 'ns-learn-dialogue.mjs', 'ns-learn-cast.mjs',
  'learn-art/scenery-hero.svg', 'learn-art/scenery-featured.svg', 'learn-art/scenery-emotions.svg', 'learn-art/scenery-relationships.svg', 'learn-art/scenery-boundaries.svg', 'learn-art/scenery-focus.svg', 'learn-art/scenery-communication.svg', 'ns-quiet-navigation.css', 'ns-blog-notebook.css', 'ns-field-guide.css', 'ns-field-guide-journal.css', 'ns-field-guide-workspace.css', 'ns-profile-missions.mjs', 'ns-life-appearance.mjs', 'ns-life-skin-tones.mjs', 'ns-life-layered-avatar.mjs', 'ns-public-character.mjs', 'ns-life-wardrobe-fallback.mjs', 'ns-sanctuary.mjs', 'ns-sanctuary-rest.mjs', 'ns-character-model.mjs', 'ns-character-preview.mjs', 'ns-character-focus.mjs', 'ns-life-shell.mjs', 'ns-life-shell.css', 'ns-self-map.mjs', 'ns-self-map.css', 'ns-field-guide-workspace-ui.mjs', 'ns-field-guide-workspace-data.mjs', 'field-guide-art/paper-hills.svg', 'field-guide-art/mountain-stamp.svg', 'ns-urge-pause.css',
  'ns-integrations.css', 'ns-vision.css', 'ns-home-refined.css', 'ns-home-scrapbook.css', 'home-art/watercolor-countryside.svg', 'home-art/daisy-sticker.svg',
  'lifestyle.css', 'lifestyle-practice.css', 'ns-lifestyle-studio.css', 'ns-daily-checkin.css', 'ns-daily-deed-quest.css', 'ns-lifestyle-checkin-hero.css', 'lifestyle-art/daily-deed-journey.svg', 'lifestyle-art/mission-garden.svg', 'ns-daily-checkin.mjs', 'lifestyle-art/studio-window.svg', 'lifestyle-art/studio-meadow.svg', 'lifestyle.mjs', 'ns-lifestyle-workflow.mjs', 'lifestyle-practice.mjs', 'lifestyle-practice-content.mjs', 'lifestyle-practice-ui.mjs', 'lifestyle-deeds.mjs', 'simplyfocus.mjs', 'strategy.mjs', 'ns-course-lab-schema.mjs', 'ns-course-blueprints.mjs', 'ns-learn-course-progress.css', 'ns-learn-courses.mjs', 'ns-topic-publications.mjs', 'ns-blog-notebook.mjs', 'site.mjs', 'ns-shell.mjs',
  'ns-home-updates.mjs', 'ns-field-guide.mjs', 'ns-field-guide-data.mjs', 'ns-urge-pause.mjs', 'ns-cultural-atlas.css', 'ns-cultural-atlas.mjs', 'ns-cultural-atlas-investigations.mjs', 'ns-cultural-atlas-south-asia.mjs', 'ns-cultural-atlas-southeast-asia.mjs', 'ns-cultural-atlas-north-america.mjs', 'ns-cultural-atlas-central-asia.mjs', 'ns-cultural-atlas-central-asia-a.mjs', 'ns-cultural-atlas-central-asia-b.mjs', 'ns-cultural-atlas-central-asia-c.mjs', 'ns-cultural-atlas-central-asia-d.mjs', 'ns-cultural-atlas-central-asia-e.mjs', 'ns-cultural-atlas-central-asia-f.mjs', 'ns-cultural-atlas-russia.mjs', 'ns-cultural-atlas-russia-a.mjs', 'ns-cultural-atlas-russia-b.mjs', 'ns-cultural-atlas-russia-c.mjs', 'ns-cultural-atlas-russia-d.mjs', 'ns-cultural-atlas-russia-e.mjs', 'ns-cultural-atlas-mexico.mjs', 'ns-cultural-atlas-mexico-a.mjs', 'ns-cultural-atlas-mexico-b.mjs', 'ns-cultural-atlas-mexico-c.mjs', 'ns-cultural-atlas-mexico-d.mjs', 'ns-cultural-atlas-mexico-e.mjs', 'ns-cultural-atlas-articles.mjs', 'ns-cultural-atlas-viewport.mjs', 'ns-cultural-atlas-geography.mjs', 'ns-investigate.mjs', 'ns-investigate.css',
  'ns-problem-map.mjs', 'ns-universal-console.mjs', 'ns-problem-guide.mjs', 'ns-emotional-calculator.css',
  'ns-precision-content.mjs', 'ns-precision-console.mjs', 'ns-precision-guide.mjs', 'ns-precision.css',
  'ns-inclusive-topics-a.mjs','ns-inclusive-topics-b.mjs','ns-inclusive-topics.mjs',
  'ns-cfm-culture.mjs','ns-cfm-faith.mjs','ns-cfm-migration.mjs','ns-cfm-guides.mjs','ns-cfm-extra-culture.mjs','ns-cfm-extra-faith.mjs','ns-cfm-extra-migration.mjs','ns-cfm-prose-culture.mjs','ns-cfm-prose-faith.mjs','ns-cfm-prose-migration.mjs','ns-cfm-manual-data.mjs', 'ns-cfm-advice-culture.mjs','ns-cfm-advice-faith.mjs','ns-cfm-advice-migration.mjs', 'ns-cfm-advice-more-culture.mjs','ns-cfm-advice-more-faith.mjs','ns-cfm-advice-more-migration.mjs', 'ns-manual-popup-advice.mjs', 'ns-body-guide-data.mjs','ns-health-manual-data.mjs','ns-health-body-records.mjs','ns-health-body-records-1.mjs','ns-health-body-records-2.mjs','ns-health-body-records-3.mjs','ns-health-body-records-4.mjs','ns-health-body-records-5.mjs','ns-health-sexuality-records.mjs','ns-health-sexuality-records-1.mjs','ns-health-sexuality-records-2.mjs','ns-health-sexuality-records-3.mjs','ns-health-sexuality-records-4.mjs','ns-health-sexuality-records-5.mjs','ns-health-sensory-advice.mjs','ns-health-legacy-advice.mjs', 'ns-access-neuro-records-1.mjs', 'ns-access-neuro-records-2.mjs', 'ns-access-neuro-records-3.mjs', 'ns-access-neuro-records-4.mjs', 'ns-access-neuro-records-5.mjs', 'ns-access-disability-records-1.mjs', 'ns-access-disability-records-2.mjs', 'ns-access-disability-records-3.mjs', 'ns-access-disability-records-4.mjs', 'ns-access-deepening.mjs', 'ns-access-manual-data.mjs', 'ns-cfm-scenes-culture.mjs','ns-cfm-scenes-faith.mjs','ns-cfm-scenes-migration.mjs',
   'ns-atlas-extended.mjs','ns-atlas-variations.mjs','ns-atlas-extended-variations.mjs','ns-atlas-core.mjs','ns-atlas-console.mjs',
  'ns-atlas-session.mjs','ns-atlas-worksheets.mjs','ns-atlas-guide.mjs','ns-atlas-tool.mjs','ns-atlas.css',
  'ns-reasoning-model.mjs','ns-reasoning-console.mjs','ns-reasoning-bridge.mjs','ns-reasoning.css',
  'ns-needs-catalog.mjs','ns-needs-console.mjs', 'ns-needs-themes.mjs','ns-needs-activities.mjs','ns-needs.css',
  'ns-steady-guide-utils.mjs','ns-steady-guides-a.mjs','ns-steady-guides-b.mjs','ns-steady-guidebook.mjs','ns-steady-guidebook.css',
  'ns-pathway-content.mjs','ns-pathway-guidebook.mjs',
  'ns-integrated-workbook-data.mjs','ns-integrated-workbook.mjs','ns-integrated-workbook.css',
  'ns-intervention-cards.mjs','ns-intervention-chooser.mjs', 'ns-topic-reading-data.mjs', 'ns-topic-reading-ui.mjs','ns-intervention-chooser.css',
  'ns-regulation-games-data.mjs','ns-regulation-games.mjs','ns-regulation-games.css',
  'quote-content.mjs','wisbody-content.mjs','wisbody-ui.mjs','wisbody-reflections.css',
  'wisbody/reflections-self-worth.mjs','wisbody/reflections-relationships.mjs',
  'wisbody/reflections-control.mjs','wisbody/reflections-identity.mjs',
  'wisbody/reflections-emotions.mjs','wisbody/reflections-meaning.mjs',
  'wisbody/reflections-action.mjs','wisbody/reflections-thinking.mjs',
  'wisbody/reflections-past.mjs','wisbody/reflections-belonging.mjs',
];
// Complete public module set: the main shell has static imports beyond the notebook.
// Fill these in small batches to make an already-installed app usable offline.
const OFFLINE_MODULES = [
  "account-play-bridge.mjs",
  "app-design.mjs",
  "big-five-atlas.mjs",
  "big-five-profile.mjs",
  "community-data.mjs",
  "community-policy.mjs",
  "crash-topics.mjs",
  "data.mjs",
  "emotion-profiles.mjs",
  "features.mjs",
  "interactive-tools.mjs",
  "intervention-book.mjs",
  "intervention-data.mjs",
  "intervention-guides.mjs",
  "intervention-layers.mjs",
  "intervention-method-library.mjs",
  "intervention-resources.mjs",
  "life-navigation.mjs",
  "lifestyle-reminders.mjs",
  "lifestyle-storage.mjs",
  "load-balancer.mjs",
  "masking-map.mjs",
  "nd-play-v3.mjs",
  "nd-play-v4.mjs",
  "nd-play.mjs",
  "ns-appearance-editorial-a.mjs",
  "ns-appearance-editorial-b.mjs",
  "ns-behaviour-editorial-a.mjs",
  "ns-behaviour-editorial-b.mjs",
  "ns-behaviour-editorial-c.mjs",
  "ns-behaviour-editorial-d.mjs",
  "ns-behaviour-guide-data.mjs",
  "ns-behaviour-interactive-a.mjs",
  "ns-behaviour-interactive-b.mjs",
  "ns-behaviour-interactive-c.mjs",
  "ns-behaviour-interactive-d.mjs",
  "ns-behaviour-support-extra.mjs",
  "ns-catalogue-progress.mjs",
  "ns-change-editorial-a.mjs",
  "ns-change-editorial-b.mjs",
  "ns-changes-guide-data.mjs",
  "ns-clinical-builder.mjs",
  "ns-clinical-depth-a.mjs",
  "ns-clinical-depth-b.mjs",
  "ns-clinical-depth-c.mjs",
  "ns-clinical-depth-d.mjs",
  "ns-clinical-depth-data.mjs",
  "ns-clinical-editorial-a.mjs",
  "ns-clinical-editorial-b.mjs",
  "ns-clinical-editorial-c.mjs",
  "ns-clinical-editorial-d.mjs",
  "ns-clinical-guide-data.mjs",
  "ns-clinical-ideas-a.mjs",
  "ns-clinical-ideas-b.mjs",
  "ns-clinical-ideas-c.mjs",
  "ns-clinical-ideas-d.mjs",
  "ns-clinical-routes-a.mjs",
  "ns-clinical-routes-b.mjs",
  "ns-clinical-routes-c.mjs",
  "ns-clinical-routes-d.mjs",
  "ns-connection-editorial-a.mjs",
  "ns-connection-editorial-b.mjs",
  "ns-connection-guide-data.mjs",
  "ns-connection-support-a.mjs",
  "ns-connection-support-b.mjs",
  "ns-connection-support-c.mjs",
  "ns-connection-support-d.mjs",
  "ns-connection-support-e.mjs",
  "ns-connection-support-f.mjs",
  "ns-connection-support-g.mjs",
  "ns-connection-support-h.mjs",
  "ns-connection-support-i.mjs",
  "ns-connection-why-intros.mjs",
  "ns-connection-work-a.mjs",
  "ns-connection-work-b.mjs",
  "ns-cultural-atlas-latin-america.mjs",
  "ns-digital-editorial-a.mjs",
  "ns-digital-editorial-b.mjs",
  "ns-digital-editorial-c.mjs",
  "ns-digital-guide-data.mjs",
  "ns-digital-new-guide-data.mjs",
  "ns-education-editorial-a.mjs",
  "ns-education-editorial-b.mjs",
  "ns-education-editorial-c.mjs",
  "ns-education-editorial-d.mjs",
  "ns-environment-editorial-1.mjs",
  "ns-environment-editorial-2.mjs",
  "ns-experiences-builder.mjs",
  "ns-experiences-core-a.mjs",
  "ns-experiences-core-b.mjs",
  "ns-experiences-core-c.mjs",
  "ns-experiences-core-d.mjs",
  "ns-experiences-depth-a.mjs",
  "ns-experiences-depth-b.mjs",
  "ns-experiences-depth-c.mjs",
  "ns-experiences-depth-d.mjs",
  "ns-experiences-depth-data.mjs",
  "ns-experiences-guide-data.mjs",
  "ns-family-editorial-1.mjs",
  "ns-family-editorial-2.mjs",
  "ns-family-editorial-3.mjs",
  "ns-family-editorial-4.mjs",
  "ns-fhs-context-environment.mjs",
  "ns-fhs-context-family.mjs",
  "ns-fhs-context-harm.mjs",
  "ns-fhs-context-inequality.mjs",
  "ns-fhs-depth.mjs",
  "ns-fhs-guide-data.mjs",
  "ns-fhs-support-environment.mjs",
  "ns-fhs-support-family-a.mjs",
  "ns-fhs-support-family-b.mjs",
  "ns-fhs-support-harm.mjs",
  "ns-fhs-support-inequality.mjs",
  "ns-focus-cases-a.mjs",
  "ns-focus-cases-b.mjs",
  "ns-focus-cases-c.mjs",
  "ns-focus-depth-additions.mjs",
  "ns-focus-editorial-a.mjs",
  "ns-focus-editorial-b.mjs",
  "ns-focus-editorial-c.mjs",
  "ns-focus-extra-actions.mjs",
  "ns-focus-extra-cases-a.mjs",
  "ns-focus-extra-cases-b.mjs",
  "ns-focus-extra-cases-c.mjs",
  "ns-focus-guide-data.mjs",
  "ns-focus-ideas-a.mjs",
  "ns-focus-ideas-b.mjs",
  "ns-focus-ideas-c.mjs",
  "ns-focus-journals-a.mjs",
  "ns-focus-journals-b.mjs",
  "ns-focus-journals-c.mjs",
  "ns-focus-why-questions.mjs",
  "ns-forest-curriculum.mjs",
  "ns-forest-micro-lessons.mjs",
  "ns-forest-runtime.mjs",
  "ns-growth-editorial-a.mjs",
  "ns-growth-editorial-b.mjs",
  "ns-growth-editorial-c.mjs",
  "ns-habit-cases-a.mjs",
  "ns-habit-cases-b.mjs",
  "ns-habit-cases-c.mjs",
  "ns-habit-editorial-a.mjs",
  "ns-habit-editorial-b.mjs",
  "ns-habit-editorial-c.mjs",
  "ns-habit-extra-actions.mjs",
  "ns-habit-extra-cases-a.mjs",
  "ns-habit-extra-cases-b.mjs",
  "ns-habit-extra-cases-c.mjs",
  "ns-habit-guide-data.mjs",
  "ns-habit-ideas-a.mjs",
  "ns-habit-ideas-b.mjs",
  "ns-habit-ideas-c.mjs",
  "ns-habit-journals-a.mjs",
  "ns-habit-journals-b.mjs",
  "ns-habit-journals-c.mjs",
  "ns-habit-support-more.mjs",
  "ns-habit-voice-a.mjs",
  "ns-habit-voice-b.mjs",
  "ns-habit-voice-c.mjs",
  "ns-habit-why-questions.mjs",
  "ns-harm-editorial-1.mjs",
  "ns-harm-editorial-2.mjs",
  "ns-harm-editorial-3.mjs",
  "ns-harm-editorial-4.mjs",
  "ns-hypothesis-adaptive.mjs",
  "ns-hypothesis-case-facts.mjs",
  "ns-hypothesis-deep-content.mjs",
  "ns-hypothesis-differentials.mjs",
  "ns-hypothesis-domain-depth.mjs",
  "ns-hypothesis-engine.mjs",
  "ns-hypothesis-generator.mjs",
  "ns-hypothesis-graph.mjs",
  "ns-hypothesis-investigation.mjs",
  "ns-hypothesis-quality.mjs",
  "ns-hypothesis-subtype-atlas.mjs",
  "ns-identity-editorial-a.mjs",
  "ns-identity-editorial-b.mjs",
  "ns-identity-editorial-c.mjs",
  "ns-inequality-editorial-1.mjs",
  "ns-inequality-editorial-2.mjs",
  "ns-inequality-editorial-3.mjs",
  "ns-inequality-editorial-4.mjs",
  "ns-integrations.mjs",
  "ns-journey-progress.mjs",
  "ns-journey-stories.mjs",
  "ns-journey-ui.mjs",
  "ns-judgement-depth-data.mjs",
  "ns-judgement-depth.mjs",
  "ns-judgement-ideas.mjs",
  "ns-judgement-manual.mjs",
  "ns-learn-curriculum-v2.mjs",
  "ns-learn-evidence.mjs",
  "ns-learn-feedback.mjs",
  "ns-learn-investigation.mjs",
  "ns-learn-pilot-content.mjs",
  "ns-learn-quality.mjs",
  "ns-learn.mjs",
  "ns-lessons.mjs",
  "ns-lgbtq-editorial-a.mjs",
  "ns-lgbtq-editorial-b.mjs",
  "ns-lgbtq-editorial-c.mjs",
  "ns-lgbtq-editorial-d.mjs",
  "ns-life-lab.mjs",
  "ns-life-node-types.mjs",
  "ns-lifelab-content.mjs",
  "ns-lifelab-games.mjs",
  "ns-lifelab-scenery.mjs",
  "ns-lifelab-state.mjs",
  "ns-lifelab-v3.mjs",
  "ns-lifelab-worlds.mjs",
  "ns-lifespan-editorial-a.mjs",
  "ns-lifespan-editorial-b.mjs",
  "ns-lifespan-editorial-c.mjs",
  "ns-living-trail.mjs",
  "ns-mood-depth-extensions.mjs",
  "ns-mood-guide-data.mjs",
  "ns-mood-guide-utils.mjs",
  "ns-mood-guides-01.mjs",
  "ns-mood-guides-02.mjs",
  "ns-mood-guides-03.mjs",
  "ns-mood-guides-04a.mjs",
  "ns-mood-guides-04b.mjs",
  "ns-mood-guides-05.mjs",
  "ns-mood-guides-06.mjs",
  "ns-mood-guides-07.mjs",
  "ns-mood-guides-08.mjs",
  "ns-mood-manual.mjs",
  "ns-other-trails-curriculum.mjs",
  "ns-other-trails-reimagination.mjs",
  "ns-other-trails-upgrade.mjs",
  "ns-relate-editorial-a.mjs",
  "ns-relate-editorial-b.mjs",
  "ns-relate-editorial-c.mjs",
  "ns-relate-editorial-d.mjs",
  "ns-relate-work-a.mjs",
  "ns-relate-work-b.mjs",
  "ns-relate-work-c.mjs",
  "ns-relate-work-d.mjs",
  "ns-self-image-depth-appearance.mjs",
  "ns-self-image-depth-identity.mjs",
  "ns-self-image-depth-lgbtq-a.mjs",
  "ns-self-image-depth-lgbtq-b.mjs",
  "ns-self-image-depth.mjs",
  "ns-self-image-guide-data.mjs",
  "ns-self-image-support-appearance.mjs",
  "ns-self-image-support-identity.mjs",
  "ns-self-image-support-lgbtq-a.mjs",
  "ns-self-image-support-lgbtq-b.mjs",
  "ns-social-editorial-a.mjs",
  "ns-social-editorial-b.mjs",
  "ns-social-editorial-c.mjs",
  "ns-social-work-a.mjs",
  "ns-social-work-b.mjs",
  "ns-social-work-c.mjs",
  "ns-society-revisions-environment.mjs",
  "ns-society-revisions-inequality-a.mjs",
  "ns-society-revisions-inequality-b.mjs",
  "ns-think-builder.mjs",
  "ns-think-case-seeds-a.mjs",
  "ns-think-case-seeds-b.mjs",
  "ns-think-case-seeds-c.mjs",
  "ns-think-case-seeds-d.mjs",
  "ns-think-depth-data.mjs",
  "ns-think-editorial-a.mjs",
  "ns-think-editorial-b.mjs",
  "ns-think-editorial-c.mjs",
  "ns-think-editorial-d.mjs",
  "ns-think-guide-data.mjs",
  "ns-think-idea-seeds-a.mjs",
  "ns-think-idea-seeds-b.mjs",
  "ns-think-idea-seeds-c.mjs",
  "ns-think-idea-seeds-d.mjs",
  "ns-think-journal-seeds-a.mjs",
  "ns-think-journal-seeds-b.mjs",
  "ns-think-journal-seeds-c.mjs",
  "ns-think-journal-seeds-d.mjs",
  "ns-tool-library.mjs",
  "ns-trauma-editorial-a.mjs",
  "ns-trauma-editorial-b.mjs",
  "ns-trauma-editorial-c.mjs",
  "ns-work-editorial-a.mjs",
  "ns-work-editorial-b.mjs",
  "ns-work-guide-data.mjs",
  "playwright.config.mjs",
  "publisher.mjs",
  "questionnaires.mjs",
  "quote-content-legacy.mjs",
  "referrals.mjs",
  "support-entry.mjs",
  "ns-cultural-atlas-entry.mjs",
  "account-cloud.mjs",
  "sensory-recipe.mjs",
  "social-battery.mjs",
  "studio-course-lab-drafts.mjs",
  "studio-course-lab.mjs",
  "studio-topics.mjs",
  "studio.mjs",
  "systems-questionnaire.mjs",
  "targeted-tools.mjs",
  "tool-catalog.mjs",
  "tool-guidance.mjs",
  "ui-resources.mjs"
];
const PUBLIC_EXTENSION = /\.(?:css|mjs|js|webp|avif|png|jpe?g|svg|gif|ico|woff2?|mp3|ogg|wav)$/i;
const SAFE_QUERY = /^\?v=[a-z0-9._-]{1,40}$/i;
const ATLAS_PUBLIC_JSON = /\/learn-content\/(?:index|strategy-atlas|strategy-featured-cases|contingent-self-worth-unit|courses\/[a-z0-9-]+)\.json$/i;
const EXCLUDED_PATH = /(?:^|\/)(?:admin|staff)(?:\.html|\/|$)/i;
const isOwnCache = name => OWN_CACHE_PREFIXES.some(prefix => name.startsWith(prefix));
const safePublicRequest = (request, url) => {
  if (request.method !== 'GET' || url.origin !== self.location.origin) return false;
  if (!url.href.startsWith(SCOPE) || request.headers.has('authorization')) return false;
  if (EXCLUDED_PATH.test(url.pathname)) return false;
  if (url.search && !SAFE_QUERY.test(url.search)) return false;
  if (url.pathname.endsWith('/ns-notebook-indexer.html')) return true;
  if (url.pathname.endsWith('/content.json')) return true; // Published site content only.
  if (ATLAS_PUBLIC_JSON.test(url.pathname)) return true; // Public learning data, cached after visit.
  return PUBLIC_EXTENSION.test(url.pathname);
};
const cacheable = response => {
  if (!response || response.status !== 200 || response.type === 'opaque') return false;
  const policy = response.headers.get('cache-control') || '';
  return !/\b(?:private|no-store)\b/i.test(policy) && !response.headers.has('set-cookie');
};

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // The offline fallback is the one critical resource. Optional network
    // errors must not abort installing an otherwise functional update.
    for (const path of INSTALL_ESSENTIAL) await cache.add(new URL(path, SCOPE).href);
    await Promise.allSettled([...INSTALL_OPTIONAL.map(path => cache.add(new URL(path, SCOPE).href)),...SDK_FILES.map(url=>cache.add(new Request(url,{mode:'cors',credentials:'omit'})))]);
    for(let i=0;i<OFFLINE_MODULES.length;i+=12)await Promise.allSettled(OFFLINE_MODULES.slice(i,i+12).map(path=>cache.add(new URL(path,SCOPE).href)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name !== CACHE && isOwnCache(name)).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if(request.method==='GET'&&request.destination==='script'&&SDK_FILES.includes(url.href)&&!request.headers.has('authorization')){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try{const response=await fetch(request);if(cacheable(response))event.waitUntil(cache.put(url.href,response.clone()).catch(()=>{}));return response;}
      catch{return await cache.match(url.href)||new Response('Offline SDK unavailable',{status:503});}
    })());return;
  }
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(SCOPE)) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        return await fetch(request); // Current pages, never an accidentally stale app shell.
      } catch {
        const cache = await caches.open(CACHE);
        const rootURL=new URL('.',SCOPE).href, indexURL=new URL('index.html',SCOPE).href;
        if((url.href===rootURL||url.href===indexURL)&&!url.search){
          const shell=await cache.match(indexURL);if(shell)return shell;
        }
        return await cache.match(OFFLINE) || new Response('You are offline. Reconnect and reload.', {
          status: 503, headers: {'Content-Type':'text/plain; charset=utf-8'}
        });
      }
    })());
    return;
  }
  if (!safePublicRequest(request, url)) return; // Auth, API and unknown paths bypass caches.

  // Ignore an approved version query in the cache key, not in the HTTP fetch.
  const key = new URL(url.pathname, url.origin).href;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (cacheable(response)) {
        event.waitUntil(cache.put(key, response.clone()).catch(() => {}));
      }
      return response;
    } catch {
      return await cache.match(key) || new Response('Offline: this file is not available yet.', {
        status: 503, headers: {'Content-Type':'text/plain; charset=utf-8'}
      });
    }
  })());
});
