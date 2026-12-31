import type { Biome, Expedition, ExpeditionModule, Plan } from '../../services/expedition';
import type { World } from '../../types';

type Region = Plan['regions'][number];

// Themes describe existing terrain. They never supply coordinates, unlocks or lesson content.
export const families = {
  lexicon: { light: '#ece1ff', shade: '#433353', landmark: 'archive' },
  plane: { light: '#e2fbff', shade: '#34566d', landmark: 'prism' },
  wilds: { light: '#f8f6a0', shade: '#104e42', landmark: 'tree' },
  frontier: { light: '#fff1c0', shade: '#334963', landmark: 'lab' },
  machine: { light: '#ffe5ac', shade: '#423941', landmark: 'workshop' },
  ancient: { light: '#ffe7a0', shade: '#643d37', landmark: 'stones' },
  republic: { light: '#ffe0ac', shade: '#494931', landmark: 'forum' },
  dreams: { light: '#ffd4fb', shade: '#3a235f', landmark: 'sanctuary' },
} as const;
export type Family = keyof typeof families;
export type Landmark = (typeof families)[Family]['landmark'] | 'relay' | 'trial';

const environment: Record<Biome, Family> = {
  meadow: 'wilds', frost: 'frontier', basalt: 'plane', ancient: 'ancient', volcano: 'frontier',
  desert: 'ancient', cosmic: 'frontier', fungal: 'wilds', machine: 'machine', sunken: 'republic',
  arcane: 'dreams', sky: 'plane', wilds: 'wilds', mirror: 'lexicon',
};

function subjectFamily(subject: string): Family | undefined {
  if (/\b(poetry|grammar|vocabulary|language|literature|writing|words|lexicon)\b/i.test(subject)) return 'lexicon';
  if (/\b(geometry|math|algebra|equations?|calculus|numbers?|probability)\b/i.test(subject)) return 'plane';
  if (/\b(ecosystems?|biology|plants?|animals?|cells?|evolution|forests?|brain)\b/i.test(subject)) return 'wilds';
  if (/\b(planets?|orbit\w*|stars?|space|gravity|weather|physics|tides?|moon|chemistry)\b/i.test(subject)) return 'frontier';
  if (/\b(python|algorithms?|code|loops?|programming|minimax|engines?|internet|networks?|machine learning)\b/i.test(subject)) return 'machine';
  if (/\b(history|historical|ancient|empires?|archaeology|archives?|pamphlets?|movable type)\b/i.test(subject)) return 'ancient';
  if (/\b(economics|market\w*|money|trade|government|politics|civics|budget\w*)\b/i.test(subject)) return 'republic';
  if (/\b(music|art|color|painting|dreams?|design|imagination)\b/i.test(subject)) return 'dreams';
}

export function familyOf(biome: Biome, region?: Region, topic = ''): Family {
  return subjectFamily(region?.title ?? '') ?? subjectFamily(topic) ?? environment[biome];
}

/** Trace planted satellites back to their host instead of styling them from a new question. */
export function siteFamily(world: World, regions: Region[], id: string): Family {
  const seen = new Set<string>();
  while (!seen.has(id)) {
    seen.add(id);
    const site = world.modules.find(m => m.id === id);
    const parent = site?.practiceOf || (site?.discovery && site.beacon && world.edges.find(e => e.target === id)?.source);
    if (!parent) break;
    id = parent;
  }
  const region = regions.find(r=>r.conceptIds.includes(id));
  return familyOf(region?.biome ?? 'meadow', region, world.title);
}

const terrain: Record<Family, Biome> = {
  lexicon: 'mirror', plane: 'sky', wilds: 'wilds', frontier: 'cosmic',
  machine: 'machine', ancient: 'ancient', republic: 'meadow', dreams: 'arcane',
};

// A course without a terrain plan still needs the same climate on arrival,
// in the library, and after its first branch is saved.
export function homeBiome(title: string, seed: number): Biome {
  const family = subjectFamily(title);
  return family ? terrain[family] : (['meadow', 'frost', 'basalt'] as const)[seed % 3] ?? 'meadow';
}

export function regionsFor(e: Expedition, seed: number): Region[] {
  return e.plan?.regions ?? [{
    id: 'home', title: e.title, guidingQuestion: e.objective, material: 'marble',
    conceptIds: e.modules.map(m => m.key), biome: homeBiome(e.title, seed),
  }];
}

export function landmarkFor(activity: ExpeditionModule['type'], family: Family, home: boolean): Landmark {
  if (home) return 'relay';
  if (activity === 'quiz') return 'trial';
  if (activity === 'minimax') return 'workshop';
  return families[family].landmark;
}
