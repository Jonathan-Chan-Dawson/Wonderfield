import { parseExpedition, type ExpeditionModule, type ExpeditionResult, type ExpeditionPath } from '../services/expedition';

const short = (text: string, n = 70) => [...text].length > n ? [...text].slice(0,n-1).join('').trim() + '…' : text;
const plain = (s: string) => !!s.trim() && [...s].length <= 600 && !/<\s*\/?[a-z][^>]*>|javascript\s*:|\x00/i.test(s);

// Offline questions get an explicitly labelled investigation, never a guessed fact.
export function inquiry(question: string) {
  const q = question.trim();
  if (!plain(q)) return;
  const compare = /\b(compare|differ\w*|versus|vs|contrast|between|both|similar\w*)\b/i.test(q);
  const cause = /\b(why|cause\w*|impact|affect\w*|influenc\w*|change\w*|effect\w*|shape\w*)\b/i.test(q);
  const sources = /\b(archive\w*|poem\w*|histor\w*|author\w*|literature|text\w*|narrat\w*|source\w*|novel\w*)\b/i.test(q);
  const [hint, answer, example] = compare ? [
    'Which single feature could you check in both cases?',
    'Choose one shared feature. Record a specific observation for each side, then explain one meaningful difference.',
    'Try writing “Both show ___. In the first case I found ___, while in the second I found ___.” Would the difference hold in a third case?',
  ] : sources ? [
    'Who created the evidence, for whom, and what was left out?',
    'Choose a short passage or artifact. Separate what you observe from what you infer. Find a second source that could challenge your reading.',
    'In your notes, complete “The source shows ___. I infer ___ because ___. Another reader might argue ___.” Check the original wording.',
  ] : cause ? [
    'What else could have changed at the same time?',
    'Write down the proposed cause and the outcome. Identify an alternative explanation, then look for one observation that separates them.',
    'Try “If my explanation is right, changing ___ should change ___ even when ___ stays the same.” What result would surprise you?',
  ] : [
    'What would count as a good answer to this question?',
    'Choose one unfamiliar term and find a definition in a source you trust. Explain it in your own words, then try it on a new case.',
    'Complete “___ fits because ___. A similar case, ___, does not fit because ___.” Check both against the definition.',
  ];
  return { title: 'Explore · ' + short(q, 68), question: q, hint, answer, example, aliases: [] as string[] };
}

function local(title: string, objective: string, modules: ExpeditionModule[]): ExpeditionResult {
  return { origin: 'local', expedition: parseExpedition({
    title: short(title), objective, description: objective, difficulty: 'beginner', modules,
    connections: modules.slice(1).map((m,i) => ({ source: modules[i].key, target: m.key, relationship: 'practice' })),
  }) };
}

export function inquiryRoute(prompt: string, path: ExpeditionPath) {
  const item = inquiry(prompt);
  if (!item) throw Error('Use a plain text question of up to 600 characters.');
  const modules: ExpeditionModule[] = [
    { key: 'investigate', title: 'Frame the question', type: 'overview', config: {
      introduction: item.question, sections: [{ heading: item.hint, body: item.answer, example: item.example }] } },
    { key: 'evidence', title: 'Gather evidence', type: 'flashcards', config: { cards: [
      { front: item.question, back: item.answer, explanation: item.example },
      { front: 'Can someone else check your evidence?', back: 'Record the source, location and exact observation. Separate your interpretation.' },
    ] } },
  ];
  if (path === 'full') modules.push({ key: 'challenge', title: 'Challenge your answer', type: 'overview', config: {
    introduction: 'Return to your original question. Look for a case where your first answer fails.',
    sections: [{ heading: 'Revise the claim', body: 'Compare your evidence with an independent account. Identify a point of disagreement and a possible reason for it.',
      example: 'In your notes, finish “My answer holds when ___. I would change it if I found ___.”' }],
  } });
  modules.push({ key: 'test', title: 'Check the evidence', type: 'quiz', config: { questions: [{
    prompt: 'Two articles agree, but both repeat the same interview. How many independent accounts do they provide?',
    options: ['Two, because there are two articles', 'One, because both rely on the same interview', 'None, because the accounts agree'],
    answer: 1, explanation: 'The interview supplies one account. Seek another independent observation before treating agreement as confirmation.',
  }] } });
  return local(item.question, 'Research this question with your own sources. This offline exercise teaches a method and supplies no factual answer.', modules);
}

