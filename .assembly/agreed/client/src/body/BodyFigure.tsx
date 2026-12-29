// Agreed names of client/src/body/BodyFigure.tsx (BODY-003, BODY-004, BODY-007).
// FigureView of core/catalog-types.ts: `outline` is the whole body, `regions` lie in one half of the width; the other half is the same regions mirrored at width / 2.
// A muscle may have several regions and may stand in both views.
import type { ReactNode } from 'react';

/** Every drawn region, also its mirrored copy, is a <path> with the attribute data-muscle, the id of its muscle. */
export declare function BodyFigure(props: {
  /** Muscle id to step 0 to 5; a missing one is 0. */
  levels: Record<string, number>;
  /** The muscle with a border. */
  selected?: string | null;
  /** Stands in place of "Body, front and back" in the text for a screen reader. */
  title?: string;
  onPick?: (muscleId: string) => void;
}): ReactNode;
