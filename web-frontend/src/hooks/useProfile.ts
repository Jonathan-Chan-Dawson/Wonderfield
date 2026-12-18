import { useState } from 'react';

const KEY = 'wonderfield.profile.v1';

export function useProfileName() {
  const [name, setName] = useState<string>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) ?? '{}').name ?? ''; } catch { return ''; }
  });
  const save = (n: string) => {
    const clean = n.trim().slice(0, 24);
    setName(clean);
    try { localStorage.setItem(KEY, JSON.stringify({ name: clean })); } catch { /* ignore */ }
  };
  return { name, save };
}
