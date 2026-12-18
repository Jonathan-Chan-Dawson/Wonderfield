import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ai } from '../services/ai';
import { useWorlds } from './useWorlds';

export function useCreateWorld() {
  const { addWorld } = useWorlds();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const create = async (prompt: string) => {
    setLoading(true);
    try {
      const world = await ai.generateWorld(prompt);
      addWorld(world);
      navigate(`/world/${world.id}`);
    } finally {
      setLoading(false);
    }
  };
  return { create, loading };
}
