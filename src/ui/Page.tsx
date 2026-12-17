import { View, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useWorlds } from '@/worlds/store';
import { c, s } from './theme';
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
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <View
        style={[
          s.row,
          { padding: 14, width: '100%', maxWidth: 1160, alignSelf: 'center' },
        ]}
      >
        <Pressable
          accessibilityRole="link"
          onPress={() => router.navigate('/')}
          style={{ marginRight: 'auto', paddingVertical: 9 }}
        >
          <T bold size={18}>
            <T size={21} color={c.iris}>
              ✦{' '}
            </T>
            Wonderfield
          </T>
        </Pressable>
        <Button label="My Worlds" on={() => router.navigate('/library')} />
        <Button label="Settings" on={() => router.navigate('/settings')} />
      </View>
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
            paddingBottom: 70,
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
