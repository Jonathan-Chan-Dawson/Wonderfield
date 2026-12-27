import type { Move } from '../common/Thinking';
import { hintOnly, requestStudyAnswer, type Strategy } from '../services/expedition';
import { readGuide } from '../services/guide';
import { DiscoveryFollowup } from '../world/DiscoveryFollowup';

type Props = {
  question: string;
  answer: string;
  strategies?: readonly Strategy[];
  move?: Move;
};

/** Study and Discover share the same explicit retry. Only the visible excerpt travels with it. */
export default function ExplanationRetry({ question, answer, strategies, move }: Props) {
  return (
    <DiscoveryFollowup
      question={question}
      answer={answer}
      hint={hintOnly(question)}
      strategies={strategies}
      onRequest={async ({ prompt, context, strategy }, signal) => {
        const result = await requestStudyAnswer(prompt, signal, {
          guide: readGuide(),
          move: move ?? null,
          context,
          strategy,
        });
        return [result.answer, ...result.sections.flatMap((s) => [s.body, s.example])].join('\n\n');
      }}
    />
  );
}
