# Living Compass — phase 1 preview (12 December 2026)

Source: Character Developer Handoff v1.0, sections 03, 06, 07, 15 and 18. Base 0526204fadafe34c57d92ef2ebc3523091c07050. Prior CI run 48921434002 failed: 514/584 unit tests passed (70 failed), all three focused Current Focus tests passed, mobile startup passed and self-worth mobile smoke failed. Full baseline repair remains a release blocker. No existing tests were removed or relaxed.

## Implemented
- Current Focus: durable domain IDs when put aside/resumed, optional reason/support and explicit review date, chose-not-to outcome, structured reflection and finish confirmation. All records remain canonical practices.
- Private opt-in preview routes #home/preview, #home/remember, #home/reviews. Regular Character home does not promote unfinished preview.
- Remember: 18 predefined situations, local search, existing references and useful-when notes, explicit up to 5 situation tags / 3 domain tags, pin, authored reminder, use feedback, archive reference, deterministic ordering, escaped plain text, no inferred mood. No extra storage key.
- Reviews: explicitly chosen valid local dates only; due/upcoming lists, open canonical entry, change or clear date.
- Shared metadata namespace and generic editor preservation; generic record view hides internal JSON. Unknown format is not overwritten by preview edits. Revision checks. No config record, source pointer or custom tag yet.
- Existing artwork, navigation, courses, check-in and saved data retained; new CSS uses established palette. Service worker includes new modules.

## Remaining gates
Not full F01/F04/F05 release: custom tags, shared Keep editor across surfaces, live source pointers, transactions/cross-device conflict UI, complete responsive home redesign, skills, chapter selection, domain read-first views, manual, evidence, connections and progression changes deferred. Preview uses inline details instead of final dialog. Account-switch/browser/PWA/axe and sync/storage stress testing remain required. Five focused checks executed against actual authored model and canonical workspace in a controlled JS harness (import bindings supplied; browser APIs not exercised); new Node regression file added for CI. Do not claim full CI or clinical validation. Keep preview opt-in pending baseline repair and acceptance tests.
