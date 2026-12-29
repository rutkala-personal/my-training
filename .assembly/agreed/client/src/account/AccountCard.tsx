// Agreed names of client/src/account/AccountCard.tsx (ACC-001). client/src/account/auth.ts has the names of client/src/core/auth.ts.
import type { ReactNode } from 'react';
import type { User } from '../core/model';
import type { GoogleProfile } from './auth';
export declare function AccountCard(props: { user: User; onSignedIn: (profile: GoogleProfile) => void; onSignedOut: () => void }): ReactNode;
