import { useEffect, useRef, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { connectVisitor, forgetVisitor } from '../services/visitor.js';
import { useVisitor } from '../hooks/usePreferences';

export default function VisitorKey() {
  const active = useVisitor();
  const field = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => () => request.current?.abort(), []);
  return (
    <section aria-label="Personal xKiro key" className="rounded-xl border border-forest/20 bg-sage/30 p-3">
      <h3 className="flex items-center gap-2 font-bold"><KeyRound size={17} aria-hidden />Your xKiro key</h3>
      {active ? (
        <>
          <p role="status" className="mt-1 text-sm">Key set for this tab. Your first AI request checks the key. Refreshing clears it.</p>
          <button type="button" className="min-h-11 underline" onClick={() => { forgetVisitor(); setMessage('Key removed.'); }}>Disconnect xKiro</button>
        </>
      ) : (
        <form className="mt-2 grid gap-2" onSubmit={async e => {
          e.preventDefault();
          if (!field.current || request.current) return;
          const entry = field.current;
          const controller = new AbortController();
          request.current = controller;
          setBusy(true);
          setMessage('');
          const timer = setTimeout(() => controller.abort(), 15000);
          try {
            await connectVisitor(entry.value, controller.signal);
          } catch (error) {
            setMessage(error instanceof Error && /^(Paste just|Open the secure)/.test(error.message)
              ? error.message : 'Could not reach xKiro setup. Try again or use a starter world.');
          } finally {
            clearTimeout(timer);
            request.current = undefined;
            entry.value = '';
            setBusy(false);
          }
        }}>
          <p className="text-sm">Optional. Live requests send your key through Wonderfield to xKiro and may use credits. The key stays in this tab until you disconnect or refresh.</p>
          <input type="password" aria-label="xKiro API key" placeholder="Paste your xKiro API key" autoComplete="off"
            required maxLength={512} spellCheck={false} autoCapitalize="none" disabled={busy}
            ref={field} className="wf-input min-w-0 w-full" />
          <button type="submit" className="min-h-11 rounded-xl bg-forest px-3 font-bold text-white" disabled={busy}>
            {busy ? 'Checking service…' : 'Use for this tab'}
          </button>
          {message && <p className="text-sm" role="status">{message}</p>}
        </form>
      )}
    </section>
  );
}
