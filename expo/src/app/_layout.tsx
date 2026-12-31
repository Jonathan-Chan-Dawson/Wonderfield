import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider } from '@/worlds/store';
import { c } from '@/ui';
export default function Layout() {
  return (
    <Provider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: c.bg },
        }}
      />
    </Provider>
  );
}
