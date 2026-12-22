import { motion } from 'framer-motion';
import type { World } from '../../types';
import { statusOf } from '../../utils/world';
import ModuleMiniCard from '../modules/ModuleMiniCard';

/** A scrollable alternative to the map; the default view on small screens. */
export default function ModuleListView({ world, onSelect }: { world: World; onSelect: (id: string) => void }) {
  const regions = [...new Set(world.modules.filter((m) => m.kind !== 'root').map((m) => m.region))];
  return (
    <div className="h-full overflow-y-auto bg-ivory px-4 pb-28 pt-4">
      {regions.map((r, i) => {
        const mods = world.modules.filter((m) => m.region === r && m.kind !== 'root');
        const done = mods.filter((m) => m.completed).length;
        return (
          <motion.section key={r} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="mb-5 rounded-[28px] bg-white p-4 shadow-card">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold"><span className="h-3.5 w-3.5 rounded-full border border-forest/30" style={{ background: mods[0].color }} />{r}</h3>
              <span className="rounded-full bg-ivory-deep px-2.5 py-1 text-xs font-semibold">{done}/{mods.length}</span>
            </div>
            <div className="space-y-2">{mods.map((m) => <ModuleMiniCard key={m.id} module={m} status={statusOf(world, m)} onClick={() => onSelect(m.id)} />)}</div>
          </motion.section>
        );
      })}
      {world.modules.filter((m) => m.kind === 'root').map((m) => (
        <button key={m.id} onClick={() => onSelect(m.id)} className="w-full rounded-[28px] bg-forest p-5 text-left text-ivory shadow-card">
          <span className="block font-display text-lg font-bold text-lime">Final mastery</span>
          <span className="text-sm text-sage">Bring every concept together in one challenge.</span>
        </button>
      ))}
    </div>
  );
}