export const wordSample = `# Evidence
Observation = Something you directly notice | The street is wet.
Inference = A conclusion drawn from evidence | It may have rained.
# Arguments
Claim = A statement you want to support | The garden needs more water.
Counterexample = A case that disproves a general claim | A black swan disproves “all swans are white.”`;

/** Reading material stays in the local save. Cards reveal the exact quoted passage. */
export function fromReading(text: string): ExpeditionResult {
  const passages = text.trim().split(/\r?\n\s*\r?\n/).filter(Boolean);
  if (!text.trim() || text.length > 12000 || passages.length > 20)
    throw Error('Use 1–20 paragraphs separated by blank lines, up to 12,000 characters.');
  const groups = Math.ceil(passages.length / 4);
  const modules: ExpeditionModule[] = [];
  for (let i = 0; i < groups; i++) {
    const sections = passages.slice(i*4,i*4+4).map((paragraph,j) => {
      const body = paragraph.trim();
      if (!plain(body) || body.includes('\uFFFD')) throw Error('Use plain text. Break passages longer than 600 characters with a blank line.');
      return {heading:'Passage ' + (i*4+j+1),body,
        example:'Restate the main idea in your own words. Which phrase from this passage supports your reading?'};
    });
    // Titles may appear in optional follow-ups. Keep the source itself out of them.
    const title = sections.length === 1 ? sections[0].heading : 'Passages '+(i*4+1)+'–'+(i*4+sections.length);
    modules.push({key:'read-'+i, title, type:'overview', config:{introduction:'Read the original wording, then recall the key idea.',sections}},
      {key:'review-'+i, title:'Recall · '+title, type:'flashcards', config:{cards:sections.map(s=>({
        front:s.heading+' · What follows “'+short(s.body,38)+'”?',back:s.body,
        explanation:'Compare your explanation with the original wording.',
      }))}});
  }
  return local('Reading · '+modules[0].title, 'Read and recall passages from your own text. The original wording stays on this device.',modules);
}

/** A local, deterministic editor for user-supplied vocabulary. No upload or model. */
export function fromWords(text: string): ExpeditionResult {
  const groups: { title: string; cards: { front: string; back: string; explanation?: string }[] }[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#')) {
      const title = line.slice(1).trim();
      if (!plain(title) || title.length > 60) throw Error('Give each topic a short name after #.');
      groups.push({title, cards: []});
      continue;
    }
    if (!groups.length) groups.push({title: 'My words', cards: []});
    const split = line.indexOf('=');
    const front = line.slice(0,split).trim();
    const [back, explanation] = line.slice(split+1).split('|').map(s => s.trim());
    if (split < 1 || !plain(front) || !plain(back) || (explanation && !plain(explanation)))
      throw Error('Write each line as word = meaning. Add | followed by an example if you like.');
    const group = groups[groups.length-1];
    if (group.cards.some(c => c.front.toLowerCase() === front.toLowerCase() || c.back === back))
      throw Error('Use a different word and meaning on each line in a group.');
    group.cards.push({ front, back, ...(explanation ? {explanation} : {}) });
  }
  if (groups.length < 1 || groups.length > 5 || groups.some(g => g.cards.length < 2 || g.cards.length > 12))
    throw Error('Use one to five topics, each with 2–12 words.');
  const modules = groups.flatMap(({ title, cards }, i): ExpeditionModule[] => [
    { key: 'words-' + i, title, type: 'overview', config: {
      introduction: 'Read the words in context. Cover each meaning and try your own example.',
      sections: cards.map(c => ({ heading: c.front, body: c.back, example: c.explanation ?? 'Write a sentence that uses this term in context.' })),
    } },
    { key: 'recall-' + i, title: 'Recall · ' + title, type: 'flashcards', config: {cards} },
    { key: 'apply-' + i, title: 'Apply · ' + title, type: 'quiz', config: { questions: cards.map((c,j) => {
      const choices = [c, ...cards.filter(other => other !== c).slice(0,3)];
      const answer = (i+j+1) % choices.length;
      [choices[0], choices[answer]] = [choices[answer], choices[0]];
      return { prompt: short('Which term matches “' + c.back + '”?', 600),
        options: choices.map(v => v.front), answer, explanation: c.explanation ?? c.back };
    }) } },
  ]);
  return local('Vocabulary · ' + groups.map(g => g.title).join(' & '), 'Recognize and apply the words from your notes.', modules);
}
