import type { ReactNode } from 'react';

export default function EmptyState({ icon, title, text, children }: { icon: ReactNode; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="grain flex flex-col items-center rounded-[32px] border-2 border-dashed border-sage bg-white/50 px-6 py-14 text-center">
      <div className="mb-4 grid h-16 w-16 animate-floaty place-items-center rounded-[34%] bg-lime text-forest shadow-pop">{icon}</div>
      <h3 className="text-2xl font-bold">{title}</h3>
      <p className="mt-1 max-w-sm text-ink-500">{text}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div>
    </div>
  );
}
