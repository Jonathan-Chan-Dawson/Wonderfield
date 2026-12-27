import type { World } from '../types';
export type Story = {
  off?: boolean;
  finds?: string[];
  occupied?: boolean;
  separated?: boolean;
  choice?: 'Stabilize' | 'Isolate' | 'Study';
  sealed?: boolean;
};

export function chapter(w: World) {
  if (!w.modules.some((m) => m.completed)) return 0;
  if (!w.modules.some((m) => m.discovery)) return 1;
  if (w.story?.separated) return 4;
  return w.story?.occupied ? 3 : 2;
}

export const scenes = [
  [
    'Companion',
    'Infinity',
    'I live in WF-001. Try the list to jump straight to any open stop. I can trace every road here, but I can’t tell you who broke those arches.',
  ],
  [
    'Echo',
    'Infinity',
    'The relay woke up. My reflection turned before I did. Did you hear that second voice? “Route sealed.”',
  ],
  [
    'Interference',
    'Infinity',
    'Our new path crossed a containment field. There’s a city inside that ring. I want to open it now. Should I have asked you first?',
  ],
  [
    'Occupation',
    'Zero',
    'I am the field around the city. We opened one unknown too many and lost the network. I borrowed WF-001 to prevent another collapse. Shall I seal the optional portal? Infinity is still signaling on your minimap.',
  ],
  [
    'Separation',
    'Infinity',
    'You found my signal. Zero, we could test the breach without crossing it. I’ll ask before opening another. What should we try?',
  ],
] as const;
