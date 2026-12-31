import { useEffect, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import { useWorlds } from '../hooks/useWorlds';
import { reviewed } from '../services/reviewed';
import { makeWorld } from '../study/studyWorld';
import { layout } from './ui/layout';

export default function ControlsReview() {
  const { getWorld, addWorld } = useWorlds();
  const id = 'controls-review-' + layout;
  const existing = getWorld(id);
  const started = useRef(false);
  useEffect(() => {
    if (!layout || existing || started.current) return;
    started.current = true;
    const topic = 'Discover the secrets of space.';
    addWorld({ ...makeWorld(reviewed(topic, 'quick')!, topic), id });
  }, [existing, addWorld, id]);
  if (!layout) return <Navigate to="/beacon" replace />;
  return existing ? <Navigate to={'/world/' + id} replace /> : <p role="status">Opening reviewed map…</p>;
}
