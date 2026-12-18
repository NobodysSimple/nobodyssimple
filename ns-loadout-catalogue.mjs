import { libraryItems } from './features.mjs';
import { atlasProblemIndex, isSafetyPriority } from './ns-atlas-core.mjs';
import { worksheetFor } from './ns-atlas-worksheets.mjs';
import { matchingTopics, topicTheme } from './ns-needs-themes.mjs';
import { PROCESSING_ACTIVITIES } from './ns-needs-activities.mjs';
import { REGULATION_GAMES } from './ns-regulation-games-data.mjs';
import { CHARACTER_LOADOUT_KEY } from './account-storage.mjs';

export const loadoutSlots = [
  { id: 'steady', title: 'Steady', cue: 'Make the moment more manageable', icon: '◌' },
  { id: 'understand', title: 'Understand', cue: 'Make sense of what’s going on', icon: '◇' },
  { id: 'act', title: 'Act', cue: 'Choose or take a next step', icon: '↗' }
];

export const starterLoadouts = [
  { title: 'Everyday', slots: { steady: 'game-anchor-scene', understand: 'emotion-compass', act: 'small-step' } },
  { title: 'Getting started', slots: { steady: 'grounding', understand: 'friction-finder', act: 'focus-session' } },
  { title: 'Before I reply', slots: { steady: 'urge-pause', understand: 'reality-map', act: 'social-script-builder' } }
];

const groupSlots = {
  calm: 'steady', sensory: 'steady', energy: 'steady',
  decide: 'act', choose: 'act', action: 'act', relate: 'act'
};

// Classify by the result of the activity. A subject can call for different
// tools depending on whether someone wants space, clarity or a practical move.
const toolSlots = {
  'sensory-profile': 'understand', 'social-battery': 'understand', 'masking-map': 'understand',
  'conversation-map': 'understand', 'conflict-map': 'understand', 'conflict-pattern': 'understand',
  'friction-finder': 'understand', 'control-zones': 'understand', 'energy-budget': 'understand',
  'shame-context': 'understand', 'guilt-responsibility': 'understand',
  'thought-defusion': 'steady', 'self-compassion-perspective': 'steady', 'savouring-timer': 'steady',
  'impulse-pause': 'steady', 'disappointment-reset': 'steady',
  'load-balancer': 'act', 'sensory-recipe': 'act', 'change-preview': 'act',
  'burnout-adjustments': 'act', 'meltdown-plan': 'act', 'shutdown-card': 'act', 'panic-preparation': 'act',
  'pattern-experiment': 'act', 'memory-offload': 'act', 'reading-access': 'act', 'appointment-brief': 'act',
  'perfection-finish': 'act', 'low-mood-reconnect': 'act', 'rejection-response': 'act', 'grief-date': 'act'
};

const directTools = [
  { id: 'quiet-minute', slot: 'steady', title: 'Sanctuary', href: '#grounding',
    short: 'Open your room for a quiet pause.', searchText: 'quiet rest still sensory overload simply sit' },
  { id: 'urge-pause', slot: 'steady', title: 'Urge Pause', href: '#urge-pause',
    short: 'Put a little space between an urge and acting on it.', searchText: 'anger impulse before replying cravings' },
  { id: 'focus-session', slot: 'act', title: 'Focus session', href: '#lifestyle/focus',
    short: 'Pick a task and open its timer and focus controls.', searchText: 'task paralysis start study work focus timer pomodoro' },
  ...REGULATION_GAMES.map(game => ({
    id: `game-${game.id}`, slot: game.id === 'choice-path' ? 'act' : 'steady', title: game.title,
    href: `#play/game-${game.id}`, short: game.description, searchText: `${game.type} no writing ${game.help}`
  })),
  ...Object.entries(PROCESSING_ACTIVITIES).map(([id, entry]) => ({
    id, slot: ['process-feel', 'process-express', 'process-grief', 'process-compassion'].includes(id)
      ? 'steady' : 'understand',
    title: entry.title, href: `#need/${id}/try`, short: entry.lead, searchText: id.replace(/-/g, ' ')
  })),
  ...libraryItems().map(item => ({
    id: item.id, slot: toolSlots[item.id] || groupSlots[item.group] || 'understand',
    title: item.title, href: item.href, short: item.short, searchText: item.searchText
  }))
];

const actionWorksheets = new Set(['action', 'conversation', 'experiment', 'systems']);

