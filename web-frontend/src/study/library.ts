import { reviewed } from '../services/reviewed';
import { parseExpedition, type ExpeditionModule } from '../services/expedition';
import { referenceEntries } from './StudyTools';
import type { World } from '../types';

export type Deck = {
  id: string;
  topic: string;
  source: string;
  examples?: string[];
  module: Extract<ExpeditionModule, { type: 'flashcards' }>;
};
const subjects = ['Python', 'Space', 'Internet', 'Machine learning', 'Psychology', 'Minimax'];
function collect(modules: readonly ExpeditionModule[], key: string, topic: string, source: string) {
  return modules.flatMap<Deck>((module) =>
    module.type === 'flashcards' ? [{ id: key + '-' + module.key, topic, source, module }] : [],
  );
}
export const catalog = subjects.flatMap((topic) => {
  const modules = reviewed(topic, 'full')!.expedition.modules;
  const examples = modules.flatMap((m) =>
    m.type === 'overview' ? m.config.sections.map((s) => s.example) : [],
  );
  // Use a worked example only when it names the term. Keep the original
  // decks intact so a matching saved version can be recognized.
  return collect(modules, topic.toLowerCase().replace(' ', '-'), topic, 'Reviewed catalog').map((deck) => ({
    ...deck,
    examples,
  }));
});
export const normalize = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/^(?:what (?:is|are) |define )(?:an? |the )?/, '')
    .replace(/[?!.]+$/, '')
    .replace(/[-_\s]+/g, ' ');
export function terms(decks: Deck[]) {
  return decks.flatMap((deck) =>
    referenceEntries([deck.module]).map((entry, index) => ({
      ...entry,
      example:
        entry.example ??
        deck.examples?.find((line) =>
          (' ' + normalize(line.replace(/[.,?!]/g, '')) + ' ').includes(' ' + normalize(entry.term) + ' '),
        ),
      deck,
      index,
      search: normalize(entry.term),
    })),
  );
}
export function startAt(deck: Deck, index: number): Deck {
  const cards = deck.module.config.cards;
  return {
    ...deck,
    module: { ...deck.module, config: { cards: [...cards.slice(index), ...cards.slice(0, index)] } },
  };
}

export function library(worlds: World[]) {
  const seen = new Set(catalog.map((d) => JSON.stringify(d.module.config)));
  const saved = worlds
    .flatMap((w) => {
      const exp = w.expedition;
      if (!exp) return [];
      // One damaged or newer local entry cannot break independent study.
      try {
        return collect(parseExpedition(exp.expedition).modules, w.id, w.title, 'Saved study material').map(
          (deck) => {
            const addition = w.modules.find((m) => m.id === deck.module.key)?.discovery;
            if (addition || exp.origin === 'provider') return { ...deck, source: 'Saved AI' };
            return exp.origin === 'reviewed' ? deck : { ...deck, source: 'Saved · Source unverified' };
          },
        );
      } catch {
        return [];
      }
    })
    .filter((d) => {
      const key = JSON.stringify(d.module.config);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  return [...catalog, ...saved];
}
