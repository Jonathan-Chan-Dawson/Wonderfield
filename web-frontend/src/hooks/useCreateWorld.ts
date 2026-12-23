import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ai } from '../services/ai';
import { useWorlds } from './useWorlds';

export function useCreateWorld() {
  const { addWorld } = useWorlds();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [creationError, setCreationError] = useState('');
  const pending = useRef(false);

  const create = async (prompt: string) => {
    // A double click or shortcut can arrive before React paints the loading screen.
    if (pending.current) return;
    pending.current = true;
    setCreationError('');
    setLoading(true);
    try {
      const world = await ai.generateWorld(prompt);
      addWorld(world);
      navigate(`/world/${world.id}`);
    } catch {
      setCreationError('Could not create this world. Please try again.');
    } finally {
      pending.current = false;
      setLoading(false);
    }
  };
  return { create, loading, creationError };
}
