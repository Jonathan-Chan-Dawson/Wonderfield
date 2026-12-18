/** Future BYTE suggestions can prefill this form. Save only after learner approval. */
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { activity, expand, type World } from '@/worlds/model';
import { Button, c, s, T } from '@/ui';
export function AddDeck({
  w,
  source,
  save,
}: {
  w: World;
  source: string;
  save: (w: World) => void;
}) {
  const [open, show] = useState(false);
  const [front, ask] = useState(''),
    [back, answer] = useState('');
  const [cards, set] = useState<{ front: string; back: string }[]>([]);
  const valid = !!front.trim() && !!back.trim();
  if (w.data.modules.length >= 20 || w.data.connections.length >= 60)
    return <T color={c.muted}>This map is full.</T>;
  if (!open)
    return <Button label="+ Connect a flashcard deck" on={() => show(true)} />;
  function reset() {
    show(false);
    ask('');
    answer('');
    set([]);
  }
  function add() {
    const key = 'deck-' + Date.now().toString(36);
    const deck = activity.parse({
      type: 'flashcards',
      title:
        'My cards ' +
        (1 + w.data.modules.filter((m) => m.key.startsWith('deck-')).length),
      key,
      config: { cards: valid ? [...cards, { front, back }] : cards },
    });
    save(expand(w, deck, source));
    reset();
  }
  return (
    <View style={s.panel}>
      <T bold>Connect your own cards</T>
      <T color={c.muted} size={14}>
        This deck will branch from the current activity on your map.
      </T>
      {cards.map((card, i) => (
        <T key={i} size={14}>
          {i + 1}. {card.front}
        </T>
      ))}
      <TextInput
        accessibilityLabel="Question"
        placeholder="Question or term"
        value={front}
        onChangeText={ask}
        style={s.input}
        maxLength={600}
        placeholderTextColor={c.muted}
      />
      <TextInput
        accessibilityLabel="Answer"
        placeholder="Answer"
        value={back}
        onChangeText={answer}
        style={s.input}
        maxLength={600}
        placeholderTextColor={c.muted}
      />
      <View style={s.row}>
        <Button
          label="Another card"
          disabled={!valid || cards.length >= 29}
          on={() => {
            set([...cards, { front, back }]);
            ask('');
            answer('');
          }}
        />
        <Button
          label="Save deck"
          primary
          disabled={
            !valid && (!cards.length || !!front.trim() || !!back.trim())
          }
          on={add}
        />
        <Button label="Cancel" on={reset} />
      </View>
    </View>
  );
}
