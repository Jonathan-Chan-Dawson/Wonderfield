import { useId } from 'react';

export type MapShadow = 'deep' | 'mist' | 'off';

export function MapShadowSetting({
  value, change,
}: {
  value: MapShadow;
  change: (next: MapShadow) => void;
}) {
  const hint = useId();
  return (
    <div className="wf-customize">
      <label className="wf-setting-row">
        Map shadows
        <select value={value} aria-describedby={hint}
          onChange={(event) => change(event.currentTarget.value as MapShadow)}>
          <option value="mist">Soft mist</option>
          <option value="deep">Deep shadow</option>
          <option value="off">Off</option>
        </select>
      </label>
      <p id={hint} className="text-sm text-ink-700">
        {value === 'off' ? 'Show the full landscape.' : value === 'mist'
          ? 'Keep distant terrain visible through a light haze.'
          : 'Keep distant terrain dark so paths stand out.'}
      </p>
    </div>
  );
}

/** Last layer in the existing luminance mask. White leaves lit paths unchanged. */
export function FrontierLight({ mode, extent }: {
  mode: MapShadow;
  extent: { x: number; y: number; width: number; height: number };
}) {
  return mode === 'mist' ? <rect {...extent} fill="white" opacity=".48" /> : null;
}
