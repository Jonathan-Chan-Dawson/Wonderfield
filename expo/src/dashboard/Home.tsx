import { View, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Byte, Page, T, c, s, Button } from '@/ui';
import { Icon } from '@/ui/Icon';
import { Landscape } from './Landscape';
import { useWorlds } from '@/worlds/store';
import { preview } from '@/worlds/generate';
import { create, type World } from '@/worlds/model';
const topics = [
  ['Minimax in Python', 'minimax', c.coral],
  ['Python Fundamentals', 'code', c.lime],
  ['The Secrets of Space', 'space', c.amber],
  ['Machine Learning', 'study', '#B8DAD4'],
  ['Human Psychology', 'star', '#F4BDAD'],
  ['How the Internet Works', 'library', '#CCD8AF'],
] as const;
export default function Home() {
  const { worlds, save } = useWorlds();
  const recent = worlds[0];
  const dates = worlds.flatMap((w) =>
    w.data.modules.flatMap((m) =>
      w.earned?.[m.key]
        ? [w.earned[m.key]]
        : w.progress[m.key].done
          ? [w.updated]
          : [],
    ),
  );
  const daily = dates.some(
    (at) => new Date(at).toDateString() === new Date().toDateString(),
  );
  function open(w: World) {
    save(w);
    router.push({ pathname: '/worlds/[id]', params: { id: w.id } });
  }
  function explore(title: string) {
    open(
      worlds.find((w) => w.prompt === title) ??
        create(preview(title, 'full')!, title),
    );
  }
  return (
    <Page>
      <View style={s.row}>
        <View style={{ backgroundColor: c.lime, borderRadius: 13, padding: 7 }}>
          <Icon name="library" />
        </View>
        <T bold size={24}>
          Wonderfield
        </T>
        <View style={{ flex: 1 }} />
        <Icon name="star" color="#AA571E" />
        <T bold size={14}>
          {dates.length * 25} XP
        </T>
      </View>
      <View
        style={{
          backgroundColor: c.ink,
          borderRadius: 26,
          overflow: 'hidden',
          minHeight: 208,
          padding: 21,
          gap: 10,
          justifyContent: 'center',
        }}
      >
        <View style={StyleSheet.absoluteFill}>
          <Landscape />
        </View>
        <T bold color={c.lime} size={11} style={{ letterSpacing: 2 }}>
          {recent ? 'KEEP EXPLORING' : 'YOUR FIRST WORLD'}
        </T>
        <T
          bold
          size={30}
          numberOfLines={2}
          color={c.bg}
          style={{ width: '65%', lineHeight: 33 }}
        >
          {recent?.data.title ?? 'Where to\nnext?'}
        </T>
        <Pressable
          accessibilityRole="button"
          onPress={() => (recent ? open(recent) : router.navigate('/create'))}
          style={{
            alignSelf: 'flex-start',
            backgroundColor: c.lime,
            borderRadius: 24,
            paddingHorizontal: 16,
            paddingVertical: 13,
            marginTop: 5,
          }}
        >
          <T bold size={14}>
            {recent ? 'Resume map' : 'Create a world'} →
          </T>
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          const w = worlds.find((item) =>
            item.data.modules.some(
              (m) => !item.earned?.[m.key] && !item.progress[m.key].done,
            ),
          );
          const next = w?.data.modules.find(
            (m) => !w.earned?.[m.key] && !w.progress[m.key].done,
          );
          if (w && next)
            router.push({
              pathname: '/worlds/[id]/modules/[mid]',
              params: { id: w.id, mid: next.key },
            });
          else if (!recent) explore(topics[0][0]);
          else router.navigate('/create');
        }}
        style={[s.panel, s.row, { padding: 15, gap: 14 }]}
      >
        <View
          style={{
            width: 48,
            height: 48,
            alignItems: 'center',
            justifyContent: 'center',
            transform: [{ scale: 0.65 }],
          }}
        >
          <Byte />
        </View>
        <View style={{ flex: 1 }}>
          <T bold size={17}>
            BYTE&apos;s daily quest
          </T>
          <T size={13} color={c.muted}>
            {daily ? 'Complete! Come back tomorrow.' : 'Finish one new module'}
          </T>
        </View>
        <T bold size={13}>
          {daily ? '✓' : '+25 XP'}
        </T>
      </Pressable>
      <View style={{ gap: 13 }}>
        <T bold size={25}>
          Discover worlds
        </T>
        <View style={[s.row, { alignItems: 'stretch' }]}>
          {topics.map(([title, icon, color]) => (
            <Pressable
              key={title}
              accessibilityRole="button"
              onPress={() => explore(title)}
              style={({ pressed }) => [
                s.panel,
                {
                  width: '48%',
                  flexGrow: 1,
                  padding: 15,
                  gap: 10,
                  opacity: pressed ? 0.65 : 1,
                },
              ]}
            >
              <View style={s.row}>
                <View
                  style={{
                    backgroundColor: color,
                    padding: 10,
                    borderRadius: 14,
                  }}
                >
                  <Icon name={icon} size={24} />
                </View>
                <T size={20} style={{ marginLeft: 'auto' }}>
                  ↗
                </T>
              </View>
              <T bold size={17}>
                {title}
              </T>
              <T color={c.muted} size={13}>
                5 modules
              </T>
            </Pressable>
          ))}
        </View>
      </View>
      <Button
        label={'My worlds  ·  ' + worlds.length}
        on={() => router.navigate('/library')}
      />
    </Page>
  );
}
