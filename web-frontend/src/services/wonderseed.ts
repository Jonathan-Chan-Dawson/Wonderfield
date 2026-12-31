import { parseExpedition, type Biome, type ExpeditionModule } from './expedition';
import { investigations } from '../data/investigations';

type Lesson = Extract<ExpeditionModule, { type: 'overview' }>;

function seed(title: string, question: string, hint: string, answer: string, example: string, aliases: string[] = []) {
  return { title, question, hint, answer, example, aliases };
}

// Each approved question has an answer, a non-revealing cue and a worked case.
// Topic matches can suggest questions. Only complete question matches answer them.
export const seeds = [
  ...investigations.map(i => seed(i.concept + ' in context', i.question, i.cue, i.follow, i.case)),
  seed('A fair test', 'Why test a model on examples it has never seen?',
    'Imagine memorizing every answer on a practice sheet. What would a different sheet reveal?',
    'A model can memorize training examples. Testing it on independent examples helps check whether it learned a pattern that generalizes.',
    'Train on photos of leaves from one set of trees. Use different trees for the test and keep near-duplicate photos out of both sets.'),
  seed('When accuracy misleads', 'Can a model be accurate but miss every rare case?',
    'Count the common cases first. How well would a rule that always picks the common label score?',
    'Yes. Overall accuracy counts every case equally, so many correct common predictions can hide a failure on a rare class.',
    'Of 100 photos, 99 show cats and one shows a dog. Always saying cat gives 99% accuracy and misses every dog.'),
  seed('Weaker gravity', 'What if gravity were weaker?',
    'Keep the starting position and sideways speed fixed. Which way does gravity bend the path?',
    'Start in a circular orbit. With weaker gravity and the same sideways speed, the path bends less and the satellite moves farther away. Whether it escapes depends on how much gravity weakens.',
    'In the orbit lab, keep speed at 1 and lower gravity to 40%. Escape speed drops to about 0.89 in the same units. The satellite can escape even while gravity still bends its path.',
    ['What if gravity was weaker?', 'What happens if gravity gets weaker?', 'What if gravity is weaker?']),
  seed('Falling around a planet', 'Why do planets stay in orbit?',
    'Imagine the first second with gravity switched off. Now add a pull toward the Sun.',
    'A planet keeps moving sideways while the Sun’s gravity bends its path inward. With enough sideways speed it keeps missing the Sun as it falls.',
    'Draw a straight arrow tangent to a circle. After a short step along it, bend the next arrow slightly toward the center. Repeat and compare the curved path with the straight one.',
    ['Why does a planet stay in orbit?', 'Why do satellites stay in orbit?']),
  seed('A longer year', 'How would a year change if Earth orbited farther from the Sun?',
    'Compare the distance to travel and the speed of a circular orbit at each radius.',
    'A larger circular orbit around the same star takes longer. The path is longer and the orbital speed is lower.',
    'Double the radius. The period grows by the square root of 2 cubed, about 2.83 times. An Earth year would become about 34 months.'),
  seed('The rival’s reply', 'Why can the highest score lose?',
    'Who chooses the exit after you pick a route?',
    'A rival who minimizes your score can deny you the biggest prize. Compare the lowest score each route guarantees.',
    'Left offers 8 or 2. Right offers 4 or 6. The rival leaves you 2 on the left or 4 on the right, so right guarantees more.'),
  seed('A lucky result', 'What if the rival makes a mistake?',
    'Compare the result you hope for with the one you can guarantee.',
    'A mistake can improve the score you receive. The guarantee still depends on the strongest legal reply.',
    'If you take the route with 8 and 2 and the rival picks 8, you earn 8 this time. The rival could still have forced 2.'),
  seed('Why a satellite turns', 'Why does a satellite curve instead of flying straight?',
    'Compare the direction of motion with the direction of the pull.',
    'Gravity pulls the satellite toward the planet. Its velocity changes direction as it travels, so the path curves.',
    'In a circular orbit the speed stays constant even though the direction changes every moment. Without the pull the satellite would keep moving along a tangent.'),
  seed('The first instant', 'Does weaker gravity change the launch speed?',
    'Check the launch arrow before the first moment of flight.',
    'In this comparison both launches have the same initial speed. Changing gravity changes the acceleration after launch.',
    'Imagine two images taken right at launch. The arrows have the same length. A moment later, the stronger pull has changed the direction more.'),
  seed('Two meanings of bow', 'What does bow mean in “The explorer drew a bow”?',
    'Look for a clue in the following sentence. What might “drew” mean here?',
    'The sentence alone is ambiguous. The explorer may have pulled back a bowstring or sketched something, including the front of a ship.',
    '“The arrow flew” supports the archery reading. “She shaded the hull” suggests a sketch of a ship.',
    ['What does bow mean in "The explorer drew a bow"?']),
  seed('Numbers and text', 'Why do 3 + 3 and "3" + "3" behave differently in Python?',
    'Check the type of each value before applying the plus sign.',
    'Python adds numbers and joins strings. Quotation marks make the digits into text.',
    '3 + 3 gives 6. "3" + "3" gives "33". Converting each string with int before adding gives 6.'),
  seed('Printing and returning', 'How can I tell whether a function printed a value or returned it?',
    'Try assigning the result to a variable. Which value can you reuse?',
    'Printing displays text. Returning passes a value back to the caller. A Python function that finishes without a return statement returns None.',
    'With x = print(7), the screen shows 7 and x holds None. With x = abs(-7), x holds 7.'),
  seed('Racing packets', 'If two packets take different paths, which arrives first?',
    'Compare waiting times as well as travel distances.',
    'For packets sent together, the one with less total delay arrives first. Distance alone cannot settle the question.',
    'A short route takes 5 ms in transit plus 30 ms waiting. A longer route takes 18 ms with no queue. The longer route wins by 17 ms.'),
  seed('Pipes and packets', 'Where does comparing a network to water pipes break down?',
    'Think about how each packet knows where to go.',
    'A pipe can illustrate limited capacity. A router also reads destination information and can send individual packets along different paths.',
    'Two packets from one message can arrive out of order. A protocol such as TCP can put the bytes back in order.'),
  seed('Blue glass under red light', 'What would change if I shone a red lamp through blue glass?',
    'Which wavelengths reach the glass, and which can get through?',
    'A blue filter that blocks most red light looks dark from behind when the only light coming in is red.',
    'With white light, blue wavelengths can pass through to a screen. With a pure red lamp and an ideal blue filter, the screen gets no light.'),
  seed('Where the light goes', 'How could I tell whether a filter absorbed light or reflected it?',
    'Check both sides of the filter and account for scattered light.',
    'Compare the incoming energy with all the reflected and transmitted energy. In a simple filter with no other emissions, the remainder is absorbed.',
    'Of 100 units arriving, 30 pass through and 20 reflect. That leaves 50 absorbed.'),
  seed('Recognizing a face', 'Why might I recognize a face but forget its name?',
    'Compare choosing a name from a list with producing it from memory.',
    'A face can feel familiar even when you cannot retrieve the associated name. Recognition and recall offer different cues.',
    'You might recognize Mira in a class photo, struggle to name her, then pick Mira from three names.'),
  seed('Testing recall', 'How would I compare recall after sleep and after a busy day?',
    'What else besides sleep changes between an evening test and a morning test?',
    'Use comparable lists, equal delays and the same recall task. Time of day and distractions can also affect performance.',
    'Compare 12 words learned at night and tested in the morning with 12 learned in the morning and tested that evening. Repeat with new lists before drawing conclusions.'),
  seed('Daylight by latitude', 'Would the same lake get more daylight in summer near the equator?',
    'Compare a summer day near the equator with one at a higher latitude in the same hemisphere.',
    'Usually it would get less summer daylight closer to the equator. Earth’s tilt makes seasonal differences in day length larger toward the poles.',
    'Near the equator a June day lasts roughly 12 hours. Near 50° north, a day around the June solstice lasts about 16 hours.'),
  seed('Shadows without tilt', 'How would shadows change if Earth had no tilt?',
    'Compare the noon Sun at one fixed latitude in June and December.',
    'Without axial tilt, the Sun would reach roughly the same height at local noon throughout the year at a fixed latitude. Shadows would still move during each day.',
    'At 45° north the noon Sun would be about 45° above the horizon. A vertical 1 m stick on level ground would cast a shadow about 1 m long.'),
  seed('Changing tides', 'Why might tomorrow’s high tide arrive at a different time?',
    'Think about how far the Moon moves while Earth turns once.',
    'The Moon moves along its orbit, so Earth needs extra time to face it again. Lunar tides follow that longer cycle, modified by the Sun and the coastline.',
    'In a simplified lunar pattern, a morning high tide at 8:00 could shift to about 8:50 the next day. Real harbors vary.'),
  seed('Reading a tide record', 'Which measurements would help me predict the next high tide?',
    'Look for repeated peaks at the same location.',
    'Record water height and time at regular intervals at one gauge across many cycles. Compare the gaps between peaks and check a local tide prediction.',
    'Peaks at 02:00 and 14:25 are 12 hours 25 minutes apart. A repeating pattern would put the next near 02:50, but one interval gives only a rough estimate.'),
  seed('Moon crossings', 'How could I time two Moon crossings from the same spot?',
    'Use a fixed north–south line through the sky and record the date as well as the hour.',
    'Record when the Moon crosses your local meridian on successive days. Use the same clock and location, and compare the same type of crossing.',
    'A crossing at 20:10 and another the next day at 21:02 are 24 hours 52 minutes apart.'),
  seed('The Moon’s schedule', 'Does the Moon cross the meridian at the same time every month?',
    'Compare a calendar month with the time between two full moons.',
    'The time shifts because the Moon moves relative to the Sun in our sky. Calendar months also differ in length.',
    'A full moon crosses the upper meridian near local midnight. The next full moon is about 29.5 days later, often on a different calendar date.'),
  seed('A different view of the Moon', 'How would the phases look from the other hemisphere?',
    'Imagine rotating your view of the same lit ball.',
    'Observers see essentially the same illuminated fraction at a given time. The Moon can look rotated relative to their local horizons.',
    'A waxing crescent can appear lit on the right from northern latitudes and on the left from southern latitudes. Both observers see it growing.'),
  seed('The daytime Moon', 'When could I see the Moon during the day?',
    'Which phases put the Moon well away from the Sun in the sky?',
    'The Moon is often above the horizon in daylight. It is easiest to spot when enough of its bright side faces us and it is far from the Sun in the sky.',
    'Try looking for a first-quarter Moon in the afternoon or a last-quarter Moon in the morning.'),
  seed('A pause in a poem', 'How would a line break before the final word change the poem?',
    'Read the sentence twice and notice what you expect before the last word.',
    'A break can delay the last word or draw attention to it. Read both versions aloud to test the effect.',
    'In “I thought the house was / empty,” the break can make the reader wait for the discovery.'),
  seed('Reading across lines', 'What would I hear if I read past the line breaks?',
    'Mark where the sentence ends, then compare that with the ends of the lines.',
    'Following the punctuation lets you hear how the sentence carries across a line break. That continuation is called enjambment.',
    'Read “The river folds / the moon in half” as one phrase, then pause after “folds.” Which version sounds more fluid?'),
  seed('Two narrators', 'Which detail would a second narrator probably dispute?',
    'Separate what a witness saw from what they inferred.',
    'Without the passage we cannot choose a specific detail. Start with claims about another person’s motives and compare the evidence each narrator has.',
    'Both narrators might agree that the door slammed. One blames anger and the other reports a sudden gust.'),
  seed('Checking testimony', 'How could I tell a deliberate lie from a gap in memory?',
    'Which evidence would show what the speaker knew when they spoke?',
    'An inconsistency alone cannot establish intent. Compare independent records and look for evidence that the speaker knowingly contradicted them.',
    'A ticket can settle the date of a trip. It cannot by itself show whether a witness deliberately gave the wrong date.'),
  seed('Testing a prediction', 'How could I tell which of two explanations fits the evidence?',
    'Find a case where the explanations predict different outcomes.',
    'Write down each prediction first. Look for an observation that distinguishes the two explanations and check other possible causes.',
    'A desk lamp goes dark. A working lamp in the same socket helps distinguish a faulty socket from a fault in the first lamp.'),
];

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[?.!]$/, '');
}

