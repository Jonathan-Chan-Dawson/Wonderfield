import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useWorlds } from '../hooks/useWorlds';
import type { World } from '../types';
import { parseExpedition } from '../services/expedition';
import { uid } from '../utils/format';
import { sourceLabel } from './studyWorld';
import Study from './Study';

export default function StudyPage({world}:{world:World}) {
  const { updateWorld } = useWorlds();
  useEffect(() => {
    const openedAt = new Date().toISOString();
    updateWorld(world.id, previous => ({ ...previous, lastOpenedAt:openedAt }));
  }, [world.id, updateWorld]);
  let payload;
  try { payload = parseExpedition(world.expedition?.expedition); }
  catch { return <p className="p-8">This path could not be verified. <Link to="/library">Back to my worlds</Link></p>; }
  function finish(key:string) {
    updateWorld(world.id, old => {
      const m = old.modules.find(m=>m.id===key);
      if (!m || m.completed) return old;
      const at = new Date().toISOString();
      return {...old, lastOpenedAt:at, modules:old.modules.map(x=>x===m ? {...m, completed:true}:x),
        history:[{id:uid('event'), moduleId:key, moduleTitle:m.title, type:'completed', detail:'Study path', xp:30, at},...old.history]};
    });
  }
  return <main className="lg-world lg-study-page">
    <section>
      <Link className="lg-link" to="/library">← My worlds</Link>
      <small>{sourceLabel(world.expedition!.origin)}</small>
      <h1>{world.title}</h1>
      <Study expedition={payload} done={world.modules.filter(m=>m.completed).map(m=>m.id)} onDone={finish} />
    </section>
  </main>;
}
