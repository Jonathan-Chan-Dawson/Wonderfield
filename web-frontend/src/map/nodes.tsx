import { memo } from 'react';
import { Handle, Position, BaseEdge, type EdgeProps, type NodeProps } from '@xyflow/react';
import { motion } from 'framer-motion';
import { BookOpen, Brain, Copy, GitFork, Check, Flag, Layers, Lock, Sparkles } from 'lucide-react';
import type { LearningModule, Status } from '../types';
import ProgressRing from '../common/ProgressRing';

export const SIZE = { root: 188, region: 116, lesson: 78, project: 88 } as const;

export interface OrbData { activity?: string; module: LearningModule; status: Status; pct: number; selected: boolean; fresh: boolean; [k: string]: unknown }
export interface HaloData { r: number; color: string; label: string; [k: string]: unknown }

const hidden = { opacity: 0, top: '50%', left: '50%', pointerEvents: 'none' as const };
const Handles = () => (<><Handle type="target" position={Position.Top} style={hidden} isConnectable={false} /><Handle type="source" position={Position.Top} style={hidden} isConnectable={false} /></>);

const Label = ({ text, dim }: { text: string; dim?: boolean }) => (
  <span className={`pointer-events-none absolute left-1/2 top-full mt-2.5 w-36 break-words rounded-lg bg-[#12382e] px-1 py-0.5 -translate-x-1/2 text-center font-sans text-[13px] font-semibold leading-tight ${dim ? 'text-sage/80' : 'text-ivory'}`}>{text}</span>
);

/** Entrance scale-in wrapper, plus a one-shot burst when a node has just unlocked. */
const Pop = ({ children, size, fresh, color }: { children: React.ReactNode; size: number; fresh?: boolean; color?: string }) => (
  <motion.div initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 14, stiffness: 180 }} style={{ width: size, height: size }} className="relative">
    {fresh && [0, 0.25].map((d) => (
      <motion.span key={d} className="pointer-events-none absolute inset-0 rounded-full border-4" style={{ borderColor: color }} initial={{ scale: 1, opacity: 0.9 }} animate={{ scale: 2.4, opacity: 0 }} transition={{ duration: 1.4, delay: d, ease: 'easeOut' }} />
    ))}
    {children}
  </motion.div>
);

export const RootNode = memo(({ data }: NodeProps) => {
  const d = data as OrbData;
  return (
    <Pop size={SIZE.root}>
      <div className={`relative grid h-full w-full place-items-center rounded-full transition-transform duration-300 ${d.selected ? 'scale-105' : 'hover:scale-105'}`}>
        <Handles />
        <div className="absolute -inset-6 rounded-full bg-lime/25 blur-2xl" />
        <div className="orbit-slow absolute -inset-3 rounded-full border-2 border-dashed border-lime/45" />
        <div className="absolute inset-2 rounded-full bg-lime shadow-glow" />
        <div className="absolute inset-0"><ProgressRing pct={d.pct} size={SIZE.root} stroke={8} color="#FF795D" track="rgba(23,61,50,.18)" /></div>
        <div className="relative px-8 text-center text-forest">
          <Sparkles size={20} className="mx-auto mb-1" />
          <p className="font-display text-[17px] font-bold leading-tight">{d.module.title}</p>
          <p className="mt-1 text-xs font-semibold opacity-70">{d.pct}% explored</p>
        </div>
        {d.selected && <span className="absolute -inset-2.5 rounded-full border-[3px] border-ivory" />}
      </div>
    </Pop>
  );
});

function Orb({ d, size, icon, shape }: { d: OrbData; size: number; icon: 'region' | 'lesson' | 'project'; shape: string }) {
  const { module: m, status, selected, pct, fresh } = d;
  const Icon = status === 'locked' ? Lock : status === 'completed' ? Check : d.activity === 'quiz' ? Brain : d.activity === 'flashcards' ? Copy : d.activity === 'minimax' ? GitFork : icon === 'region' ? Layers : icon === 'project' ? Flag : BookOpen;
  const bg = status === 'completed' ? m.color : status === 'current' ? (icon === 'region' ? '#F8F5EA' : '#0E2A21') : 'rgba(14,42,33,.55)';
  const iconColor = status === 'completed' ? '#173D32' : status === 'locked' ? '#6D8A6F' : icon === 'region' ? '#173D32' : m.color;
  return (
    <Pop size={size} fresh={fresh} color={m.color}>
      <div className={`relative grid h-full w-full place-items-center transition-transform duration-300 ${selected ? 'scale-110' : 'hover:scale-110'}`}>
        <Handles />
        {status === 'current' && <span className={`pulse-ring absolute inset-0 border-2 ${shape}`} style={{ borderColor: m.color }} />}
        <div className={`absolute inset-0 ${shape}`} style={{ background: bg, border: status === 'locked' ? '2.5px dashed #6D8A6F' : `3px solid ${m.color}`, boxShadow: status === 'locked' ? 'none' : `0 0 30px ${m.color}66` }} />
        {icon === 'region' && <div className="absolute inset-0"><ProgressRing pct={pct} size={size} stroke={6} color={m.color} track="rgba(23,61,50,.18)" /></div>}
        <Icon size={icon === 'region' ? 28 : 22} strokeWidth={2.4} className="relative" color={iconColor} />
        {selected && <span className={`absolute -inset-2 border-[3px] border-ivory ${shape}`} />}
        <Label text={m.title} dim={status === 'locked'} />
      </div>
    </Pop>
  );
}

export const RegionNode = memo(({ data }: NodeProps) => <Orb d={data as OrbData} size={SIZE.region} icon="region" shape="rounded-full" />);
export const LessonNode = memo(({ data }: NodeProps) => <Orb d={data as OrbData} size={SIZE.lesson} icon="lesson" shape="rounded-full" />);
export const ProjectNode = memo(({ data }: NodeProps) => <Orb d={data as OrbData} size={SIZE.project} icon="project" shape="rounded-[30px]" />);

export const HaloNode = memo(({ data }: NodeProps) => {
  const d = data as HaloData;
  return (
    <div className="pointer-events-none relative rounded-full" style={{ width: d.r * 2, height: d.r * 2, background: `radial-gradient(circle, ${d.color}30 0%, ${d.color}12 52%, transparent 70%)` }}>
      <span className="absolute left-1/2 top-[5%] -translate-x-1/2 whitespace-nowrap font-display text-xl font-bold" style={{ color: d.color }}>{d.label}</span>
    </div>
  );
});

export function CurveEdge({ id, sourceX, sourceY, targetX, targetY, data }: EdgeProps) {
  const state = (data as { state: 'done' | 'active' | 'idle' }).state;
  const mx = (sourceX + targetX) / 2, my = (sourceY + targetY) / 2;
  const cx = mx - (targetY - sourceY) * 0.12, cy = my + (targetX - sourceX) * 0.12;
  const path = `M${sourceX},${sourceY} Q${cx},${cy} ${targetX},${targetY}`;
  const stroke = state === 'done' ? '#C7F36B' : state === 'active' ? '#FF795D' : '#4F7A66';
  return <BaseEdge id={id} path={path} className={state === 'active' ? 'edge-flow' : ''} style={{ stroke, strokeWidth: state === 'idle' ? 2 : 3.5, strokeLinecap: 'round', opacity: state === 'idle' ? 0.65 : 1 }} />;
}