export function preparedSeed(question: string) {
  const key = normalize(question);
  return seeds.find(s => [s.question, ...s.aliases].some(q => normalize(q) === key));
}

// A short follow-up is meaningful only while its visible parent is selected.
export function preparedFollowup(parent: string, question: string) {
  const topic = preparedSeed(parent)?.title;
  const query = normalize(question).replace(/’/g, "'");
  if (topic === 'Weaker gravity' && /^(?:does it start slower|does that change the launch speed|why doesn't it start slower)$/.test(query))
    return preparedSeed('Does weaker gravity change the launch speed?');
  if (['Weaker gravity', 'Falling around a planet', 'The first instant'].includes(topic ?? '') &&
      /^(?:why didn't it fly straight|why does it curve|why does it turn)$/.test(query))
    return preparedSeed('Why does a satellite curve instead of flying straight?');
  if (topic === 'The rival’s reply' && /^(?:what if they make a mistake|what if the opponent slips up)$/.test(query))
    return preparedSeed('What if the rival makes a mistake?');
}

export function seedLesson(item: typeof seeds[number]): Lesson {
  return {
    key: 'wonderseed', type: 'overview', title: item.title,
    config: { introduction: item.answer, sections: [
      { heading: item.question, body: item.hint, example: item.example },
    ] },
  };
}

export function seedAddition(item: typeof seeds[number], seed: number, biome: Biome) {
  const module = seedLesson(item);
  const id = module.key;
  return parseExpedition({
    title: item.title, difficulty: 'beginner', description: item.answer, objective: item.question,
    modules: [module], connections: [],
    plan: {
      id: 'w-wonderseed', schemaVersion: 1, generatorVersion: 1, seed, revision: 0,
      originalGoal: item.question, level: 'beginner', timeBudget: 3, scenario: 'restoration', links: [],
      regions: [{ id, title: item.title, guidingQuestion: item.question, biome, material: 'marble', conceptIds: [id] }],
      landmarks: [{ id, regionId: id, conceptId: id, activityId: id, title: item.title, assetKey: 'archive', minutes: 3 }],
    },
  });
}
