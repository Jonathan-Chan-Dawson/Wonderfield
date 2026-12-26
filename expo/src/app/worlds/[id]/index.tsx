import { router, useLocalSearchParams } from 'expo-router';
import { useWorlds } from '@/worlds/store';
import { Page, Missing } from '@/ui';
import Canvas from '@/map/Canvas';
export default function WorldScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { worlds, save } = useWorlds();
  const w = worlds.find((item) => item.id === id);
  if (!w) return <Missing />;
  return (
    <Page canvas>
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
    </Page>
  );
}
