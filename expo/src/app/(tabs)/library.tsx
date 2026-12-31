import { router } from 'expo-router';
import { useWorlds } from '@/worlds/store';
import { WorldCard } from '@/worlds/WorldCard';
import { Page, T, Button } from '@/ui';
export default function Library() {
  const { worlds } = useWorlds();
  return (
    <Page>
      <T size={30} bold>
        My Worlds
      </T>
      {worlds.length ? (
        worlds.map((w) => <WorldCard key={w.id} w={w} edit />)
      ) : (
        <T>Your first world will appear here.</T>
      )}
      <Button label="Create a world" on={() => router.navigate('/create')} />
    </Page>
  );
}
