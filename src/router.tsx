import { useState } from 'react';
import {
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
  useNavigate,
  useParams,
  useSearch,
  type RouterHistory,
} from '@tanstack/react-router';
import { useCharacterDetail } from './hooks/useCharacterDetail';
import { useCharacters } from './hooks/useCharacters';

type CatalogSearch = {
  page: number;
  search: string;
};

const rootRoute = createRootRoute({
  component: () => (
    <div>
      <nav>
        <Link to="/" search={{ page: 1, search: '' }}>
          Catalog
        </Link>{' '}
        | <Link to="/about">About</Link>
      </nav>
      <hr />
      <Outlet />
    </div>
  ),
  notFoundComponent: () => (
    <div>
      <h2>404 — Page Not Found</h2>
      <Link to="/" search={{ page: 1, search: '' }}>
        Back to Catalog
      </Link>
    </div>
  ),
});

const catalogRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'catalog',
  validateSearch: (raw: Record<string, unknown>): CatalogSearch => ({
    page: Number(raw.page) > 0 ? Number(raw.page) : 1,
    search: typeof raw.search === 'string' ? raw.search : '',
  }),
  component: CatalogPage,
});

const catalogIndexRoute = createRoute({
  getParentRoute: () => catalogRoute,
  path: '/',
  component: () => null,
});

const detailRoute = createRoute({
  getParentRoute: () => catalogRoute,
  path: 'detail/$id',
  component: CharacterDetail,
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: () => (
    <div>
      <h2>About</h2>
      <p>Built by RazorNeko for the RS School React course.</p>
      <a href="https://rs.school/courses/reactjs" target="_blank" rel="noreferrer">
        RS School React Course
      </a>
    </div>
  ),
});

const routeTree = rootRoute.addChildren([
  catalogRoute.addChildren([catalogIndexRoute, detailRoute]),
  aboutRoute,
]);

export function createAppRouter(history?: RouterHistory) {
  return createRouter({ routeTree, history });
}

export const router = createAppRouter();

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

function SearchForm({
  initialValue,
  onSearch,
}: {
  initialValue: string;
  onSearch: (value: string) => void;
}) {
  const [text, setText] = useState(initialValue);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSearch(text.trim());
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search character..."
      />
      <button type="submit">Search</button>
    </form>
  );
}

function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}) {
  return (
    <div>
      <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        Prev
      </button>
      <span>
        {' '}
        Page {page} of {totalPages}{' '}
      </span>
      <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        Next
      </button>
    </div>
  );
}

function CatalogPage() {
  const { page, search } = useSearch({ from: '/catalog' });
  const navigate = useNavigate();
  const { characters, totalPages, isLoading, error } = useCharacters(page, search);

  return (
    <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
      <section style={{ flex: 1 }}>
        <SearchForm
          key={search}
          initialValue={search}
          onSearch={(value) => void navigate({ to: '/', search: { page: 1, search: value } })}
        />
        {isLoading && <p>Loading...</p>}
        {error && <p role="alert">{error}</p>}
        {!isLoading && !error && characters.length === 0 && <p>No characters found</p>}
        <ul>
          {characters.map((char) => (
            <li key={char.id}>
              <Link to="/detail/$id" params={{ id: String(char.id) }} search={{ page, search }}>
                {char.name} ({char.species})
              </Link>
            </li>
          ))}
        </ul>
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={(nextPage) =>
            void navigate({ to: '.', search: (prev) => ({ ...prev, page: nextPage }) })
          }
        />
      </section>
      <aside style={{ flex: 1, borderLeft: '1px solid #ccc', paddingLeft: '1rem' }}>
        <Outlet />
      </aside>
    </div>
  );
}

function CharacterDetail() {
  const { id } = useParams({ from: '/catalog/detail/$id' });
  const { page, search } = useSearch({ from: '/catalog' });
  const { character, isLoading, error } = useCharacterDetail(id);

  return (
    <div>
      <Link to="/" search={{ page, search }}>
        Close [×]
      </Link>
      {isLoading && <p>Loading details...</p>}
      {error && <p role="alert">{error}</p>}
      {character && !isLoading && (
        <div>
          <h2>{character.name}</h2>
          <img src={character.image} alt={character.name} width={200} />
          <p>Status: {character.status}</p>
          <p>Species: {character.species}</p>
        </div>
      )}
    </div>
  );
}