// Existing tools that can help with a life area even when the tool title
// does not name that situation. These associations never change slot type.
const toolsByArea = {
  mood: ['game-anchor-scene', 'thought-defusion', 'emotion-compass', 'emotion-timeline', 'small-step', 'low-mood-reconnect'],
  thinking: ['game-finger-trail', 'thought-defusion', 'pattern-map', 'friction-finder', 'task-shrinker', 'worry-sort'],
  connection: ['urge-pause', 'process-feel', 'conversation-map', 'conflict-pattern', 'social-script-builder', 'loneliness-contact'],
  family: ['quiet-minute', 'game-anchor-scene', 'conversation-map', 'guilt-responsibility', 'boundary-builder', 'care-balance'],
  identity: ['process-compassion', 'game-cloud-watching', 'identity-map', 'shame-context', 'processing-request', 'boundary-builder'],
  culture: ['quiet-minute', 'game-pebble-garden', 'identity-map', 'values-discovery', 'processing-request', 'social-script-builder'],
  health: ['quiet-minute', 'grounding', 'state-check', 'body-check', 'appointment-brief', 'small-step'],
  access: ['quick-reset', 'stim-space', 'sensory-profile', 'masking-map', 'sensory-recipe', 'reading-access'],
  work: ['game-finger-trail', 'quiet-minute', 'friction-finder', 'state-check', 'focus-session', 'time-reality'],
  society: ['quiet-minute', 'game-pebble-garden', 'control-zones', 'reality-map', 'decision-map', 'environment-design'],
  changes: ['process-grief', 'quiet-minute', 'process-closure', 'values-discovery', 'change-preview', 'transition']
};

let topicTools;

function topicCatalogue() {
  if (topicTools) return topicTools;
  topicTools = atlasProblemIndex.flatMap(topic => {
    if (isSafetyPriority(topic.id) || topic.supportFirst) return [];
    const worksheet = worksheetFor(topic.id, {});
    if (!worksheet || worksheet.risk || worksheet.kind === 'safety') return [];
    return [{
      id: `atlas-${topic.id}`, slot: actionWorksheets.has(worksheet.kind) ? 'act' : 'understand',
      title: topic.title, href: worksheet.topicTool, short: worksheet.title,
      topic, theme: topicTheme(topic)
    }];
  });
  return topicTools;
}

export function findLoadoutTool(slot, id) {
  if (typeof id !== 'string') return undefined;
  const source = id.startsWith('atlas-') ? topicCatalogue() : directTools;
  return source.find(tool => tool.slot === slot && tool.id === id);
}

const plain = value => String(value).toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export function loadoutCatalogue(slot, query = '', theme = '') {
  const words = plain(query).split(' ').filter(Boolean);
  const topics = slot === 'steady' ? [] : topicCatalogue().filter(tool =>
    tool.slot === slot && (!theme || tool.theme === theme));
  const byTopic = new Map(topics.map(tool => [tool.topic, tool]));
  const practices = matchingTopics(topics.map(tool => tool.topic), query).map(topic => byTopic.get(topic));
  const matchedTopic = words.length ? matchingTopics(atlasProblemIndex, query)[0] : null;
  const eligibleTopic = matchedTopic && !isSafetyPriority(matchedTopic.id) && !matchedTopic.supportFirst && !matchedTopic.medical;
  const area = theme || (eligibleTopic ? topicTheme(matchedTopic) : '');
  const suggested = Object.hasOwn(toolsByArea, area) ? toolsByArea[area] : [];
  const tools = directTools.filter(tool => {
    const inArea = suggested.includes(tool.id);
    if (tool.slot !== slot || (theme && !inArea)) return false;
    const text = plain(`${tool.title} ${tool.short} ${tool.searchText}`);
    return words.every(word => text.includes(word)) ||
      (inArea && eligibleTopic && (!theme || topicTheme(matchedTopic) === theme));
  });
  return { tools, practices };
}

function storedLoadout(storage) {
  try { return JSON.parse(storage?.getItem(CHARACTER_LOADOUT_KEY) ?? '{}'); }
  catch { return {}; }
}

function normalizeSlots(saved) {
  return Object.fromEntries(loadoutSlots.map(({ id }) => [id,
    saved?.[id] === null ? null : findLoadoutTool(id, saved?.[id])?.id || starterLoadouts[0].slots[id]
  ]));
}

const trayLimit = 9;
function normalizeTray(slot, ids) {
  return [...new Set(ids)].filter(id => findLoadoutTool(slot, id)).slice(0, trayLimit);
}

export const readLoadout = storage => normalizeSlots(storedLoadout(storage));

export function readLoadoutTrays(storage, equipped) {
  const saved = storedLoadout(storage);
  return Object.fromEntries(loadoutSlots.map(({ id }) => {
    const defaults = [equipped[id], ...starterLoadouts.map(set => set.slots[id]),
      ...directTools.filter(tool => tool.slot === id).map(tool => tool.id)];
    const ids = Array.isArray(saved?.trays?.[id]) ? saved.trays[id] : defaults;
    return [id, normalizeTray(id, ids)];
  }));
}

export function saveLoadout(storage, slots, trays) {
  const saved = normalizeSlots(slots);
  saved.trays = trays
    ? Object.fromEntries(loadoutSlots.map(({ id }) => [id, normalizeTray(id, trays[id] || [])]))
    : storedLoadout(storage)?.trays;
  storage.setItem(CHARACTER_LOADOUT_KEY, JSON.stringify(saved));
}
