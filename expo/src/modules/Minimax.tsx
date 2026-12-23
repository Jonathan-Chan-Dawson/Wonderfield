/** A two-ply sandbox. Experiment state stays local, earned completion survives a reset. */
import { useState } from 'react';
import { View, Pressable } from 'react-native';
import { T, c, s, Button } from '@/ui';
import { evaluateMoves } from '@/worlds/model';
import type { Props } from './types';
export function Minimax({ module: m, p, save }: Props) {
  const [edited, set] = useState<number[]>();
  const [pick, choose] = useState<number>();
  if (m.type !== 'minimax') return null;
  const scores = edited ?? m.config.scores;
  const { left, right, best } = evaluateMoves(scores);
  const solved = pick !== undefined;
  const correct = solved && [left, right][pick] === best;
  function predict(i: number) {
    choose(i);
    if ([left, right][i] === best && !p.done) save({ ...p, done: true });
  }
  return (
    <View style={s.panel}>
      <T>
        Pick the branch with the highest guaranteed score. Your opponent will
        take the lower number on your branch.
      </T>
      <View style={s.center}>
        <T color={c.iris} bold>
          MAX • {solved ? best : '?'}
        </T>
      </View>
      <View style={s.row}>
        {['Left', 'Right'].map((side, i) => (
          <View key={side} style={{ flex: 1, gap: 10 }}>
            <Button label={side} primary={pick === i} on={() => predict(i)} />
            <T size={14} color={c.sky} style={{ textAlign: 'center' }}>
              MIN • {solved ? [left, right][i] : '?'}
            </T>
            {scores.slice(i * 2, i * 2 + 2).map((value, j) => (
              <View
                key={j}
                style={[
                  s.row,
                  {
                    backgroundColor: c.bg,
                    borderRadius: 12,
                    justifyContent: 'space-between',
                    gap: 0,
                  },
                ]}
              >
                {[-1, 1].map((delta) => (
                  <Pressable
                    key={delta}
                    accessibilityRole="button"
                    accessibilityLabel={`${delta === 1 ? 'Increase' : 'Decrease'} ${side} score ${j + 1}`}
                    disabled={Math.abs(value + delta) > 9}
                    onPress={() => {
                      set(
                        scores.map((n, k) => (k === 2 * i + j ? n + delta : n)),
                      );
                      choose(undefined);
                    }}
                    style={{
                      paddingVertical: 10,
                      alignItems: 'center',
                      width: '33%',
                    }}
                  >
                    <T
                      size={19}
                      color={Math.abs(value + delta) > 9 ? c.line : c.iris}
                    >
                      {delta === 1 ? '+' : '−'}
                    </T>
                  </Pressable>
                ))}
                <View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    width: '34%',
                    left: '33%',
                    alignItems: 'center',
                  }}
                >
                  <T
                    bold
                    color={
                      solved && value === [left, right][i] ? c.mint : c.ink
                    }
                  >
                    {value}
                  </T>
                </View>
              </View>
            ))}
          </View>
        ))}
      </View>
      <T
        accessibilityLiveRegion="polite"
        color={solved ? (correct ? c.mint : c.gold) : c.muted}
      >
        {solved
          ? `${correct ? 'Correct!' : 'Try again.'} MIN can force ${left} on the left and ${right} on the right. ${left === right ? 'Either move works.' : 'MAX takes ' + best + '.'}`
          : 'Change a score with + or −, then predict again.'}
      </T>
      <Button
        label="Reset scores"
        on={() => {
          set(undefined);
          choose(undefined);
        }}
      />
    </View>
  );
}
