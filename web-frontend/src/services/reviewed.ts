import minimax from '../data/reviewed/minimax.json';
import python from '../data/reviewed/python.json';
import bundledTopics from '../data/reviewed/topics.json';
import { TOPICS } from '../data/topics';
import { investigations } from '../data/investigations';
import { parseExpedition, type ExpeditionModule, type ExpeditionPath, type ExpeditionResult } from './expedition';

type StarterTopic = { title: string; match: RegExp; objective: string; examples: Record<string, string> };

const starterTopics: StarterTopic[] = [
  {
    title: 'The Secrets of Space',
    match: /\b(?:space|astronom\w*|cosmos|universe|solar system|planets?|orbits?|galax(?:y|ies))\b/i,
    objective: 'Explain how the Sun, planets and smaller bodies fit together in the solar system.',
    examples: {
      'The Sun': 'Deep inside the Sun, hydrogen nuclei fuse into helium and release energy. Some of that energy eventually reaches Earth as sunlight.',
      'The Planets': 'Earth keeps moving sideways as the Sun’s gravity pulls it inward. Its path curves around the Sun into an orbit.',
      'Moons and Asteroids': 'The Moon orbits Earth. Many asteroids orbit the Sun between Mars and Jupiter.',
      'Life of a Star': 'A star like the Sun spends most of its life fusing hydrogen in its core. Much more massive stars can end in supernova explosions.',
      'Galaxies': 'Light from a star ten light-years away takes ten years to reach Earth. We see the star as it looked ten years ago.',
    },
  },
  {
    title: 'How the Internet Works',
    match: /\b(?:internet|world wide web|computer networks?|packets?|dns|https?|ip addresses?)\b/i,
    objective: 'Trace how devices find each other and move data across a network.',
    examples: {
      'Packets and Routing': 'When you open a page, routers forward its data in small packets from one network to the next.',
      'IP Addresses': 'A router checks the destination IP address on a packet to decide where to send it next.',
      'DNS': 'When you type example.com, a DNS resolver can look up the IP address your browser needs to reach the site.',
      'HTTP': 'A browser sends a request for a page. If the server cannot find that page, the response can include status code 404.',
      'Browsers': 'A browser can keep a copy of a logo in its cache so it can display it again without another download.',
    },
  },
  {
    title: 'Machine Learning',
    match: /\b(?:machine learning|artificial intelligence|ai|ml)\b/i,
    objective: 'Explain how a model learns from examples and how to check its predictions on new data.',
    examples: {
      'What Is Machine Learning': 'A spam filter learns from messages marked as spam or safe. It then predicts which label fits a new message.',
      'Data and Features': 'In a house price dataset, floor area can be an input feature and the sale price can be the label to predict.',
      'Training and Testing': 'Train a spam filter on one batch of messages, then check its accuracy on a separate batch it has never seen.',
      'Linear Regression': 'A fitted line can use floor area to estimate a house price. Its slope tells you how the estimate changes with each extra unit of area.',
      'Decision Trees': 'A tree that sorts fruit might ask whether the fruit weighs more than 150 grams, then follow a branch toward a label.',
    },
  },
  {
    title: 'Human Psychology',
    match: /\b(?:brain|neuroscience|psycholog\w*)\b/i,
    objective: 'Describe how neurons communicate and how the brain interprets and remembers information.',
    examples: {
      'Neuroscience Basics': 'A neuron can release a chemical messenger that crosses a tiny gap and changes the activity of another neuron.',
      Perception: 'Your eyes detect patches of light and color. Your brain interprets their pattern as a face.',
      Memory: 'Holding a phone number in mind while dialing uses working memory. Recalling it later draws on retrieval.',
      Conditioning: 'If a sound repeatedly comes just before food arrives, an animal may learn to expect food when it hears that sound.',
      Motivation: 'Practicing a song because you enjoy playing it is an example of intrinsic motivation.',
    },
  },
];

function connectionsFor(keys: string[]) {
  return keys.slice(1).map((target, index) => ({ source: keys[index], target, relationship: 'practice' }));
}

