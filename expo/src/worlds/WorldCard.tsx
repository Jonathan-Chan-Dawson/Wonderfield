import { View, TextInput } from 'react-native';
import { router } from 'expo-router';
import { useState } from 'react';
import type { World } from './model';
import { useWorlds } from './store';
import { T, Button, s, c } from '@/ui';
export function WorldCard({ w, edit = false }: { w: World; edit?: boolean }) {
  const { save, remove } = useWorlds();
  const [mode, set] = useState('');
  const [name, rename] = useState(w.data.title);
  const done = Object.values(w.progress).filter((p) => p.done).length;
  const count = w.data.modules.length;
  return (
    <View style={s.panel}>
      <T color={c.mint} bold size={12}>
        {w.data.difficulty.toUpperCase()} /{' '}
        {w.data.modules.some((m) => m.type === 'minimax')
          ? 'MINIMAX'
          : 'STUDY MAP'}
      </T>
      <T bold size={22}>
        {w.data.title}
      </T>
      <T color={c.muted}>{w.data.description}</T>
      <View style={{ height: 5, backgroundColor: c.line, borderRadius: 4 }}>
        <View
          style={{
            height: 5,
            width: `${(done / count) * 100}%`,
            backgroundColor: c.mint,
            borderRadius: 4,
          }}
        />
      </View>
      <T size={13} color={c.muted}>
        {done} / {count} modules complete ·{' '}
        {new Date(w.updated).toLocaleString()}
      </T>
      {mode === 'rename' && (
        <TextInput
          accessibilityLabel="World name"
          maxLength={80}
          style={s.input}
          value={name}
          onChangeText={rename}
        />
      )}
      {mode === 'delete' && (
        <T color={c.gold}>Delete this world and all progress?</T>
      )}
      <View style={s.row}>
        {mode ? (
          <>
            <Button label="Cancel" on={() => set('')} />
            {mode === 'rename' ? (
              <Button
                label="Save"
                disabled={!name.trim()}
                on={() => {
                  save({ ...w, data: { ...w.data, title: name.trim() } });
                  set('');
                }}
              />
            ) : (
              <Button label="Confirm delete" on={() => remove(w.id)} />
            )}
          </>
        ) : (
          <>
            <Button
              primary
              label="Open world  →"
              on={() => {
                save(w);
                router.push({ pathname: '/worlds/[id]', params: { id: w.id } });
              }}
            />
            {edit && (
              <>
                <Button
                  label="Rename"
                  on={() => {
                    rename(w.data.title);
                    set('rename');
                  }}
                />
                <Button label="Delete" on={() => set('delete')} />
              </>
            )}
          </>
        )}
      </View>
    </View>
  );
}
