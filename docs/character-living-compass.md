# Character page: from static portrait to living compass

## First implementation (2026-12-12)
- Character still owns the avatar, 13 domains, 5Ps, existing daily check-in, navigation and appearance.
- Current focus surfaces a private Practice Desk record. A person can start one small practice with an optional cue and domain link, or bring an existing practice onto Home. Review adds an event to the same record. No opportunity, barriers and changed plans are valid outcomes. Put aside removes the Home link, not the practice; finish changes the existing practice status to done. No new score, streak, disclosure reward, storage key or background inference.
- Existing domain profile links are added only on explicit selection. Multiple focuses from sync are shown rather than silently discarded. New focus selection is blocked until those are resolved. Existing record history, revision check, workspace sync/export and lock are reused.
- The existing daily check-in is not replicated. No missions are restored (previously retired at user request).

## Next priorities (proposed, not implemented)
1. Optional resurfacing of explicitly saved useful-when cards, creed lines and domain strengths at user-selected moments.
2. A review view that compares actual practice observations with the user's earlier expectations, and offers an explicit link back to the relevant domain without automatically rewriting it.
3. Quick routes based on user-selected intent/capacity: understand a situation, try a skill, get through today, or reconnect with something that matters. Reuse canonical routes, not another tool catalogue.
4. Domain pages shift from full forms to a compact read-first portrait with examples, working hypotheses and a current action; preserve detailed optional editing and revisions.
5. Replace ambiguous activity-power messaging with transparent activity history and optional cosmetics that never depend on distress disclosure or completion pressure. Existing earned levels should be preserved until a deliberate migration is agreed.
6. Evaluate repeat usefulness, burden, actual transfer to daily life, accessibility and unwanted effects; not time spent or compulsory streaks.

## Research rationale and limits
Implementation intentions can support goal attainment (Gollwitzer & Sheeran, 2006, https://doi.org/10.1016/S0065-2601(06)38002-1; Sheeran et al., 2024, https://doi.org/10.1080/10463283.2024.2334563). Progress monitoring has experimental meta-analytic support (Harkin et al., 2016, https://pubmed.ncbi.nlm.nih.gov/26479070/). These support design hypotheses, not proof that this feature improves mental health. The user chooses whether to act, review, change the environment, rest or stop.

Verification: static integration and focused Node regression tests; run node --test tests/free/character-focus.test.mjs. Live rendering and full CI still need verification.
