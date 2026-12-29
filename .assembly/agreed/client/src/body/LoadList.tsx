// Agreed names of client/src/body/LoadList.tsx (BODY-005). Give either `exercise` or `load`.
import type { ReactNode } from 'react';
import type { MuscleShare } from '../core/catalog-types';
import type { Load } from './load';

export declare function LoadList(props: { exercise?: { muscles: MuscleShare[]; fine: boolean }; load?: Load }): ReactNode;
