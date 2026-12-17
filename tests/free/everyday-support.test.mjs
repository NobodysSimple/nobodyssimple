import test from 'node:test';
import assert from 'node:assert/strict';
import {atlasProblemIndex} from '../../ns-atlas-core.mjs';
import {matchingTopics} from '../../ns-needs-themes.mjs';

const examples = [
  ['relationship conflict', 'arguments'],
  ['I keep replaying it', 'rumination'],
  ['I feel ashamed', 'guilt-shame'],
  ['I feel alone', 'loneliness'],
  ['I feel panicky', 'panic-experiences'],
  ['I am furious', 'anger'],
  ["I can't get started", 'stuck'],
  ['I feel really down', 'low-mood'],
  ['difficult decisions', 'decision-paralysis'],
  ['everything is too loud', 'sensory']
];

test('everyday phrases put the relevant existing topic first', () => {
  for (const [phrase, id] of examples) {
    assert.equal(matchingTopics(atlasProblemIndex, phrase)[0]?.id, id, phrase);
  }
});

test('search synonyms keep the usual catalogue and do not override narrower searches', () => {
  assert.equal(matchingTopics(atlasProblemIndex, '')[0], atlasProblemIndex[0]);
  assert.ok(matchingTopics(atlasProblemIndex, 'religious family conflict')
    .some(topic => topic.id === 'religious-family-conflict'));
  assert.ok(matchingTopics(atlasProblemIndex, 'sensory overload in autistic children')
    .every(topic => topic.id !== 'sensory'));
  assert.equal(matchingTopics(atlasProblemIndex, 'flowers on mars').length, 0);
});
