import { useEffect, useState } from 'react';
import { Plus, Sparkles, Trash2, X } from 'lucide-react';
import type { LearningModule } from '../../types';
import { ai } from '../../services/ai';
import Button from '../common/Button';
import Modal from '../common/Modal';
import ConfirmDialog from '../common/ConfirmDialog';

interface Props { module: LearningModule | null; onClose: () => void; onSave: (patch: Partial<LearningModule>) => void; onDelete: () => void }

const field = 'w-full rounded-xl border border-ink-300/60 bg-white px-4 py-2.5 outline-none focus:border-brand';

export default function EditModuleDialog({ module, onClose, onSave, onDelete }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [objectives, setObjectives] = useState<string[]>([]);
  const [newObjective, setNewObjective] = useState('');
  const [instruction, setInstruction] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [terms, setTerms] = useState(module?.terms ?? []);

  useEffect(() => {
    if (!module) return;
    setTitle(module.title); setDescription(module.description); setObjectives(module.objectives);
    setTerms(module.terms); setNewObjective(''); setInstruction('');
  }, [module]);

  const addObjective = () => { if (newObjective.trim()) { setObjectives([...objectives, newObjective.trim()]); setNewObjective(''); } };
  const regenerate = async () => {
    if (!module) return;
    setBusy(true);
    const patch = await ai.regenerateModule({ ...module, title }, instruction);
    if (patch.description) setDescription(patch.description);
    if (patch.objectives) setObjectives(patch.objectives);
    if (patch.terms) setTerms(patch.terms);
    setBusy(false);
  };
  const save = () => { if (!title.trim()) return; onSave({ title: title.trim(), description: description.trim(), objectives, terms }); onClose(); };

  return (
    <>
      <Modal open={!!module} onClose={onClose} title="Edit module" wide>
        <div className="space-y-5">
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Title</span><input className={field} value={title} onChange={(e) => setTitle(e.target.value)} />
            {!title.trim() && <span className="mt-1 block text-sm text-coral">A module needs a title.</span>}</label>
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Description</span><textarea className={field} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
          <div>
            <span className="mb-1.5 block text-sm font-semibold">Learning objectives</span>
            <ul className="space-y-2">
              {objectives.map((o, i) => (
                <li key={i} className="flex items-center gap-2">
                  <input className={field} value={o} onChange={(e) => setObjectives(objectives.map((x, j) => (j === i ? e.target.value : x)))} />
                  <button onClick={() => setObjectives(objectives.filter((_, j) => j !== i))} aria-label="Remove objective" className="rounded-lg p-2 text-ink-500 hover:bg-coral/10 hover:text-coral"><X size={16} /></button>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex gap-2">
              <input className={field} placeholder="Add a learning objective" value={newObjective} onChange={(e) => setNewObjective(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addObjective()} />
              <Button variant="secondary" onClick={addObjective}><Plus size={16} /> Add</Button>
            </div>
          </div>
          <div className="rounded-2xl bg-brand-soft p-4">
            <p className="font-semibold text-brand-deep">Rewrite with a prompt</p>
            <p className="mb-3 text-sm text-ink-700">Tell Wonderfield how to change this module, e.g. “focus on real-world examples”. Review the result, then save.</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input className={field} placeholder="What should change?" value={instruction} onChange={(e) => setInstruction(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && regenerate()} />
              <Button onClick={regenerate} disabled={busy}><Sparkles size={16} /> {busy ? 'Working…' : 'Regenerate'}</Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-900/5 pt-5">
            <Button variant="ghost" className="text-coral hover:bg-coral/10" onClick={() => setConfirm(true)}><Trash2 size={16} /> Delete module</Button>
            <div className="flex gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save} disabled={!title.trim()}>Save changes</Button></div>
          </div>
        </div>
      </Modal>
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} title="Delete this module?" confirmLabel="Delete module"
        message={`“${module?.title ?? ''}” will be removed. Modules that depended on it will be reconnected to its prerequisites.`}
        onConfirm={() => { onDelete(); onClose(); }} />
    </>
  );
}
