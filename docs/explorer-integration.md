# Explorer redesign — integration branch
Baseline: 6b36140bb6a810b199f5740a703f2dd6afe603c0. Manual v1.0, 6 Dec 2026.
This is an integration pilot, not a production release. No clinical validation is implied.

## Included
- Five persistent destinations; existing deep links remain; old Home is available at #classic-home.
- Sanctuary with existing character sprites, original static village illustration, residents, direct support/check-in and current quick tools.
- Explorer with ten domain entry points, existing assessments, pose choice, editable 5Ps notes and structured factor choices.
- Explicit preview and choice of pilot paths; no analysis of free text. Safety selection suppresses ordinary missions.
- Journey with local mission lifecycle and links to existing Learn and Lifestyle; optional Field Guide handoff.
- World embeds existing Cultural Atlas (real geography), published articles and community links.
- Inventory indexes active tool catalogue, current shortcut renderer, older favourites and Field Guide.
- Search across public tools, courses, posts and places. Private data is excluded.
- New local-only account-scoped record is registered for lock, export and delete; excluded from sync selection and sync configuration. No Firebase rules changes.

## Pending release gates
- Run npm test, npm run check, npm run test:browser on this branch. Existing tests asserting former navigation may need deliberate revision after review; do not weaken unrelated assertions.
- Browser verification of mobile/desktop, account lock, data isolation, theme, zoom, reduced motion, map, drafts, tool deep links and shortcuts. No browser execution was performed in the connector environment.
- Replace initial scene and pose selection with final separate production art/layered cosmetics matching the six reference screens. Complete the profile domain discovery-reference index, full editable formulation graph, reviewed mechanism/skill graph and curriculum-linked skill evidence. Current paths are self-directed educational pilot activities, not reviewed automated clinical recommendations.
- Consolidate legacy tool favourites and contextual pins only after migration fixtures. Current renderers keep both data sources intact. Verify local-only scope and guest transfer behavior; do not enable cloud sync without rules and consent review.
- Canonical subview headers now link legacy Learn, Today, community and Field Guide. Improve route return/scroll restoration. Expand the self-directed expeditions starter and integrate mission history with existing daily deeds. Audit historical Lab content, article availability, and all active tool IDs.
- Preserve existing production data; merge only after acceptance tests and review. Rollback: leave main unchanged; abandon/revert this branch if required.

## Second pass
Added equipment preview with independent layers; ten-domain radial layout, original vector avatar, campaign graph with prerequisite validation and nine educational pilot lessons, separate dated understanding/attempt/application records, exact mission resume and Field Guide source-reference lookup. Pilot activities are not reviewed clinical recommendations. Existing voluntary path selection remains in the pilot; a reviewed-content filter is provided for future automated routing. Final painterly art, full formulation graph, data migration and privacy/accessibility verification remain pending. Updated startup smoke test for Journey > Learn; prior full CI recorded 66 failures, including old navigation and unrelated content expectations. Do not merge before reviewing new CI.

## Follow-up on this pass
My Class now has editable possible/observed connections between 5P categories, optional context/counterexamples, revision and explicit confirmation. This is category-level rather than the final factor-level graph. Home shows at most four quick pins, collapses recents, and retains access to all existing saved pins in Inventory. Tool categories now follow the six practical groups in the manual. Added browser checks for optional appearance persistence and skip-without-practice. Existing global quick-tool metadata is not migrated or consolidated in this pass. No cloud schema changes. Browser and regression tests still need successful CI.

## Sanctuary reference parity — 6 December 2026
Home now uses artwork extracted from the user-supplied Sanctuary concept. The scene preserves actual buildings, plants, characters and board. Original raster labels were erased and replaced with labelled DOM links; the card icons are separate cropped art. The heading, three primary tiles, resume/progress row, four quick links and Wisbody reflection are live HTML. Support/search remain directly available; pinned tools, recents and extra residents are retained under the lower disclosure. Real account state and chapter events drive resume, so no fake 2/5 is displayed to guests. Browser chrome/time is not simulated. Desktop retains the existing sidebar; mobile uses the rounded reference bottom navigation. Reference art is user-supplied, not a third-party asset. Remaining visual differences must be checked against the reference at actual viewport sizes; screenshots and test results are not yet verified.

## Reference screens and redundant-control audit — 7 December 2026
Explorer, My Class and Journey use two atlas files derived from the supplied phone references. Live domain selector updates one panel, character click opens appearance, 5P rows expand the existing private form, goal remains editable and the skill tree has one entrance. Journey uses real stage records and one mission action; mission details are not a duplicate button. Home removes repeat Wisbody/noticeboard/learn/tool shortcuts, uses direct resident routes, one resume and immediate help. World and Inventory remove repeated article/community/Field Guide links. Global navigation and intentional contextual access across different screens remain. Artwork was cropped and retouched; browser comparison and CI still required. No new private storage or AI.

Follow-up: real stage flags now derive from explicit prepare, understand, practice and application events (skipping does not imply preparation). Recents already represented in pins and legacy favourites already represented in visible shortcuts are hidden in the presentation only; underlying data is unchanged. Removed redundant browse buttons from Home and Inventory shortcut areas. Updated startup test for the new Journey resources navigation and added stage regression tests. Compact Class personalisation panel starts closed. Minimum 44px domain targets, with extra height on narrow phones. Desktop retains the existing global header; reference header utilities are mobile-only.
