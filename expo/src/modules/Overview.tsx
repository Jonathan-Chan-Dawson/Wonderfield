import { View } from 'react-native';
import { T, s, c, Button } from '@/ui';
import type { Props } from './types';
export function Overview({ module: m, p, save }: Props) {
  if (m.type !== 'overview') return null;
  return (
    <>
      <T size={19}>{m.config.introduction}</T>
      {m.config.sections.map((section, i) => (
        <View key={i} style={s.panel}>
          <T bold size={20}>
            {section.heading}
          </T>
          <T>{section.body}</T>
          <T
            selectable
            style={[s.input, { fontFamily: 'monospace' }]}
            color={c.mint}
          >
            {section.example}
          </T>
        </View>
      ))}
      <Button
        primary
        label={p.done ? 'Completed ✓' : 'Mark complete'}
        disabled={p.done}
        on={() => save({ ...p, done: true })}
      />
    </>
  );
}
