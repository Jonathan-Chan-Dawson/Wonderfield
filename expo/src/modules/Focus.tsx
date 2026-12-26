import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useWorlds } from '@/worlds/store';
import bonus from '../../shared/bonus.json';
import { activity, expand } from '@/worlds/model';
import { AddDeck } from '@/modules/AddDeck';
import { registry } from '@/modules/registry';
import { Page, T, Button, Missing, s, c } from '@/ui';
export default function Focus() {
  const { id, mid } = useLocalSearchParams<{ id: string; mid: string }>();
  const { worlds, save } = useWorlds();
  const w = worlds.find((x) => x.id === id),
    m = w?.data.modules.find((x) => x.key === mid);
  const [title, edit] = useState<string>();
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
      {mid === 'flow' &&
        w.data.modules.length < 20 &&
        w.data.connections.length < 60 &&
        !w.progress[bonus.key] && (
          <Button
            label="+ Expand demo · Loops"
            on={() => save(expand(w, activity.parse(bonus), 'flow'))}
          />
        )}
      {title === undefined ? (
        <Button label="Rename module" on={() => edit(m.title)} />
      ) : (
        <View style={s.panel}>
          <TextInput
            accessibilityLabel="Module title"
            maxLength={80}
            style={s.input}
            value={title}
            onChangeText={edit}
          />
          <View style={s.row}>
            <Button label="Cancel" on={() => edit(undefined)} />
            <Button
              label="Save"
              primary
              disabled={!title.trim()}
              on={() => {
                save({
                  ...w,
                  data: {
                    ...w.data,
                    modules: w.data.modules.map((item) =>
                      item.key === mid
                        ? { ...item, title: title.trim() }
                        : item,
                    ),
                  },
                });
                edit(undefined);
              }}
            />
          </View>
        </View>
      )}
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
