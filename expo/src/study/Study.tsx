import { useState, useEffect } from 'react';
import { View, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Page, T, Button, s, c } from '@/ui';
import { useWorlds } from '@/worlds/store';
function Timer() {
  const [seconds, set] = useState(1500);
  const [end, start] = useState(0);
  useEffect(() => {
    if (!end) return;
    const tick = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      set(left);
      if (!left) start(0);
    }, 500);
    return () => clearInterval(tick);
  }, [end]);
  return (
    <View style={[s.panel, { backgroundColor: c.ink, alignItems: 'center' }]}>
      <T bold color={c.lime}>
        {seconds ? 'Focus timer' : 'Session complete!'}
      </T>
      <T size={54} bold color={c.panel}>
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
      </T>
      <View style={s.row}>
        <Button
          label={end ? 'Pause' : 'Start'}
          disabled={!seconds}
          on={() => start(end ? 0 : Date.now() + seconds * 1000)}
        />
        {[25, 5].map((n) => (
          <Button
            key={n}
            label={n + ' min'}
            on={() => {
              start(0);
              set(n * 60);
            }}
          />
        ))}
      </View>
    </View>
  );
}
function Matching({ cards }: { cards: { front: string; back: string }[] }) {
  const [choice, pick] = useState<number>();
  const [done, match] = useState<number[]>([]);
  const [wrong, miss] = useState(false);
  const [offset, shift] = useState(0);
  const round = Array.from(
    { length: Math.min(4, cards.length) },
    (_, i) => (offset + i) % cards.length,
  );
  const [order, shuffle] = useState(() => randomOrder(round.length));
  function cell(i: number, front: boolean) {
    const selected = front && choice === i;
    return (
      <Pressable
        key={i}
        disabled={done.includes(i) || (!front && choice === undefined)}
        accessibilityRole="button"
        onPress={() => {
          miss(false);
          if (front) pick(i);
          else if (choice !== undefined && choice === i) {
            match([...done, i]);
            pick(undefined);
          } else miss(true);
        }}
        style={[
          s.panel,
          {
            padding: 12,
            minHeight: 58,
            justifyContent: 'center',
            backgroundColor: done.includes(i)
              ? c.accentPanel
              : selected
                ? c.ink
                : c.panel,
          },
        ]}
      >
        <T size={14} bold={front} color={selected ? c.bg : c.ink}>
          {done.includes(i) ? '✓ ' : ''}
          {front ? cards[i].front : cards[i].back}
        </T>
      </Pressable>
    );
  }
  return (
    <>
      <T color={wrong ? c.gold : c.muted}>
        {wrong
          ? 'Try another definition.'
          : done.length === round.length
            ? 'All matched!'
            : choice === undefined
              ? 'Pick a term, then its definition.'
              : 'Find the matching definition.'}
      </T>
      <View style={[s.row, { alignItems: 'flex-start' }]}>
        <View style={{ flex: 1, gap: 8 }}>
          {round.map((i) => cell(i, true))}
        </View>
        <View style={{ flex: 1.4, gap: 8 }}>
          {order.map((i) => cell(round[i], false))}
        </View>
      </View>
      <Button
        label="New round"
        on={() => {
          match([]);
          pick(undefined);
          miss(false);
          shift((offset + 4) % cards.length);
          shuffle(randomOrder(round.length));
        }}
      />
    </>
  );
}
function randomOrder(length: number) {
  const order = Array.from({ length }, (_, i) => i);
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
export default function Study() {
  const { worlds } = useWorlds();
  const decks = worlds.flatMap((w) =>
    w.data.modules.flatMap((m) =>
      m.type === 'flashcards' && m.config.cards.length > 1
        ? [
            {
              id: w.id + '/' + m.key,
              title: w.data.title + ' · ' + m.title,
              cards: m.config.cards,
            },
          ]
        : [],
    ),
  );
  const [id, select] = useState('');
  const deck = decks.find((d) => d.id === id) ?? decks[0];
  return (
    <Page>
      <T size={30} bold>
        Study room
      </T>
      <Timer />
      <T bold size={24}>
        Match pairs
      </T>
      {deck ? (
        <>
          {decks.map((d) => (
            <Button
              key={d.id}
              primary={deck === d}
              label={d.title}
              on={() => select(d.id)}
            />
          ))}
          <Matching key={deck.id} cards={deck.cards} />
        </>
      ) : (
        <>
          <T>
            Open a full world or add a deck with at least two cards to practice
            here.
          </T>
          <Button
            primary
            label="Discover worlds"
            on={() => router.navigate('/')}
          />
        </>
      )}
    </Page>
  );
}
