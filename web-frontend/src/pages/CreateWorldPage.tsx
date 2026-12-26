import { useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useCreateWorld } from '../hooks/useCreateWorld';
import { CATEGORIES, FEATURED, type TopicCard } from '../data/discover';
import Button from '../common/Button';
import DiscoveryCard from '../dashboard/DiscoveryCard';
import TopicIcon from '../common/TopicIcon';
import GeneratingOverlay from '../world/GeneratingOverlay';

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

  const submit = () => {
    if (prompt.trim().length < 3) return setError('Tell us what you’d like to learn — a few words is enough.');
    setError('');
    create(prompt.trim());
  };
  const pick = (t: TopicCard) => { setPrompt(t.prompt); setError(''); window.scrollTo?.({ top: 0 }); };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-10 md:py-12">
      {loading && <GeneratingOverlay />}
      {creationError && <p role="alert" className="my-3 text-coral-deep">{creationError}</p>}
      <section className="grain relative overflow-hidden rounded-[36px] bg-forest p-6 text-ivory md:p-10">
        <span className="animate-floaty absolute right-10 top-8 h-4 w-4 rounded-full bg-lime" /><span className="animate-floaty absolute bottom-16 right-1/3 h-3 w-3 rounded-full bg-coral [animation-delay:1.5s]" />
        <h1 className="relative text-4xl font-bold leading-tight md:text-6xl">What do you want to <span className="italic text-lime">learn</span>?</h1>
        <p className="relative mt-3 max-w-xl text-lg text-sage">Choose a topic, then open a module to start exploring. This demo uses local sample content.</p>

        <div className="relative mt-7 rounded-[28px] bg-ivory p-3 text-charcoal shadow-lift focus-within:ring-4 focus-within:ring-lime/60">
          <div className="relative">
            <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={3} aria-label="Learning prompt"
              onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === 'Enter' && submit()}
              className="w-full resize-none rounded-2xl bg-transparent p-4 text-xl outline-none" />
            {!prompt && (
              <AnimatePresence mode="wait">
                <motion.span key={ph} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="pointer-events-none absolute left-4 top-4 text-xl text-ink-300">{PLACEHOLDERS[ph]}</motion.span>
              </AnimatePresence>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-1">
            <span className="text-sm text-ink-500">{error ? <span className="font-medium text-coral-deep">{error}</span> : 'Press Ctrl/⌘ + Enter to generate'}</span>
            <motion.div whileHover={{ scale: 1.03 }}><Button variant="coral" size="lg" onClick={submit}><Sparkles size={18} /> Generate world</Button></motion.div>
          </div>
        </div>
      </section>

      <h2 className="mb-4 mt-12 text-2xl font-bold">Start with a popular journey</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {FEATURED.map((t) => <DiscoveryCard key={t.prompt} topic={t} tall onPick={pick} />)}
      </div>

      <h2 className="mb-4 mt-12 text-2xl font-bold">Explore by category</h2>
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
      <p className="mt-10 text-sm text-ink-500">Worlds are generated locally in your browser by a built-in mock. Five topics have hand-written curricula (Python, AI, the brain, space, the Internet); anything else gets a general outline you can edit.</p>
    </div>
  );
}

