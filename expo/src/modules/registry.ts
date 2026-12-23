/** Add trusted activity renderers here. Keep config schemas paired with the server. */
import { Minimax } from './Minimax';
import { c } from '@/ui/theme';
import {
  type Activity,
  overview,
  flashcards,
  quiz,
  minimax,
} from '@/worlds/model';
import type { Props } from './types';
import { Overview } from './Overview';
import { Flashcards } from './Flashcards';
import { Quiz } from './Quiz';
export const registry = {
  minimax: {
    name: 'Simulation',
    icon: '\u2442',
    color: c.sky,
    description: 'Predict the best move',
    schema: minimax,
    render: Minimax,
    completion: 'Find an optimal move',
    defaults: { scores: [8, 2, 4, 6] },
  },
  overview: {
    name: 'Overview',
    icon: '≡',
    color: c.iris,
    description: 'Explore a worked example',
    schema: overview,
    render: Overview,
    completion: 'Manual',
    defaults: {
      introduction: 'Start here',
      sections: [{ heading: 'Concept', body: 'Example', example: '1 + 1' }],
    },
  },
  flashcards: {
    name: 'Flashcards',
    icon: '▣',
    color: c.mint,
    description: 'Recall key terms',
    schema: flashcards,
    render: Flashcards,
    completion: 'All known',
    defaults: { cards: [{ front: 'Term', back: 'Definition' }] },
  },
  quiz: {
    name: 'Quiz',
    icon: '?',
    color: c.gold,
    description: 'Check your understanding',
    schema: quiz,
    render: Quiz,
    completion: 'Finish attempt',
    defaults: {
      questions: [
        {
          prompt: '1 + 1',
          options: ['1', '2'],
          answer: 1,
          explanation: 'Two units',
        },
      ],
    },
  },
} satisfies Record<
  Activity['type'],
  {
    name: string;
    icon: string;
    color: string;
    description: string;
    schema: { parse: (value: unknown) => unknown };
    render: (props: Props) => React.ReactNode;
    completion: string;
    defaults: unknown;
  }
>;
