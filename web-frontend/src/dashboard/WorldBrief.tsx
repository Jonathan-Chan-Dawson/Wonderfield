import { useEffect, useRef, type ReactNode } from 'react';
import { ChevronDown, Map, PencilLine, Sparkles } from 'lucide-react';
import type { WorldSize } from '../map/generation/atlas';
import './worldBrief.css';
import type { Expedition } from '../services/expedition';

type Source = 'catalog' | 'ai' | 'sample';
type Props = {
  question: string;
  source: Source;
  choose: (s: Source) => void;
  size: WorldSize;
  setSize: (s: WorldSize) => void;
  single?: boolean;
  topics?: number;
  areaCounts?: Partial<Record<WorldSize, number>>;
  match?: Expedition;
  live?: string | false;
  off: boolean;
  edit: () => void;
  submit: () => void;
  cancel: () => void;
  recheck: () => void;
  busy: boolean;
  loading: boolean;
  error: string;
  notice: string;
  offline?: () => void;
  children: ReactNode;
};

export function WorldBrief({
  question,
  single,
  topics,
  source,
  choose,
  size,
  setSize,
  areaCounts,
  match,
  live,
  off,
  edit,
  submit,
  cancel,
  recheck,
  busy,
  loading,
  error,
  notice,
  offline,
  children,
}: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest('main')?.scrollTo({ top: 0 });
  }, []);
  const ai = source === 'ai';
  const outline = source === 'sample';
  const reviewed = source === 'catalog' && match;
  const locked = busy || loading;
  const areas = areaCounts?.[size] ?? 1;
  const count = single ? 1 : topics ? topics * 3 : size === 'small' ? 3 : 5;
  return (
    <section className="wf-panel wf-world-review p-5 sm:p-8">
      <p className="wf-label">{busy || notice || error ? 'World draft' : 'Local draft'}</p>
      <h1 className="text-3xl font-bold sm:text-5xl" tabIndex={-1} ref={heading}>
        Review world
      </h1>
      <div className="wf-plan-grid">
        <div>
          <div className="wf-row">
            <strong>{reviewed ? 'Your question' : 'Learning goal'}</strong>
            <button className="wf-link" onClick={edit} disabled={locked}>
              Edit question
            </button>
          </div>
          <p aria-live="polite" className="wf-goal">
            {question}
          </p>
          {reviewed && (
            <p className="mt-2">
              <strong>{reviewed.title}</strong> · {reviewed.objective}
            </p>
          )}
          <label className="wf-source">
            Source
            <select
              className="wf-input"
              value={source}
              disabled={locked}
              onChange={(e) => choose(e.target.value as Source)}
            >
              <option value="catalog">Reviewed starters</option>
              {!off && <option value="ai">Live AI</option>}
              <option value="sample">Editable outline</option>
            </select>
          </label>
          {!outline && !single && (
            <label className="wf-source">
              World size
              <select
                className="wf-input"
                value={size}
                disabled={locked}
                onChange={(e) => setSize(e.target.value as WorldSize)}
              >
                <option value="small">Small</option>
                <option value="standard">Standard</option>
                {areaCounts?.large === 4 && <option value="large">Large</option>}
                {areaCounts?.massive === 36 && <option value="massive">Massive</option>}
              </select>
            </label>
          )}
          <div className="wf-scope" role="status">
            {reviewed ? (
              <>
                <strong>
                  {reviewed.modules.length} reviewed activities · {areas}{' '}
                  {areas === 1 ? 'area' : 'connected areas'}
                </strong>
                <p>Start with {reviewed.modules[0].title}. Preview the route before saving. No AI request.</p>
              </>
            ) : ai ? (
              <>
                <strong>
                  Request {count} {single ? 'activity' : 'starting activities'} · {areas} {areas === 1 ? 'area' : 'connected areas'}
                </strong>
                {topics && <p>{topics} {topics === 1 ? 'topic' : 'topics'} with a worked lesson, cards and a quiz each.
                  {size !== 'small' && ' Overview connects the topics.'}</p>}
                <p>
                  {live
                    ? 'Review the starting path before saving. Other areas open as terrain, ready for your own discoveries.'
                    : live === false
                      ? 'Live AI is unavailable. Keep this question and check again.'
                      : 'Checking Live AI…'}
                </p>
              </>
            ) : outline ? (
              <p>Open and save an editable template on this device. No AI request.</p>
            ) : (
              <p>
                No reviewed match.{' '}
                {off ? 'Live AI is off in Settings.' : 'Choose Live AI for a custom route.'} You can also edit
                your question.
              </p>
            )}
          </div>
          {ai && !locked && (
            <details className="wf-advanced">
              <summary>
                World options <ChevronDown size={18} aria-hidden />
              </summary>
              {children}
            </details>
          )}
          {ai && live && (
            <p className="wf-muted mt-2">
              {live} receives your question and teaching choices. Credits may be used even if canceled.
            </p>
          )}
          {error && (
            <p role="alert" className="mt-3 text-[#833b26]">
              {error}
            </p>
          )}
          {notice && <p role="status">{notice}</p>}
          {ai && !locked && (error || live === false) && offline &&
            <button className="wf-link min-h-11" onClick={offline}>Preview an offline research exercise</button>}
          <div className="wf-actions mt-4">
            {busy ? (
              <>
                <span role="status">Waiting for {live}…</span>
                <button className="wf-link" onClick={cancel}>
                  Cancel
                </button>
              </>
            ) : ai && !live ? (
              <button
                className="wf-primary inline-flex min-h-12 items-center gap-2 rounded-xl bg-ink px-5 font-bold text-white"
                onClick={recheck}
                disabled={live === undefined}
              >
                Check again
              </button>
            ) : !ai && !outline && !reviewed ? (
              <button
                className="wf-primary inline-flex min-h-12 items-center gap-2 rounded-xl bg-ink px-5 font-bold text-white"
                onClick={edit}
              >
                Choose a starter
              </button>
            ) : (
              <button
                className="wf-primary inline-flex min-h-12 items-center gap-2 rounded-xl bg-ink px-5 font-bold text-white"
                onClick={submit}
                disabled={locked}
              >
                {ai ? (
                  <>
                    <Sparkles size={18} />
                    Generate with AI
                  </>
                ) : outline ? (
                  <>
                    <PencilLine size={18} />
                    Save and open outline
                  </>
                ) : (
                  <>
                    <Map size={18} />
                    Open reviewed preview
                  </>
                )}
              </button>
            )}
          </div>
        </div>
        <aside className="wf-create-guide">
          <div>
            <h2 className="wf-heading">
              {reviewed ? reviewed.title : outline ? 'A blank canvas' : 'Your starting point'}
            </h2>
            <p>
              {reviewed
                ? reviewed.description.split(/(?<=\.)\s/)[0]
                : outline
                  ? 'Build your own route at your pace.'
                  : 'Choose how much to explore. Your question stays editable until you save.'}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
