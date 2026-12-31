import type { ExpeditionModule } from '../services/expedition';
import { investigations } from '../data/investigations';

// Only use visible subjects to select authored questions. Never quote card
// backs, quiz answers, learner writing or hidden world information.
const ideas: [RegExp, string, string][] = [
  [/\b(?:machine learning|artificial intelligence|training data|overfitting)\b/i,
    'Why test a model on examples it has never seen?',
    'Can a model be accurate but miss every rare case?'],
  [/\b(?:minimax|game tree|rival|opponent)\b/i,
    'Why can the highest score lose?',
    'What if the rival makes a mistake?'],
  [/\b(?:glass|light|filters?|colour|color|wavelengths?)\b/i,
    'What would change if I shone a red lamp through blue glass?',
    'How could I tell whether a filter absorbed light or reflected it?'],
  [/\b(?:routing|packets?|internet|routers?)\b/i,
    'If two packets take different paths, which arrives first?',
    'Where does comparing a network to water pipes break down?'],
  [/\b(?:solstice|seasons?|summer|daylight)\b/i,
    'Would the same lake get more daylight in summer near the equator?',
    'How would shadows change if Earth had no tilt?'],
  [/\b(?:tides?|tidal)\b/i,
    'Why might tomorrow’s high tide arrive at a different time?',
    'Which measurements would help me predict the next high tide?'],
  [/\b(?:moon|lunar)\b(?=[\s\S]*\b(?:meridian|transits?|crossings?|later|day)\b)|\b(?:meridian|transits?|crossings?)\b(?=[\s\S]*\b(?:moon|lunar)\b)/i,
    'How could I time two Moon crossings from the same spot?',
    'Does the Moon cross the meridian at the same time every month?'],
  [/\b(?:moon|lunar)\b/i,
    'How would the phases look from the other hemisphere?',
    'When could I see the Moon during the day?'],
  [/\b(?:orbits?|orbital|space|sun|satellites?|planets?|solar system|gravity)\b/i,
    'What if gravity were weaker?',
    'How would a year change if Earth orbited farther from the Sun?'],
  [/\b(?:python|variable|variables|strings?|loops?|functions?)\b/i,
    'Why do 3 + 3 and "3" + "3" behave differently in Python?',
    'How can I tell whether a function printed a value or returned it?'],
  [/\b(?:poems?|poetry|verse|enjambment|stanza)\b/i,
    'How would a line break before the final word change the poem?',
    'What would I hear if I read past the line breaks?'],
  [/\b(?:narrators?|narrative|characters?|storytelling)\b/i,
    'Which detail would a second narrator probably dispute?',
    'How could I tell a deliberate lie from a gap in memory?'],
  [/\b(?:neurons?|brain|memory)\b/i,
    'Why might I recognize a face but forget its name?',
    'How would I compare recall after sleep and after a busy day?'],
];

export function questionIdeas(draft: string, activity?: ExpeditionModule, topic = '') {
  const current = draft.trim();
  const hints = activity?.type === 'overview' ? activity.config.sections.map(s => s.heading)
    : activity?.type === 'flashcards' ? activity.config.cards.map(c => c.front) : [];
  for (const subject of [current, activity?.title, ...hints, topic]) {
    const investigation = subject && investigations.find(i => i.concept === subject || i.title === subject);
    if (investigation && !current) {
      const related = ideas.find(([pattern]) => pattern.test(subject));
      return related ? [related[1], investigation.question] : [investigation.question];
    }
    const match = subject && ideas.find(([pattern]) => pattern.test(subject));
    if (match) return [match[1], match[2]].filter(q => q !== current);
    // Avoid suggesting the map's original subject under an unrelated draft.
    if (current) return [];
  }
  return ['How could I tell which of two explanations fits the evidence?'];
}
