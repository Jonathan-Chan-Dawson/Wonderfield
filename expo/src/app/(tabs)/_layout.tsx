import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View } from 'react-native';
import { c } from '@/ui';
import { Icon } from '@/ui/Icon';
const tabs = {
  index: 'Home',
  library: 'Worlds',
  create: 'Create',
  study: 'Study',
  settings: 'Settings',
} as const;
export default function Layout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.ink,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: {
          backgroundColor: c.panel,
          borderTopColor: c.line,
          height: 68 + bottom,
          paddingTop: 5,
          paddingBottom: bottom + 6,
        },
        tabBarLabelStyle: { fontWeight: '700', fontSize: 11 },
      }}
    >
      {(Object.keys(tabs) as (keyof typeof tabs)[]).map((name) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: tabs[name],
            tabBarLabel: tabs[name],
            tabBarShowLabel: true,
            tabBarIcon: ({ focused }) => (
              <View
                style={{
                  backgroundColor: focused
                    ? c.lime
                    : name === 'create'
                      ? c.ink
                      : 'transparent',
                  paddingHorizontal: 10,
                  paddingVertical: 3,
                  borderRadius: 15,
                }}
              >
                <Icon
                  name={name}
                  color={
                    name === 'create' && !focused
                      ? c.bg
                      : focused
                        ? c.ink
                        : c.muted
                  }
                />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
