import { useState } from 'react';
import { View, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Page, T, Button, Byte, c, s } from '@/ui';
import { api, examples, generate, preview } from '@/worlds/generate';
import { useWorlds } from '@/worlds/store';
import { WorldCard } from '@/worlds/WorldCard';
import { registry } from '@/modules/registry';

export default function Create() {
  const { worlds, save } = useWorlds();
  const [prompt, set] = useState('');
  const [path, select] = useState<'full' | 'quick'>('full');
  const [busy, wait] = useState(false);
  const [error, fail] = useState('');
  const [focused, focus] = useState(false);
  const plan = preview(prompt, path);
  function change(value: string) {
    set(value);
    fail('');
  }
  async function submit() {
    if (!prompt.trim() || busy) return;
    wait(true);
    fail('');
    try {
      const w = await generate(prompt, path);
      save(w);
      router.push({ pathname: '/worlds/[id]', params: { id: w.id } });
    } catch {
      fail(
        'BYTE couldn’t build this map. Check the server or try a demo topic.',
      );
    } finally {
      wait(false);
    }
  }
  return (
    <Page>
      <View style={[s.row, { paddingTop: 12, gap: 20 }]}>
        <Byte />
        <View style={{ flex: 1, gap: 4 }}>
          <T size={12} bold color={c.mint} style={{ letterSpacing: 2 }}>
            BYTE / WORLD BUILDER
          </T>
          <T size={30} bold style={{ letterSpacing: -1 }}>
            What do you want to learn?
          </T>
        </View>
      </View>
      <View
        style={[
          s.panel,
          { borderColor: focused ? c.iris : c.accentBorder, gap: 16 },
        ]}
      >
        <TextInput
          accessibilityLabel="Learning goal"
          multiline
          editable={!busy}
          maxLength={600}
          style={[
            s.input,
            { minHeight: 92, padding: 14, textAlignVertical: 'top' },
          ]}
          placeholder="How does minimax choose a move?"
          placeholderTextColor={c.muted}
          onFocus={() => focus(true)}
          onBlur={() => focus(false)}
          onChangeText={change}
          value={prompt}
        />
        <View style={s.row}>
          {[
            ...examples,
            ...['Space', 'Machine learning', 'Psychology', 'Internet'].map(
              (prompt) => ({ id: prompt, prompt }),
            ),
          ].map((t) => (
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              key={t.id}
              onPress={() => change(t.prompt)}
              style={({ pressed }) => ({
                paddingHorizontal: 12,
                paddingVertical: 12,
                backgroundColor: pressed ? c.accentBorder : c.raised,
                borderRadius: 14,
              })}
            >
              <T size={14} color={c.iris} bold>
                ↗ {t.prompt}
              </T>
            </Pressable>
          ))}
        </View>
        <View style={{ height: 1, backgroundColor: c.line }} />
        <T size={14} bold>
          Choose your learning path
        </T>
        <View style={s.row}>
          {(['quick', 'full'] as const).map((key) => (
            <Pressable
              key={key}
              disabled={busy}
              accessibilityRole="radio"
              accessibilityState={{ checked: path === key }}
              onPress={() => {
                select(key);
                fail('');
              }}
              style={{
                flex: 1,
                padding: 13,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: path === key ? c.iris : c.line,
                backgroundColor: path === key ? c.accentPanel : c.bg,
                gap: 3,
              }}
            >
              <T bold size={15} color={path === key ? c.iris : c.ink}>
                {key === 'quick' ? 'Quick start' : 'Full path'}{' '}
                {path === key ? '✓' : ''}
              </T>
              <T size={13} color={c.muted}>
                {key === 'quick' ? '3 modules' : '5 modules'}
              </T>
            </Pressable>
          ))}
        </View>
        {plan && (
          <View style={{ gap: 10 }}>
            <T bold color={c.mint} size={13}>
              MAP PREVIEW / {plan.title}
            </T>
            <T color={c.muted} size={15}>
              {plan.objective}
            </T>
            {plan.modules.map((m, i) => {
              const item = registry[m.type];
              return (
                <View key={m.key} style={s.row}>
                  <T color={item.color} bold size={13}>
                    0{i + 1}
                  </T>
                  <T size={15} style={{ flex: 1 }}>
                    {m.title}
                  </T>
                  <T size={13} color={item.color}>
                    {item.name}
                  </T>
                </View>
              );
            })}
          </View>
        )}
        <T size={13} color={prompt.trim() && !plan ? c.gold : c.muted}>
          {prompt.trim() && !plan && !api
            ? 'This topic isn’t in the demo yet. Try Python or minimax.'
            : 'Sample paths · No live AI'}
        </T>
        {error && (
          <T accessibilityRole="alert" color={c.gold}>
            {error}
          </T>
        )}
        {busy && <ActivityIndicator color={c.mint} />}
        <Button
          primary
          disabled={busy || !prompt.trim() || (!plan && !api)}
          label={
            busy
              ? 'Building your map…'
              : error
                ? 'Try again'
                : 'Generate world    →'
          }
          on={submit}
        />
      </View>
      {!!worlds.length && (
        <>
          <T size={21} bold>
            Continue learning
          </T>
          <WorldCard w={worlds[0]} key={worlds[0].id} />
        </>
      )}
    </Page>
  );
}
