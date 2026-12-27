export const personalities = {
  coach: { name: 'Coach', greeting: 'Make a prediction, then check it.', joke: 'Wild guesses are welcome.' },
  direct: { name: 'Direct', greeting: 'I’ll lead with the answer.', joke: 'No drumroll required.' },
  rival: {
    name: 'Evil rival',
    greeting: 'Try to beat my challenge.',
    joke: 'My evil plan is to make you study.',
  },
  clumsy: {
    name: 'Clumsy',
    greeting: 'Spot my mistakes. I’ll always explain the fix.',
    joke: 'I checked my work twice. On purpose this time.',
  },
};
export { axes, type Choices, type Guide } from './expedition';
import { axes, type Choices, type Guide } from './expedition';
export const defaults: Guide & Choices = {
  style: 'coach',
  humor: false,
  approach: 'adaptive',
  tone: 'curious',
  challenge: 'balanced',
  creativity: 'balanced',
};
const key = 'wonderfield.guide.v1';
let localGuide: Guide | undefined;

// Old profiles must not acquire new defaults on the wire. This keeps classic
// styles meaningful and avoids a schema request on first use of the Beacon.
export function readGuide(): Guide {
  try {
    const saved = localGuide ?? JSON.parse(localStorage.getItem(key) || '{}');
    const result: Guide = { style: 'coach', humor: false };
    if (typeof saved.style === 'string' && Object.prototype.hasOwnProperty.call(personalities, saved.style))
      result.style = saved.style;

    result.humor = saved.humor === true;
    if (['brief', 'standard', 'detailed'].includes(saved.length)) result.length = saved.length;
    for (const k of Object.keys(axes) as (keyof Choices)[]) {
      if (axes[k].some((value) => value === saved[k])) Object.assign(result, { [k]: saved[k] });
    }
    return result;
  } catch {
    return { style: 'coach', humor: false };
  }
}

export function saveGuide(guide: Guide) {
  try {
    localStorage.setItem(key, JSON.stringify(guide));
    localGuide = undefined;
    return true;
  } catch {
    localGuide = guide;
    return false;
  }
}

export function preferences(): Guide & Choices {
  const saved = readGuide();
  return { ...defaults, approach: saved.style === 'direct' ? 'direct' : defaults.approach, ...saved };
}

/** The learner reviews this excerpt before the next request. Never accumulate a transcript. */
export function followUpContext(question: string, previous: string, reply: string, hint: boolean) {
  const problem = (previous || question).split(/\nPrevious (?:hint|answer): /)[0].trim();
  const combined = problem + (hint ? '\nPrevious hint: ' : '\nPrevious answer: ') + reply;
  return combined.length <= 600 ? combined : problem.slice(0, 600);
}
