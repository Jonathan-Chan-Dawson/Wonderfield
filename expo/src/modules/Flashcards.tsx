import { useState } from 'react';
import { rate } from '@/worlds/model';
import { View } from 'react-native';
import { T, s, c, Button } from '@/ui';
import type { Props } from './types';
export function Flashcards({ module: m, p, save }: Props) {
  const [back, flip] = useState(false);
  if (m.type !== 'flashcards') return null;
  const { cards } = m.config,
    card = cards[p.index];
  function move(delta: number) {
    flip(false);
    save({ ...p, index: (p.index + delta + cards.length) % cards.length });
  }
  return (
    <>
      <T>
        Card {p.index + 1} / {cards.length} · {p.known.length} known ·{' '}
        {cards.length - p.known.length} to review
      </T>
      <View style={[s.panel, s.center, { minHeight: 220 }]}>
        <T bold color={c.mint}>
          {back ? 'ANSWER' : 'TERM'}
        </T>
        <T size={24}>{back ? card.back : card.front}</T>
        {back && card.explanation && <T>{card.explanation}</T>}
        <Button label="Flip card" on={() => flip(!back)} />
      </View>
      <View style={s.row}>
        <Button label="Previous" on={() => move(-1)} />
        {[false, true].map((known) => (
          <Button
            key={String(known)}
            primary={known}
            label={known ? 'Know it' : 'Review again'}
            on={() => {
              flip(false);
              save(rate(p, p.index, known, cards.length));
            }}
          />
        ))}
        <Button label="Next" on={() => move(1)} />
      </View>
    </>
  );
}
