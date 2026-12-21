import { useEffect, useState } from 'react';
import { getCharacterById, type Character } from '../clients/apiRickAndMorty';

export function useCharacterDetail(id: string) {
  const [character, setCharacter] = useState<Character | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const numericId = Number(id);
        if (!Number.isInteger(numericId) || numericId <= 0) {
          throw new Error('Invalid character ID');
        }
        const data = await getCharacterById(numericId, controller.signal);
        setCharacter(data);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load character');
        setCharacter(null);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [id]);

  return { character, isLoading, error };
}
