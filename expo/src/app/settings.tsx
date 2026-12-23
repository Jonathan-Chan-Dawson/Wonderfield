import { Page, T, Button, c } from '@/ui';
import { api } from '@/worlds/generate';
import { router } from 'expo-router';
export default function Settings() {
  return (
    <Page>
      <T bold size={28}>
        Settings
      </T>
      <T>Demo source · {api ? 'FastAPI' : 'Bundled sample'}</T>
      <T color={c.muted}>
        Progress stays in this browser. Native sessions are temporary. Manage
        saved worlds in your library.
      </T>
      <Button label="Manage worlds" on={() => router.navigate('/library')} />
    </Page>
  );
}