function starterExpedition(topic: StarterTopic, path: ExpeditionPath): ExpeditionResult {
  const seed = TOPICS.find(candidate => candidate.title === topic.title)!;
  const regions = seed.regions.slice(0, path === 'quick' ? 1 : 2).map((region, index) => ({
    ...region,
    lessons: region.lessons.slice(0, index === 0 ? 3 : 2),
  }));
  const modules: ExpeditionModule[] = regions.flatMap((region, index): ExpeditionModule[] => {
    return [
      {
        key: `overview-${index + 1}`,
        title: region.title,
        type: 'overview',
        config: {
          introduction: region.description,
          sections: region.lessons.map(([heading, body]) => ({ heading, body, example: topic.examples[heading] })),
        },
      },
      {
        key: `flashcards-${index + 1}`,
        title: `${region.title} Flashcards`,
        type: 'flashcards',
        config: { cards: region.lessons.flatMap(([, , , terms]) => terms.map(([front, back]) => ({ front, back }))) },
      },
    ];
  });
  const lessons = regions.flatMap(region => region.lessons);
  modules.push({
    key: 'quiz',
    title: 'Knowledge Check',
    type: 'quiz',
    config: {
      questions: lessons.map(([, , , terms], index) => {
        const answer = index % terms.length;
        const [term, definition] = terms[answer];
        return {
          prompt: `Which term matches this definition? ${definition}`,
          options: terms.map(([option]) => option),
          answer,
          explanation: `${term}: ${definition}.`,
        };
      }),
    },
  });
  const expedition = parseExpedition({
    title: seed.title,
    description: regions.map(region => region.description).join(' '),
    objective: topic.objective,
    difficulty: 'beginner',
    modules,
    connections: connectionsFor(modules.map(module => module.key)),
  });
  return { expedition, origin: 'reviewed' };
}

// Keyword matches find candidates. A specific learner question can contain a
// second subject or constraint the starter never addresses.
export function coversPrompt(question: string, result: ExpeditionResult) {
  const {title,objective,description,modules} = result.expedition;
  const corpus = JSON.stringify([title,objective,description,modules.map(m=>[m.title,m.config])]).toLowerCase();
  const words = question.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const ignore = /^(a|an|the|how|does|do|did|is|are|why|what|when|would|could|and|to|in|of|on|can|i|me|my|teach|learn|explain|about|affect|show|please|using|work|for|with|help)$/;
  return words.every(word=>ignore.test(word) || corpus.includes(word.replace(/s$/, '')));
}

// Vercel builds web-frontend independently of Expo. The parity test guards these copies.
export function reviewed(prompt: string, path: ExpeditionPath): ExpeditionResult | undefined {
  const isMinimax = /\b(?:mini[ -]?max|min[ -]max (?:algorithm|search|strategy))\b/i.test(prompt);
  if (!isMinimax) {
    const starter = starterTopics.find(topic => topic.match.test(prompt));
    if (starter) return starterExpedition(starter, path);
    const i = investigations.find(item => item.match.test(prompt));
    if (i && !/\bpython\b/i.test(prompt)) {
      const modules: ExpeditionModule[] = [
        { key: 'idea', type: 'overview', title: i.concept, config: { introduction: i.idea,
          ...(i.concept === 'Slope' ? { lab: 'line' as const } : {}),
          sections: [{ heading: 'Try an example', body: i.idea, example: i.example }] } },
        { key: 'recall', type: 'flashcards', title: 'Recall the idea', config: {
          cards: [{ front: i.concept, back: i.idea, explanation: i.example }] } },
        { key: 'test', type: 'quiz', title: 'Try a new case', config: {
          questions: [{ prompt: i.check, options: [...i.choices], answer: i.answer, explanation: i.why }] } },
      ];
      if (path === 'full') modules.push(
        { key: 'compare', type: 'overview', title: i.question, config: { introduction: i.question,
          sections: [{ heading: i.cue, body: i.follow, example: i.case }] } },
        { key: 'transfer', type: 'flashcards', title: 'Explain it back', config: {
          cards: [{ front: i.question, back: i.follow, explanation: i.case }] } },
      );
      const connections = connectionsFor(modules.map(m => m.key));
      const expedition = parseExpedition({
        title: i.title, objective: i.check, description: i.idea, difficulty: 'beginner', modules, connections,
        plan: { id: 'w-investigation', schemaVersion: 1, generatorVersion: 1, seed: 100 + investigations.indexOf(i),
          revision: 0, originalGoal: prompt.trim(), level: 'beginner', timeBudget: modules.length * 3,
          scenario: 'expedition', regions: [{ id: 'home', title: i.title, guidingQuestion: i.check,
            biome: i.biome, material: 'marble', conceptIds: modules.map(m => m.key) }],
          landmarks: modules.map(m => ({ id: m.key, activityId: m.key, conceptId: m.key, regionId: 'home',
            title: m.title, assetKey: m.type === 'quiz' ? 'tower' : 'archive', minutes: 3 })),
          links: connections.map(c => ({ fromId: c.source, toId: c.target, relation: c.relationship,
            required: false, reason: 'Use the idea in a different way.' })) },
      });
      return { expedition, origin: 'reviewed' };
    }
    if (!/\bpython\b/i.test(prompt)) return;
  }
  const topic = bundledTopics.find(candidate => candidate.id === (isMinimax ? 'minimax' : 'python'))!;
  const full = parseExpedition(isMinimax ? minimax : python);
  if (path === 'full') return { expedition: full, origin: 'reviewed' };
  const modules = topic.quick.map(key => full.modules.find(m => m.key === key));
  const connections = connectionsFor(topic.quick);
  return { expedition: parseExpedition({ ...full, modules, connections }), origin: 'reviewed' };
}
