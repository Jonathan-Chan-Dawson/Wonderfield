import type { ExpeditionModule } from '../services/expedition';

export const volcanoExample = 'Grow a volcanic extension here and add a lesson about volcanoes.';

type Suggestion =
  | { status: 'ready'; scope: 'terrain' | 'both' }
  | { status: 'clarify' | 'unsupported'; reason: string };

// Match the entire request. Recognizing a place name or part of a compound
// instruction is not enough to suggest an edit. The host checks the frontier.
const create = /^(?:add|build|create|grow|make|place|raise) (?:(?:a|one) )?(?:small )?(?:volcanic (?:extension|shelf|ridge|outcrop|terrain|land)|volcano)\b/;
const extend = /^extend (?:the|this|my) (?:coast|shore|coastline|land) with (?:a )?(?:lava|volcanic (?:rock|land|terrain|shelf))\b/;
const location = /^ (?:here|nearby|at (?:the|this) (?:wonderseed|wonder beacon|beacon|frontier)|on (?:the|this) (?:coast|shore|edge))\b/;
const terrainOnly = /^(?:only|terrain only|(?:with )?no (?:lesson|branch)|without (?:a )?(?:lesson|branch))$/;
const lesson = /^(?:(?:add|include|create|make) )?(?:a )?(?:short )?(?:volcano |learning |study )?(?:branch|lesson|activity)$/;
const subject = /^(?:volcanoes|volcanos|volcanic land|how lava (?:builds|forms|creates) (?:new )?land)$/;

/** Local preview only. Never send a question, choose a coordinate or change a world. */
export function suggestIntent(question: string): Suggestion {
  const input = typeof question === 'string' ? question.trim() : '';
  if (!input) return { status: 'clarify', reason: 'What would you like to add here?' };
  if (input.length > 1200 || [...input].length > 600) return { status: 'unsupported', reason: 'Shorten the request to 600 characters.' };

  const text = input.toLowerCase().replace(/\s+/g, ' ').replace(/[.!?]+$/, '')
    .replace(/^(?:(?:can|could|would) you )?(?:please )?/, '');
  const action = create.exec(text) ?? extend.exec(text);
  if (!action) {
    if (/^(?:a )?(?:volcano|volcanoes|lava|volcanic (?:land|extension|terrain))$/.test(text))
      return { status: 'clarify', reason: 'Do you want to add volcanic land or ask about volcanoes?' };
    return { status: 'unsupported', reason: 'This preview can add volcanic land. Use Ask for a question.' };
  }

  const rest = text.slice(action[0].length).replace(location, '').trim().replace(/^[,;] */, '');
  if (!rest || terrainOnly.test(rest)) return { status: 'ready', scope: 'terrain' };

  // “Create a volcano lesson” asks for study alone. A second action must
  // explicitly join the lesson to the terrain request.
  const join = /^(?:and|with|plus|then) /.exec(rest);
  const extra = rest.slice(join?.[0].length ?? 0).replace(/^teach me (?:about )?/, 'lesson about ');
  const [activity, topic, ...more] = extra.split(/ (?:about|on) /);
  if (join && !more.length && lesson.test(activity) &&
      (topic === undefined || subject.test(topic))) {
    return { status: 'ready', scope: 'both' };
  }

  return { status: 'unsupported', reason: 'Try volcanic land alone or include a lesson on how lava builds land.' };
}

/** A fresh authored activity. The expansion patch assigns the saved stop ID. */
export function volcanoLesson(): Extract<ExpeditionModule, { type: 'overview' }> {
  return {
    key: 'volcano-formation',
    title: 'How lava builds new land',
    type: 'overview',
    config: {
      introduction: 'Lava cools into solid rock. When enough rock piles up above sea level, the coastline can grow.',
      sections: [{
        heading: 'Can a volcano grow without making new land above water?',
        body: 'Yes. A lava flow can raise the seafloor while the new rock stays underwater. Later flows may build on that rock.',
        example: 'A ledge starts 15 m underwater. Add 12 m of rock and it’s still 3 m below the surface. Add 5 m more and it rises 2 m above the water. Assume steady sea level and no erosion.',
      }],
    },
  };
}
