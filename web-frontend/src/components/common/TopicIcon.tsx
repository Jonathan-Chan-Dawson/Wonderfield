import { Atom, Brain, Camera, Code2, Coins, Cpu, Globe, Leaf, Mic, Music, Palette, Rocket, type LucideIcon } from 'lucide-react';
import type { TopicIconName } from '../../data/discover';

const MAP: Record<TopicIconName, LucideIcon> = { code: Code2, brain: Brain, cpu: Cpu, rocket: Rocket, globe: Globe, leaf: Leaf, music: Music, camera: Camera, coins: Coins, mic: Mic, atom: Atom, palette: Palette };
export default function TopicIcon({ name, size = 24 }: { name: TopicIconName; size?: number }) {
  const I = MAP[name];
  return <I size={size} strokeWidth={2} />;
}
