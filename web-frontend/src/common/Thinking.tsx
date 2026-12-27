import { useState } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import './thinking.css';

export const moves = [
  {
    id: 'like',
    group: 0,
    label: 'Explain X like Y',
    hint: 'Compare roles and find where the analogy breaks.',
  },
  {
    id: 'through',
    group: 0,
    label: 'Learn X through Y',
    hint: 'Start with a familiar action and apply it to your topic.',
  },
  {
    id: 'reverse',
    group: 0,
    label: 'Reverse Learning',
    hint: 'Start with the outcome of …',
  },
  {
    id: 'whatif',
    group: 1,
    label: 'What If',
    hint: 'What if …?',
  },
  {
    id: 'rule',
    group: 1,
    label: 'Change One Rule',
    hint: 'Change one rule of …',
  },
  {
    id: 'extreme',
    group: 1,
    label: 'Extreme Scenarios',
    hint: 'Push … to a limit',
  },
  {
    id: 'mistake',
    group: 2,
    label: 'Intentional Mistakes',
    hint: 'Spot a mistake in …',
  },
  {
    id: 'backward',
    group: 2,
    label: 'Work Backward',
    hint: 'Work backward from …',
  },
  {
    id: 'pattern',
    group: 2,
    label: 'Find the Pattern',
    hint: 'Find a pattern in …',
  },
  {
    id: 'claim',
    group: 2,
    label: 'Challenge My Claim',
    hint: 'Challenge my claim that …',
  },
  {
    id: 'connect',
    group: 3,
    label: 'Cross-Topic Connections',
    hint: 'Connect … with …',
  },
] as const;
export type Move = (typeof moves)[number]['id'];
export function detectMove(s: string): Move | undefined {
  const rules: [RegExp, Move][] = [
    [/\bthrough\b/i, 'through'],
    [/\bexplain .+ like\b/i, 'like'],
    [/\bwhat if\b/i, 'whatif'],
    [/work backwards?/i, 'backward'],
    [/reverse learning|start (?:at|with) the (?:end|result|outcome)/i, 'reverse'],
    [/intentional mistake|spot (?:a|the) (?:mistake|error)/i, 'mistake'],
    [/find (?:a|the) pattern/i, 'pattern'],
    [/challenge my claim/i, 'claim'],
    [/change one rule/i, 'rule'],
    [/extreme scenario|to (?:a|the) limit/i, 'extreme'],
    [/connect .+ (?:to|with) /i, 'connect'],
  ];
  return rules.find(([r]) => r.test(s))?.[1];
}
export function phrase(prompt: string, move: Move | undefined, comparison: string) {
  if (!comparison.trim()) return prompt;
  if (move === 'like') return 'Explain ' + prompt + ' like ' + comparison.trim();
  if (move === 'through') return 'Learn ' + prompt + ' through ' + comparison.trim();
  if (move === 'connect') return 'Connect ' + prompt + ' with ' + comparison.trim();
  return prompt;
}
export default function Thinking({
  value,
  onChange,
  comparison,
  setComparison,
  suggestions = ['like', 'whatif'],
}: {
  comparison: string;
  setComparison: (s: string) => void;
  value?: Move;
  onChange: (m?: Move) => void;
  suggestions?: Move[];
}) {
  const [open, toggle] = useState(false);
  const [groupIndex, setGroup] = useState(0);
  const active = moves.find((m) => m.id === value);
  function choice(m: (typeof moves)[number]) {
    return (
      <button
        type="button"
        key={m.id}
        aria-pressed={m === active}
        onClick={() => {
          setComparison('');
          onChange(m === active ? undefined : m.id);
          toggle(false);
        }}
      >
        {m.label}
      </button>
    );
  }
  return (
    <div className="thinking">
      <div className="thought-row">
        {!open && (active ? choice(active) : moves.filter((m) => suggestions.includes(m.id)).map(choice))}
        <button
          type="button"
          aria-expanded={open}
          onClick={(e) => {
            const row = e.currentTarget.closest('.thinking');
            if (!open) requestAnimationFrame(() => row?.scrollIntoView({ block: 'center' }));
            setGroup(active?.group ?? 0);
            toggle(!open);
          }}
        >
          <Sparkles size={15} /> Thinking menu <ChevronDown size={15} />
        </button>
      </div>
      {active && <p>{active.hint} · Select again to clear</p>}
      {active && ['like', 'through', 'connect'].includes(active.id) && (
        <label className="mt-2 block font-semibold">
          {active.id === 'connect' ? 'Second topic' : 'Familiar example'} (optional)
          <input
            className="mt-1 w-full rounded-xl border p-3 text-base font-normal"
            placeholder={active.id === 'connect' ? 'e.g. urban planning' : 'e.g. a busy café'}
            maxLength={120}
            value={comparison}
            onChange={(e) => setComparison(e.target.value)}
          />
        </label>
      )}
      {open && (
        <div className="thought-menu">
          {['Change the view', 'Change the problem', 'Test an idea', 'Connect elsewhere'].map((group, i) => (
            <section key={group}>
              <strong className="hidden min-[661px]:block">{group}</strong>
              <button
                className="thought-group"
                type="button"
                aria-expanded={groupIndex === i}
                onClick={() => setGroup(i === groupIndex ? -1 : i)}
              >
                {group}
                <ChevronDown size={16} />
              </button>
              <div data-open={groupIndex === i}>{moves.filter((m) => m.group === i).map(choice)}</div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
