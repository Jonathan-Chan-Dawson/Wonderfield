import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { useWorlds } from '@/worlds/store';
import { activity, expand } from '@/worlds/model';
import { Page, T, Button, Missing, c, s } from '@/ui';
import Canvas from '@/worlds/Canvas';
import bonus from '../../../../shared/bonus.json';
export default function WorldScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { worlds, save } = useWorlds();
  const w = worlds.find((x) => x.id === id);
  if (!w) return <Missing />;
  const canExpand =
    w.data.modules.some((m) => m.key === 'flow') &&
    w.data.modules.length < 20 &&
    w.data.connections.length < 60;
  const added = w.data.modules.some((m) => m.key === bonus.key);
  return (
    <Page canvas>
      <View style={{ paddingHorizontal: 18, gap: 8 }}>
        <T bold size={22}>
          {w.data.title}
        </T>
        <T color={c.muted} size={14}>
          {w.data.objective}
        </T>
      </View>
      <Canvas
        key={id + w.data.modules.length}
        w={w}
        save={save}
        open={(mid) =>
          router.push({
            pathname: '/worlds/[id]/modules/[mid]',
            params: { id, mid },
          })
        }
      />
      {canExpand && (
        <View style={[s.row, { padding: 14 }]}>
          <Button
            label={added ? 'Loop explorer added ✓' : '+ Expand demo · Loops'}
            disabled={added}
            on={() => save(expand(w, activity.parse(bonus), 'flow'))}
          />
        </View>
      )}
    </Page>
  );
}
