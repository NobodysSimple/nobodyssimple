import { DOMAINS } from './ns-self-map.mjs';

const aliases = {
  identity: ['self understanding', 'self image', 'self worth', 'personality', 'culture'],
  emotions: ['feeling', 'feelings', 'mental health', 'anxiety', 'mood', 'anger', 'shame', 'overwhelm'],
  thinking: ['thoughts', 'overthinking', 'rumination', 'decision making', 'decisions', 'attention'],
  communication: ['conversation', 'conversations', 'listening', 'assertiveness'],
  love: ['love', 'values', 'romance', 'intimacy', 'dating'],
  motivation: ['energy', 'procrastination', 'task paralysis', 'getting started'],
  growth: ['growth', 'change', 'loss', 'grief', 'meaning', 'faith', 'life transitions'],
  discipline: ['discipline', 'fears', 'fear', 'habits', 'routines', 'boundaries'],
  strengths: ['strengths', 'accessibility', 'neurodivergence', 'disability', 'autism', 'adhd', 'adapting'],
  money: ['money', 'finances', 'financial security', 'spending'],
  career: ['work', 'career', 'study', 'education', 'public life'],
  relationships: ['relationship', 'connection', 'friendship', 'conflict', 'loneliness', 'trust', 'boundaries'],
  home: ['home', 'family', 'parenting', 'caregiving', 'upbringing', 'belonging']
};

const key = value => String(value ?? '').normalize('NFKC').toLowerCase()
  .replace(/&/g, ' and ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export const blogDomains = DOMAINS.map(({ id, title }) => ({ id, title }));
const tagsByDomain = new Map(blogDomains.map(({ id, title }) => [id, new Set([id, title, ...aliases[id]].map(key))]));

export function blogDomainIds(post) {
  const terms = [post.category, ...(Array.isArray(post.topics) ? post.topics : [])].map(key).filter(Boolean);
  return blogDomains.filter(({ id }) => terms.some(term => tagsByDomain.get(id).has(term))).map(({ id }) => id);
}
