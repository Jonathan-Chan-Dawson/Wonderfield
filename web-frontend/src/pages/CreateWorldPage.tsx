import InfinityBot from '../common/InfinityBot';
import { readGuide } from '../services/guide';
import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useCreateWorld } from '../hooks/useCreateWorld';
import { CATEGORIES, FEATURED, type TopicCard } from '../data/discover';
import Button from '../common/Button';
import DiscoveryCard from '../dashboard/DiscoveryCard';
import TopicIcon from '../common/TopicIcon';
import { useWorlds } from '../hooks/useWorlds';
import { reviewed } from '../services/reviewed';
import { providerAvailable, requestExpeditionResult, type ExpeditionPath, type ExpeditionResult } from '../services/expedition';
import { makeWorld, sourceLabel } from '../study/studyWorld';

const PLACEHOLDERS = ['Teach me Python from zero…', 'Explore the human brain…', 'Help me understand black holes…', 'Learn music theory…'];

export default function CreateWorldPage() {
  const { create, loading, creationError } = useCreateWorld();
  const [prompt, setPrompt] = useState('');
  const [error, setError] = useState('');
  const location = useLocation();
  useEffect(() => {
    if (typeof location.state?.bytePrompt === 'string') {
      setPrompt(location.state.bytePrompt);
      setError('');
    }
  }, [location]);
  const [cat, setCat] = useState(0);
  const [ph, setPh] = useState(0);

  useEffect(() => { const t = setInterval(() => setPh((p) => (p + 1) % PLACEHOLDERS.length), 2800); return () => clearInterval(t); }, []);

  const navigate = useNavigate();
  const { addWorld } = useWorlds();
  const [live, setLive] = useState<string | false>(false);
  const [mode, setMode] = useState<'ai'|'catalog'|'sample'>();
  const [path, setPath] = useState<ExpeditionPath>('full');
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  const [preview, setPreview] = useState<ExpeditionResult>();
  const source = mode ?? 'catalog';
  useEffect(() => {
    const health = new AbortController();
    const timer = setTimeout(()=>health.abort(), 4000);
    void providerAvailable(health.signal).then(ok=>{ if (!health.signal.aborted) { setLive(ok); } });
    return ()=>{ clearTimeout(timer); health.abort(); request.current?.abort(); };
  }, []);
  const submit = async () => {
    const question = prompt.trim();
    if (busy || loading || request.current || preview) return;
    if (question.length < 2) return setError('Enter a topic or a question.');
    setError('');
    if (source === 'sample') return create(question);
    if (source === 'catalog') {
      const match = reviewed(question,path);
      if (match) { setMode('catalog'); setPreview(match); }
      else setError(live ? 'Choose Live AI in Map source to generate a custom path.' : 'No starter path matches yet. Try one of the topics below or choose an editable outline.');
      return;
    }
    setMode('ai');
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    try {
      const result = await requestExpeditionResult(question,path,controller.signal,readGuide());
      if (!controller.signal.aborted) setPreview(result);
    } catch (err) {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Try again.');
    } finally {
      request.current = null;
      setBusy(false);
    }
  };
  const open = () => {
    if (!preview) return;
    const world = makeWorld(preview,prompt.trim());
    addWorld(world);
    navigate('/world/'+world.id);
  };
  const pick = (t: TopicCard) => { if (busy) return; setPreview(undefined); setPrompt(t.prompt); if (source!=='ai') setMode(reviewed(t.prompt,path) ? 'catalog' : 'sample'); setError(''); document.querySelector('main')?.scrollTo({top:0}); };

  return (
    <div className="mx-auto max-w-5xl px-4 pt-8 pb-32 md:px-10 md:py-12">

      {creationError && <p role="alert" className="my-3 text-coral-deep">{creationError}</p>}
      <section className="grain relative overflow-hidden rounded-[36px] bg-forest p-6 text-ivory md:p-10">
        <h1 className="relative text-4xl font-bold leading-tight md:text-6xl">What do you want to <span className="italic text-lime">learn</span>?</h1>
        <p className="relative mt-3 max-w-xl text-lg text-sage">{source==='ai' ? 'Generate a map with '+live+'. Your question and teaching preferences go to the provider.' : source==='catalog' ? 'Choose a starter topic or enter a question about one.' : 'Open a local template or an editable outline for any topic.'}</p>
        <div className="relative mt-4 flex flex-wrap gap-3 text-forest">
          <select aria-label="Map source" className="rounded-xl bg-ivory p-2" disabled={busy || !!preview || loading} value={source} onChange={e=>{setMode(e.target.value as typeof source);setError('')}}>
            {live && <option value="ai">Live AI · {live}</option>}
            <option value="catalog">Starter lessons</option><option value="sample">Editable outline</option>
          </select>
          {source!=='sample' && <select aria-label="Path length" className="rounded-xl bg-ivory p-2" disabled={busy || !!preview} value={path} onChange={e=>setPath(e.target.value as ExpeditionPath)}>
            <option value="full">Full · 5 stops</option><option value="quick">Quick · 3 stops</option>
          </select>}
        </div>
        <p className="relative mt-2 text-sm text-sage">{live ? (source==='ai' ? 'Preview before saving.' : 'Choose Live AI in Map source for a custom answer.') : 'Local mode · AI is offline.'}</p>

        <div className="relative mt-7 rounded-[28px] bg-ivory p-3 text-charcoal shadow-lift focus-within:ring-4 focus-within:ring-lime/60">
          <div className="relative">
            <textarea maxLength={600} disabled={busy || !!preview || loading} value={prompt} onChange={(e) => {setPrompt(e.target.value);setError('');}} rows={3} aria-label="Learning prompt"
              onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === 'Enter' && submit()}
              className="w-full resize-none rounded-2xl bg-transparent p-4 text-xl outline-none" />
            {!prompt && (
              <AnimatePresence mode="wait">
                <motion.span key={ph} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="pointer-events-none absolute left-4 top-4 text-xl text-ink-300">{PLACEHOLDERS[ph]}</motion.span>
              </AnimatePresence>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-1">
            {error && <span role="alert" className="font-medium text-coral-deep">{error}</span>}
            {preview ? <div className="w-full p-2">
              <p>{sourceLabel(preview.origin)}</p>
              <h2 className="text-2xl font-bold">{preview.expedition.title}</h2>
              <ol className="my-4 list-decimal pl-5">{preview.expedition.modules.map(m=><li key={m.key}>{m.title}</li>)}</ol>
              <Button onClick={open}>Open map</Button>
              <button className="ml-4" onClick={()=>setPreview(undefined)}>Edit question</button>
            </div> : busy ? <><span className="flex items-center gap-2" role="status"><InfinityBot mood="thinking" size={42}/>Building your map…</span><button onClick={()=>request.current?.abort()}>Cancel</button></> :
            <Button variant="coral" size="lg" disabled={loading} onClick={submit}><Sparkles size={18} /> {source==='ai'?'Generate with AI':source==='sample'?'Open outline':'Preview map'}</Button>}
          </div>
        </div>
      </section>

      <h2 className="mb-4 mt-12 text-2xl font-bold">Try a starter topic</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {FEATURED.map((t) => <DiscoveryCard key={t.prompt} topic={t} tall onPick={pick} />)}
      </div>

      <h2 className="mb-4 mt-12 text-2xl font-bold">More ideas for AI or editable outlines</h2>
      <div role="tablist" className="flex flex-wrap gap-2">
        {CATEGORIES.map((c, i) => (
          <button key={c.name} role="tab" aria-selected={cat === i} onClick={() => setCat(i)}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${cat === i ? 'bg-forest text-lime shadow-[0_3px_0_#0E2A21]' : 'bg-white hover:bg-sage-soft'}`}>{c.name}</button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={cat} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 flex flex-wrap gap-3">
          {CATEGORIES[cat].topics.map((t) => (
            <motion.button key={t.label} whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }} onClick={() => pick(t)} className="flex items-center gap-3 rounded-2xl bg-white py-3 pl-3 pr-5 text-left shadow-card hover:shadow-lift">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime text-forest"><TopicIcon name={t.icon} size={20} /></span><span className="font-semibold">{t.label}</span>
            </motion.button>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

