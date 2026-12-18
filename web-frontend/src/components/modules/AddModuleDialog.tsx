import { useEffect, useState } from 'react';
import type { LearningModule } from '../../types';
import Button from '../common/Button';
import Modal from '../common/Modal';

interface Props { parent: LearningModule | null; onClose: () => void; onAdd: (title: string, description: string) => void }
const field = 'w-full rounded-xl border border-ink-300/60 bg-white px-4 py-2.5 outline-none focus:border-brand';

export default function AddModuleDialog({ parent, onClose, onAdd }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [touched, setTouched] = useState(false);
  useEffect(() => { if (parent) { setTitle(''); setDescription(''); setTouched(false); } }, [parent]);

  const submit = () => { setTouched(true); if (!title.trim()) return; onAdd(title.trim(), description.trim()); onClose(); };
  return (
    <Modal open={!!parent} onClose={onClose} title="Add a connected module">
      <p className="mb-4 text-sm text-ink-700">The new module will connect to <strong>{parent?.title}</strong>, which becomes its prerequisite.</p>
      <div className="space-y-4">
        <label className="block"><span className="mb-1.5 block text-sm font-semibold">Title</span>
          <input autoFocus className={field} value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} placeholder="e.g. Error handling" />
          {touched && !title.trim() && <span className="mt-1 block text-sm text-coral">Give the module a title.</span>}</label>
        <label className="block"><span className="mb-1.5 block text-sm font-semibold">Description (optional)</span>
          <textarea className={field} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
        <div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={submit}>Add module</Button></div>
      </div>
    </Modal>
  );
}
