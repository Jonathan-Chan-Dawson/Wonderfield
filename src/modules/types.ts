import type { Activity, Progress } from '@/worlds/model';
/** Renderers receive only the current activity and its progress writer. */
export type Props = {
  module: Activity;
  p: Progress;
  save: (p: Progress) => void;
};
