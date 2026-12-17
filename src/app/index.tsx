import { useState } from 'react';
import { View, TextInput } from 'react-native';
import { router } from 'expo-router';
import { Page, T, Button, Byte, c, s } from '@/ui';
import { generate } from '@/worlds/generate';
import { useWorlds } from '@/worlds/store';
import { WorldCard } from '@/worlds/WorldCard';
export default function Home() {
  const { worlds, save } = useWorlds();
  const [prompt, set] = useState('');
  const [busy, wait] = useState(false);
  const [error, fail] = useState('');
  async function submit() {
    if (!prompt.trim())
      return fail('Enter a question or pick a starting point.');
    wait(true);
    fail('');
    try {
      const w = await generate(prompt);
      save(w);
      router.push({ pathname: '/worlds/[id]', params: { id: w.id } });
    } catch {
      fail(
        'Couldn’t load a valid world. Check your demo server and try again.',
      );
    } finally {
      wait(false);
    }
  }
  return (
    <Page>
      <View style={[s.center, { paddingVertical: 18 }]}>
        <Byte />
        <T bold size={12} color={c.mint}>
          B Y T E / DEMO
        </T>
        <T size={32} bold style={{ letterSpacing: -1, textAlign: 'center' }}>
          Turn curiosity into discovery.
        </T>
        <T color={c.muted}>What would you like to explore?</T>
      </View>
      <View style={[s.panel, { borderColor: '#534979' }]}>
        <TextInput
          accessibilityLabel="Topic or question"
          style={[s.input, { minHeight: 100, textAlignVertical: 'top' }]}
          multiline
          maxLength={600}
          placeholder="Teach me Python from scratch…"
          placeholderTextColor={c.muted}
          value={prompt}
          onChangeText={set}
        />
        <View style={s.row}>
          <T color={c.muted} size={14} style={{ flexGrow: 1 }}>
            Beginner · 5 discoveries
          </T>
          <Button
            primary
            disabled={busy}
            label={
              busy ? 'Opening…' : error ? 'Try again' : 'Generate World  →'
            }
            on={submit}
          />
        </View>
        {error && (
          <T accessibilityRole="alert" color={c.gold}>
            {error}
          </T>
        )}
        <T size={14} color={c.muted}>
          Every prompt opens the curated Python Fundamentals demo. No live AI.
        </T>
      </View>
      <View style={s.row}>
        {['Learn Python', 'What is a variable?', 'Try a Python quiz'].map(
          (v) => (
            <Button key={v} label={v} on={() => set(v)} />
          ),
        )}
      </View>
      {!!worlds.length && (
        <>
          <T bold size={21}>
            Continue learning
          </T>
          {worlds.slice(0, 2).map((w) => (
            <WorldCard key={w.id} w={w} />
          ))}
        </>
      )}
    </Page>
  );
}
