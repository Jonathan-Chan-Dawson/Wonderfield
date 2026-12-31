import FieldFinds from './living/FieldFinds';
import { cue } from '../audio';
import Atlas from './Atlas';
import ExpeditionRecord from './living/ExpeditionRecord';
import { useState } from 'react';
import type { World } from '../types';
import InfinityBot from '../common/InfinityBot';
import Sheet from '../study/Sheet';
import { useWorlds } from '../hooks/useWorlds';
import { chapter, scenes, type Story } from './story';
import { useZero } from '../map/ui/Missions';

export default function FieldGuide({
  world: w,
  travel,
  onDismiss,
}: {
  onDismiss?: () => void;
  world: World;
  travel: (id: string) => void;
}) {
  const [show, toggle] = useState(false);
  const [replay, read] = useState<number>();
  const { updateWorld } = useWorlds();
  const save = (data: Story) => updateWorld(w.id, (prev) => ({ ...prev, story: { ...prev.story, ...data } }));
  const {intensity} = useZero(w);
  const stage = intensity === 'Off' ? Math.min(1,chapter(w)) : chapter(w),
    index = Math.min(replay ?? stage,stage);
  const [name, speaker, caption] = scenes[index];
  const story = w.story ?? {};
  return (
    <>
      {!onDismiss && (
        <button
          className="field-trigger"
          onClick={() => {
            cue('signal');
            toggle(true);
          }}
          aria-label="Field guide"
        >
          <InfinityBot size={36} mood={stage ? 'surprised' : 'curious'} zero={!story.off && stage === 3} />
          {story.off || stage === 0 ? 'Field guide' : !w.event && stage > 0 ? 'Skywatch' : scenes[stage][0]}
        </button>
      )}
      {(show || onDismiss) && (
        <Sheet
          title="Field guide"
          close={() => {
            toggle(false);
            onDismiss?.();
            read(undefined);
          }}
        >
          <div className="space-y-4">
            <Atlas
              world={w}
              travel={(id) => {
                toggle(false);
                onDismiss?.();
                travel(id);
              }}
            />
            <div className="flex flex-wrap items-center gap-3">
              <b>WF-001 · Map story</b>
              <button className="verse-action" onClick={() => save({ off: !story.off })}>
                {story.off ? 'Enable lore' : 'Turn lore off'}
              </button>
            </div>
            {!story.off && (
              <>
                <article className="rounded-2xl bg-white p-4">
                  <div className="flex items-center gap-3">
                    <InfinityBot
                      mood={(['curious', 'surprised', 'thinking', 'determined', 'happy'] as const)[index]}
                      size={70}
                      zero={index === 3}
                    />
                    <strong>
                      {speaker} · {name}
                    </strong>
                  </div>
                  <p>{caption}</p>
                </article>
                <div className="flex flex-wrap gap-2">
                  {index === stage && stage === 2 && (
                    <button className="verse-action" onClick={() => save({ occupied: true })}>
                      Investigate relay
                    </button>
                  )}
                  {index === stage && stage === 3 && (
                    <>
                      <button className="verse-action" onClick={() => save({ sealed: !story.sealed })}>
                        {story.sealed ? 'Reopen optional portal' : 'Seal optional portal'}
                      </button>
                      <button className="verse-action" onClick={() => save({ separated: true })}>
                        Reroute signal
                      </button>
                    </>
                  )}
                  {index === stage && stage === 4 && (
                    <>
                      {(['Stabilize', 'Isolate', 'Study'] as const).map((choice) => (
                        <button
                          key={choice}
                          className="verse-action"
                          aria-pressed={story.choice === choice}
                          onClick={() => save({ choice, sealed: choice === 'Isolate' })}
                        >
                          {choice}
                        </button>
                      ))}
                      {story.choice && (
                        <p>
                          Zero ·{' '}
                          {story.choice === 'Study'
                            ? 'The instruments are recording. We can learn before deciding.'
                            : story.choice === 'Isolate'
                              ? 'The portal is closed. Your study paths are safe.'
                              : 'The ring is steady. A measured risk may be worth taking.'}
                        </p>
                      )}
                    </>
                  )}
                </div>
                <FieldFinds key={w.id} world={w} />
                <ExpeditionRecord key={w.id} />
                <details>
                  <summary className="cursor-pointer">Replay signals</summary>
                  {scenes.slice(0, stage + 1).map(([title], i) => (
                    <button
                      key={title}
                      className="verse-action m-1"
                      onClick={() => read(i === stage ? undefined : i)}
                    >
                      {title}
                    </button>
                  ))}
                </details>
              </>
            )}
            <button className="underline" onClick={() => { toggle(false); onDismiss?.(); }}>
              Back to map
            </button>
          </div>
        </Sheet>
      )}
    </>
  );
}
