import { Backdrop } from './Backdrop';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useWorlds } from '@/worlds/store';
import { c } from './theme';
import { Button, T } from './controls';
export function Page({
  children,
  canvas = false,
}: {
  children: ReactNode;
  canvas?: boolean;
}) {
  const { notice } = useWorlds();
  return (
    <SafeAreaView
      edges={canvas ? undefined : ['top', 'left', 'right']}
      style={{ flex: 1, backgroundColor: c.bg }}
    >
      {!canvas && <Backdrop />}
      {notice && (
        <T size={13} color={c.gold}>
          {notice}
        </T>
      )}
      {canvas ? (
        children
      ) : (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            width: '100%',
            alignSelf: 'center',
            maxWidth: 820,
            padding: 18,
            gap: 22,
            paddingBottom: 48,
          }}
        >
          {children}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
export function Missing() {
  return (
    <Page>
      <T size={26} bold>
        We couldn’t find that discovery.
      </T>
      <Button label="Return to library" on={() => router.replace('/library')} />
    </Page>
  );
}
