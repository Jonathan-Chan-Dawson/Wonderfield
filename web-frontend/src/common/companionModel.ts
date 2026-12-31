import type { World } from '../types';
import { compareBranches, type Scores } from '../activities/studySessions';
import { orbitPath } from '../activities/orbit';
import { investigations } from '../data/investigations';
import { preparedSeed } from '../services/wonderseed';

export type Companion = {
  style: 'coach' | 'direct' | 'quiet';
  examples: boolean;
  followups: boolean;
};

const key = 'wonderfield.discovery.companion.v1';
export const defaultCompanion: Companion = { style: 'direct', examples: true, followups: true };

// Only explicit display choices persist. No conversation, world or score goes into this record.
export function readCompanion(): Companion {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (saved && ['coach', 'direct', 'quiet'].includes(saved.style) &&
        typeof saved.examples === 'boolean' && typeof saved.followups === 'boolean') {
      return { style: saved.style, examples: saved.examples, followups: saved.followups };
    }
  } catch { /* A restricted browser can still use session controls. */ }
  return { ...defaultCompanion };
}

export function storeCompanion(settings?: Companion) {
  try {
    if (settings) {
      const { style, examples, followups } = settings;
      localStorage.setItem(key, JSON.stringify({ style, examples, followups }));
    } else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function journalRows(world: World) {
  return world.modules.flatMap(stop => {
    if (!stop.discovery && !stop.completed && !stop.mastery) return [];
    return [{
      id: stop.id,
      title: stop.title,
      source: stop.discovery
        ? stop.discoveryOrigin === 'authored' ? 'Authored lesson' : stop.discoveryOrigin === 'provider' ? 'AI lesson' : 'Saved question'
        : 'Activity',
      question: stop.discovery,
      completed: stop.completed,
      first: stop.mastery?.firstScore,
    }];
  });
}

export type Trial = {
  title: string;
  problem: string;
  choices: string[];
  answer: number;
  reason: string;
  cue: string;
};

export function routeTrial(scores: Scores, helper = false): Trial {
  const { left, right, winner } = compareBranches(scores, helper);
  const rule = helper ? 'Your partner chooses the higher exit.' : 'Your rival chooses the lower exit.';
  return {
    title: helper ? 'A helpful partner' : 'Choose a guarantee',
    problem: 'You want the higher score. ' + rule + ' Left offers ' +
      scores.slice(0, 2).join(' or ') + '. Right offers ' + scores.slice(2).join(' or ') + '. Which route guarantees more?',
    choices: ['Left', 'Right', 'They tie'],
    answer: ['left', 'right', 'either'].indexOf(winner),
    cue: 'Cross out the ' + (helper ? 'lower' : 'higher') + ' exit on each route. What remains?',
    reason: (helper ? 'The partner picks ' : 'The rival can force ') + left + ' on the left and ' + right + ' on the right. ' +
      (winner === 'either' ? 'Both guarantee the same score.' : 'Choose ' + winner + ' for the higher score.'),
  };
}

// Authored practice copies are independent of the lesson, award history and map state.
export function practiceFor(subject: string): Trial {
  if (/\b(minimax|opponent|rival|game tree)\b/i.test(subject)) return routeTrial([8, 2, 4, 6]);
  if (/\b(orbit\w*|gravity|planets?|satellite|solar system|space)\b/i.test(subject)) {
    const circle = orbitPath('circle');
    const weak = orbitPath('weak');
    return {
      title: 'One change at launch',
      problem: 'Two launches start at the same distance and speed. Gravity falls to 40% for the second. Which path escapes in this model?',
      choices: ['Only the first', 'Only the second', 'Both', 'Neither'],
      answer: circle.outcome === 'escape' ? weak.outcome === 'escape' ? 2 : 0 : weak.outcome === 'escape' ? 1 : 3,
      cue: 'Imagine two identical launch arrows. Which path bends less?',
      reason: 'Both start at speed ' + circle.speed + '. The first stays circular. The second escapes because the same speed exceeds the new escape speed of about 0.89.',
    };
  }
  if (/\b(python|strings?|variables?)\b/i.test(subject)) return {
    title: 'Change the type',
    problem: 'Replace both numbers in 4 + 4 with strings. What does "4" + "4" produce in Python?',
    choices: ['8', '"44"', 'An error'], answer: 1,
    cue: 'Look at the quotation marks. What kind of value do they make?',
    reason: 'The two strings join to form "44". Adding the integers would give 8.',
  };
  if (/\b(packets?|network|internet|routing)\b/i.test(subject)) return {
    title: 'A queue appears',
    problem: 'Two packets leave together. A needs 6 ms of travel and 9 ms of waiting. B needs 12 ms of travel and no waiting. Which arrives first?',
    choices: ['A', 'B', 'They tie'], answer: 1,
    cue: 'Combine travel and waiting for each packet.',
    reason: 'A takes 15 ms in total. B arrives 3 ms earlier despite its longer travel time.',
  };
  // Keep the catalog quiz unseen for the learner's independent attempt.
  const lesson = investigations.find(i => i.title === subject || i.concept === subject);
  switch (lesson?.concept) {
    case 'Slope': return {
      title: 'Change the starting fee', problem: 'A bike costs $5 plus $3 per hour. The starting fee rises to $7. What changes?',
      choices: ['The slope', 'The intercept', 'Both'], answer: 1,
      cue: 'Check the price at zero hours.', reason: 'The graph shifts up $2. Each extra hour still adds $3.',
    };
    case 'Independent evidence': return {
      title: 'Count the witnesses', problem: 'Three newspapers translate the same letter. How many independent accounts of the event do those translations provide?',
      choices: ['One', 'Two', 'Three'], answer: 0,
      cue: 'Trace each item back to its source.', reason: 'The translations all depend on one account. A different eyewitness could corroborate it.',
    };
    case 'Indirect effect': return {
      title: 'Test light alone', problem: 'A plant gets more light and more water and grows faster. Can we isolate the effect of light?',
      choices: ['Yes', 'No'], answer: 1, cue: 'Count the inputs that changed.',
      reason: 'Both inputs changed. Compare similar plants with equal water and different light.',
    };
    case 'Enjambment': return {
      title: 'A line break', problem: 'In “I heard the bell / ring twice”, where does the sentence end?',
      choices: ['After bell', 'After twice'], answer: 1, cue: 'Read straight through the slash.',
      reason: 'The line break delays the action. The sentence carries on through “ring twice.”',
    };
    case 'Supply shock': return {
      title: 'Two changes', problem: 'Both supply and demand fall. What happens to the market price?',
      choices: ['Always falls', 'Always rises', 'Need more information'], answer: 2,
      cue: 'Consider each shift separately.', reason: 'The two shifts push price in opposite directions. Their relative sizes matter.',
    };
    case 'Vanishing point': return {
      title: 'Around the corner', problem: 'Two horizontal sets of roof edges recede in different directions. How many vanishing points do they have?',
      choices: ['One', 'Two'], answer: 1, cue: 'Trace each family of parallel edges separately.',
      reason: 'Each receding direction has its own vanishing point in linear perspective.',
    };
  }
  return {
    title: 'The empty classroom',
    problem: 'Two rooms together cover 24 m². How much floor space does the first room have?',
    choices: ['12 m²', '10 m²', 'Need more information'], answer: 2,
    cue: 'Can you split 24 in two different ways?',
    reason: '10 + 14 and 9 + 15 both fit. The total alone leaves the first room’s area undetermined.',
  };
}

export function companionCue(questions: string[]) {
  return questions.map(preparedSeed).find(Boolean)?.hint;
}
