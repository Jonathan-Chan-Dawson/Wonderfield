import { useState } from 'react';
import { score, blank } from '@/worlds/model';
import { View } from 'react-native';
import { T, s, c, Button } from '@/ui';
import type { Props } from './types';
export function Quiz({ module: m, p, save }: Props) {
  const [choice, pick] = useState<number>();
  if (m.type !== 'quiz') return null;
  const { questions } = m.config,
    q = questions[p.index],
    answer = p.answers[p.index],
    locked = answer !== undefined;
  return (
    <>
      <T color={c.gold}>
        {p.done ? 'Final score' : 'Score'} · {score(m.config, p)} /{' '}
        {questions.length}
      </T>
      {!p.done && (
        <View style={s.panel}>
          <T bold size={20}>
            {q.prompt}
          </T>
          {q.options.map((option, i) => (
            <Button
              key={i}
              label={((answer ?? choice) === i ? '●  ' : '○  ') + option}
              disabled={locked}
              primary={(answer ?? choice) === i}
              on={() => pick(i)}
            />
          ))}
          {locked ? (
            <>
              <T color={c.mint}>
                {answer === q.answer
                  ? 'Correct!'
                  : 'Correct answer · ' + q.options[q.answer]}
              </T>
              <T>{q.explanation}</T>
              <Button
                primary
                label={
                  p.index === questions.length - 1
                    ? 'Finish quiz'
                    : 'Next question'
                }
                on={() => {
                  pick(undefined);
                  save(
                    p.index === questions.length - 1
                      ? { ...p, done: true }
                      : { ...p, index: p.index + 1 },
                  );
                }}
              />
            </>
          ) : (
            <Button
              primary
              label="Submit answer"
              disabled={choice === undefined}
              on={() => {
                if (choice !== undefined)
                  save({ ...p, answers: [...p.answers, choice] });
              }}
            />
          )}
        </View>
      )}
      <Button
        label="Restart quiz"
        on={() => {
          pick(undefined);
          save(blank());
        }}
      />
    </>
  );
}
