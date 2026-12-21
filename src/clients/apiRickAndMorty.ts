export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  image: string;
}

export interface CharactersResponse {
  info: {
    count: number;
    pages: number;
    next: string | null;
    prev: string | null;
  };
  results: Character[];
}

const API_BASE = ['https://rickandmortyapi.com', 'api', 'character'].join('/');

export async function getCharacters(
  page = 1,
  name = '',
  signal?: AbortSignal,
): Promise<CharactersResponse> {
  const params = new URLSearchParams({ page: String(page) });
  if (name.trim()) {
    params.set('name', name.trim());
  }

  const response = await fetch(`${API_BASE}/?${params.toString()}`, { signal });

  if (response.status === 404) {
    return {
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    };
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch characters: ${response.status}`);
  }

  return response.json() as Promise<CharactersResponse>;
}

export async function getCharacterById(id: number, signal?: AbortSignal): Promise<Character> {
  const response = await fetch(`${API_BASE}/${id}`, { signal });

  if (!response.ok) {
    throw new Error(`Failed to fetch character detail: ${response.status}`);
  }

  return response.json() as Promise<Character>;
}
