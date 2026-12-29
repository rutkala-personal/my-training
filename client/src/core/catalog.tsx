// Loads the catalogue files after the first screen is drawn and shares them through useCatalog.
// A failed load gives status "failed" and never stops the rest of the app.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { checkCatalog } from './catalog-types';
import type { CatalogAnswer, Exercise, Figure, Group, Muscle } from './catalog-types';

/** What a part of the app reads about the catalogue. */
export type CatalogValue = {
  status: 'loading' | 'ready' | 'failed';
  exercises: Exercise[];
  byId: Map<string, Exercise>;
  muscles: Muscle[];
  groups: Group[];
  figure: Figure | null;
  retry: () => void;
};

/** The state of the loading: loading, a checked catalogue, or a failure. */
type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; catalog: Extract<CatalogAnswer, { ok: true }>['catalog'] }
  | { status: 'failed' };

const NO_EXERCISES: Exercise[] = [];
const NO_MUSCLES: Muscle[] = [];
const NO_GROUPS: Group[] = [];
const CatalogContext = createContext<CatalogValue | null>(null);

/** Reads one catalogue file as JSON, or gives undefined when it is missing or not JSON. */
async function readFile(name: string): Promise<unknown> {
  try {
    const response = await fetch(`/catalog/${name}.json`);
    if (!response.ok) {
      return undefined;
    }
    return await response.json();
  } catch {
    return undefined;
  }
}

/** The muscles and groups inside the muscle file, each undefined when missing. */
function partsOf(value: unknown): { muscles: unknown; groups: unknown } {
  if (typeof value !== 'object' || value === null) {
    return { muscles: undefined, groups: undefined };
  }
  return {
    muscles: 'muscles' in value ? value.muscles : undefined,
    groups: 'groups' in value ? value.groups : undefined,
  };
}

/** Reads the three catalogue files and checks them together. */
async function readCatalog(): Promise<CatalogAnswer> {
  const [exercises, muscleFile, figure] = await Promise.all([
    readFile('exercises'),
    readFile('muscles'),
    readFile('figure'),
  ]);
  const { muscles, groups } = partsOf(muscleFile);
  return checkCatalog({ exercises, muscles, groups, figure });
}

/** Gives the map from id to exercise. */
function indexById(exercises: Exercise[]): Map<string, Exercise> {
  return new Map(exercises.map((item): [string, Exercise] => [item.id, item]));
}

/** Holds the catalogue for the app and loads it after the first screen is drawn. */
export function CatalogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    const frame = requestAnimationFrame(() => {
      void readCatalog().then((answer) => {
        if (live) {
          setState(answer.ok ? { status: 'ready', catalog: answer.catalog } : { status: 'failed' });
        }
      });
    });
    return () => {
      live = false;
      cancelAnimationFrame(frame);
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((count) => count + 1);
  }, []);

  const catalog = state.status === 'ready' ? state.catalog : null;
  const exercises = catalog?.exercises ?? NO_EXERCISES;
  const byId = useMemo(() => indexById(exercises), [exercises]);
  const value = useMemo<CatalogValue>(
    () => ({
      status: state.status,
      exercises,
      byId,
      muscles: catalog?.muscles ?? NO_MUSCLES,
      groups: catalog?.groups ?? NO_GROUPS,
      figure: catalog?.figure ?? null,
      retry,
    }),
    [state.status, catalog, exercises, byId, retry],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

/** Gives the catalogue state; it throws when used outside CatalogProvider. */
export function useCatalog(): CatalogValue {
  const value = useContext(CatalogContext);
  if (value === null) {
    throw new Error('useCatalog must be used inside CatalogProvider');
  }
  return value;
}
