import { router, useLocalSearchParams } from 'expo-router';
import { useWorlds } from '@/worlds/store';
import { AddDeck } from '@/modules/AddDeck';
import { registry } from '@/modules/registry';
import { Page, T, Button, Missing, c } from '@/ui';
export default function Focus() {
  const { id, mid } = useLocalSearchParams<{ id: string; mid: string }>();
  const { worlds, save } = useWorlds();
  const w = worlds.find((x) => x.id === id),
    m = w?.data.modules.find((x) => x.key === mid);
  if (!w || !m) return <Missing />;
  const { render: Render, name, color, icon } = registry[m.type],
    p = w.progress[mid];
  return (
    <Page>
      <Button
        label="←  Back to world"
        on={() =>
          router.dismissTo({ pathname: '/worlds/[id]', params: { id } })
        }
      />
      <T color={color} bold>
        {icon} {name} · {p.done ? 'Complete' : 'In progress'}
      </T>
      <T size={29} bold>
        {m.title}
      </T>
      <T color={c.muted}>Goal · {w.data.objective}</T>
      <Render
        key={mid}
        module={m}
        p={p}
        save={(next) =>
          save({ ...w, progress: { ...w.progress, [mid]: next } })
        }
      />
      <AddDeck key={'deck-' + mid} w={w} source={mid} save={save} />
      {w.data.connections
        .filter((edge) => edge.source === mid)
        .map((edge) => (
          <Button
            key={edge.target}
            label={
              'Next \u00b7 ' +
              w.data.modules.find((node) => node.key === edge.target)?.title
            }
            on={() =>
              router.replace({
                pathname: '/worlds/[id]/modules/[mid]',
                params: { id, mid: edge.target },
              })
            }
          />
        ))}
    </Page>
  );
}
