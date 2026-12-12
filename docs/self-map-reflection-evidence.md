# Self-Map reflection prompt revision — 12 December 2026

## Scope
The character home and Field Guide both call selfMapRight in ns-self-map.mjs. All 13 existing domains retain their IDs, order, icons, data keys, private storage, revisions and explicit save. Each domain now has seven distinct prompts (91 total); the 5Ps, connections, goal and creed guidance are also revised. No new diagnostic model, scores, storage schema or automated interpretation.

## Reflective design
Start with a concrete episode, separate observation from inference, map possible influences and contextual conditions, identify existing resources, examine short-term function versus longer-term cost, actively look for exceptions, and finish with a feasible next step or review. Not every prompt needs answering. Past experiences are optional and hypotheses are revisable. Avoid attributing barriers to personality or motivation alone. Respect consent, safety, culture, disability, access, capacity and material constraints.

## Evidence and limitations
The prompt bank is newly authored, informed by the sources below. The prompts and their combination have not been psychometrically validated or evaluated for clinical outcomes. General theory, research on specific samples, clinical guidance and intervention findings do not establish effectiveness of this journal. The domain structure itself is a product navigation taxonomy, not a validated psychological model.

- [McAdams & McLean (2013) — Narrative identity](https://doi.org/10.1177/0963721413475622)
- [Ryan & Deci — Self-determination theory (APA overview)](https://www.apa.org/research-practice/conduct-research/self-determination-theory.html)
- [Macri & Rogge (2024) — Psychological flexibility mechanisms, systematic review and meta-analysis](https://pubmed.ncbi.nlm.nih.gov/38615492/)
- [NHS — Thought record: examining interpretations against evidence](https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/thought-record/)
- [Bonanno & Burton (2013) — Regulatory flexibility, theoretical review](https://pubmed.ncbi.nlm.nih.gov/26173226/)
- [Michie et al. (2011) — Capability, opportunity and motivation (COM-B)](https://pubmed.ncbi.nlm.nih.gov/21513547/)
- [Lally et al. (2010) — Habit formation in everyday settings](https://doi.org/10.1002/ejsp.674)
- [Gollwitzer & Sheeran (2006) — If–then planning, meta-analysis](https://doi.org/10.1016/S0065-2601(06)38002-1)
- [Crompton et al. (2020) — Autistic peer-to-peer information transfer (specific experimental context)](https://pubmed.ncbi.nlm.nih.gov/32431157/)
- [NICE CG142 — Communication and environmental accommodations for autistic adults](https://www.nice.org.uk/guidance/cg142/chapter/Recommendations)
- [Relationship research — Perceived responsiveness and insensitivity (2021)](https://pubmed.ncbi.nlm.nih.gov/33600200/)
- [Social determinants of mental health and disorder (2024) — Evidence review](https://pubmed.ncbi.nlm.nih.gov/38214615/)
- [Financial hardship and mental health (2025) — Longitudinal systematic review](https://doi.org/10.1016/j.ssmmh.2025.100481)
- [Bakker & Demerouti (2017) — Job demands–resources theory, review](https://pubmed.ncbi.nlm.nih.gov/27732008/)
- [Clinical psychology formulation — Consensus study (2024)](https://pubmed.ncbi.nlm.nih.gov/38235902/)

## Domain-to-source map
- identity: McAdams & McLean (2013) — Narrative identity; Ryan & Deci — Self-determination theory (APA overview); Macri & Rogge (2024) — Psychological flexibility mechanisms, systematic review and meta-analysis
- emotions: Bonanno & Burton (2013) — Regulatory flexibility, theoretical review; NHS — Thought record: examining interpretations against evidence; Macri & Rogge (2024) — Psychological flexibility mechanisms, systematic review and meta-analysis
- thinking: NHS — Thought record: examining interpretations against evidence; Macri & Rogge (2024) — Psychological flexibility mechanisms, systematic review and meta-analysis
- communication: Crompton et al. (2020) — Autistic peer-to-peer information transfer (specific experimental context); NICE CG142 — Communication and environmental accommodations for autistic adults; Ryan & Deci — Self-determination theory (APA overview)
- love: Relationship research — Perceived responsiveness and insensitivity (2021); Ryan & Deci — Self-determination theory (APA overview); Macri & Rogge (2024) — Psychological flexibility mechanisms, systematic review and meta-analysis
- motivation: Ryan & Deci — Self-determination theory (APA overview); Michie et al. (2011) — Capability, opportunity and motivation (COM-B); Gollwitzer & Sheeran (2006) — If–then planning, meta-analysis
- growth: Macri & Rogge (2024) — Psychological flexibility mechanisms, systematic review and meta-analysis; Ryan & Deci — Self-determination theory (APA overview); McAdams & McLean (2013) — Narrative identity
- discipline: Michie et al. (2011) — Capability, opportunity and motivation (COM-B); Lally et al. (2010) — Habit formation in everyday settings; Gollwitzer & Sheeran (2006) — If–then planning, meta-analysis; Macri & Rogge (2024) — Psychological flexibility mechanisms, systematic review and meta-analysis
- strengths: Michie et al. (2011) — Capability, opportunity and motivation (COM-B); NICE CG142 — Communication and environmental accommodations for autistic adults; Ryan & Deci — Self-determination theory (APA overview)
- money: Financial hardship and mental health (2025) — Longitudinal systematic review; Social determinants of mental health and disorder (2024) — Evidence review; Michie et al. (2011) — Capability, opportunity and motivation (COM-B)
- career: Bakker & Demerouti (2017) — Job demands–resources theory, review; Ryan & Deci — Self-determination theory (APA overview); Social determinants of mental health and disorder (2024) — Evidence review
- relationships: Relationship research — Perceived responsiveness and insensitivity (2021); Ryan & Deci — Self-determination theory (APA overview); Social determinants of mental health and disorder (2024) — Evidence review
- home: McAdams & McLean (2013) — Narrative identity; Social determinants of mental health and disorder (2024) — Evidence review; NICE CG142 — Communication and environmental accommodations for autistic adults

## Verification
Static checks cover 13 domains, seven unique prompts each, reference keys and render integration. Added Node regression tests for coverage, source disclosure, 5Ps and preservation of existing record fields. Run with node --test tests/free/self-map-reflection.test.mjs tests/free/self-map-book.test.mjs tests/free/personal-creed.test.mjs. Browser usability and clinical evaluation are separate release checks.
