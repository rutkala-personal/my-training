// CORE-003 — Account card on Today.
// Deferred sign-in: collapsed to one line while offline use continues, opens
// into Google sign-in only when the user chooses it. Failure at any step
// shows an error, keeps all data, and offers retry or continuing offline.

import { useEffect, useRef, useState } from "react";
import { CircleUserRound, LogOut, RefreshCw, WifiOff } from "lucide-react";
import type { User } from "./model";
import {
  clearClientId,
  disableGoogleAutoSelect,
  isClientId,
  loadClientId,
  loadGoogleIdentity,
  profileFromCredential,
  saveClientId,
  type GoogleProfile,
} from "./auth";

function useOnline(): boolean {
  const [online, setOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return online;
}

export function AccountCard({
  user,
  onSignedIn,
  onSignedOut,
}: {
  user: User;
  onSignedIn: (profile: GoogleProfile) => void;
  onSignedOut: () => void;
}) {
  const online = useOnline();
  const [open, setOpen] = useState(false);
  const [clientId, setClientId] = useState<string | null>(loadClientId);
  const [clientIdInput, setClientIdInput] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const buttonRef = useRef<HTMLDivElement>(null);

  const signedIn = user.email !== null;
  const showGoogleButton = open && !signedIn && clientId !== null && online;

  // Render Google's own sign-in button once the user has opened sign-in,
  // saved a client ID, and is online. The script loads only then.
  useEffect(() => {
    if (!showGoogleButton || !clientId) return;
    let cancelled = false;
    setError(null);
    setGoogleLoading(true);
    loadGoogleIdentity()
      .then((id) => {
        if (cancelled || !buttonRef.current) return;
        setGoogleLoading(false);
        id.initialize({
          client_id: clientId,
          auto_select: false,
          cancel_on_tap_outside: true,
          callback: (response) => {
            try {
              onSignedIn(profileFromCredential(response.credential, clientId));
              setOpen(false);
              setError(null);
            } catch (e) {
              setError(e instanceof Error ? e.message : "Sign-in failed. Try again.");
            }
          },
        });
        buttonRef.current.innerHTML = "";
        id.renderButton(buttonRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "signin_with",
          shape: "pill",
          width: 280,
        });
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setGoogleLoading(false);
          setError(e instanceof Error ? e.message : "Google sign-in could not be reached.");
        }
      });
    return () => {
      cancelled = true;
    };
    // onSignedIn is stable enough for this one-shot render; attempt re-runs it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showGoogleButton, clientId, attempt]);

  if (signedIn) {
    return (
      <div className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
        <div className="flex items-center gap-3">
          <CircleUserRound size={28} strokeWidth={2} className="shrink-0 text-[var(--accent)]" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-bold text-[var(--text)]">
              {user.displayName ?? user.email}
            </p>
            <p className="truncate text-sm text-[var(--dim)]">
              Signed in with Google{user.displayName ? ` · ${user.email}` : ""}
            </p>
          </div>
          <button
            type="button"
            aria-label="Sign out"
            onClick={() => {
              disableGoogleAutoSelect();
              onSignedOut();
            }}
            className="flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-[var(--border)] px-4 text-sm font-bold text-[var(--text)]"
          >
            <LogOut size={16} aria-hidden />
            Sign out
          </button>
        </div>
        <p className="mt-2 text-sm text-[var(--dim)]">
          Your training data stays on this phone, signed in or not.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
      <div className="flex items-center gap-3">
        <CircleUserRound size={28} strokeWidth={2} className="shrink-0 text-[var(--dim)]" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-base font-bold text-[var(--text)]">
            {online ? "Not signed in" : "Using offline"}
          </p>
          <p className="text-sm text-[var(--dim)]">No account needed to train.</p>
        </div>
        <button
          type="button"
          aria-label={open ? "Hide Google sign-in" : "Sign in with Google later"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="min-h-11 shrink-0 rounded-full bg-[var(--accent)] px-4 text-sm font-bold text-[var(--on-accent)]"
        >
          {open ? "Not now" : "Sign in later"}
        </button>
      </div>

      {open && (
        <div className="mt-4 border-t border-[var(--border)] pt-4">
          {!online ? (
            <div className="flex items-start gap-3">
              <WifiOff size={20} className="mt-0.5 shrink-0 text-[var(--dim)]" aria-hidden />
              <p className="text-base leading-relaxed text-[var(--text)]">
                You're offline. Keep training — sign in with Google when you're
                back online. Nothing is blocked meanwhile.
              </p>
            </div>
          ) : clientId === null ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const value = clientIdInput.trim();
                if (!isClientId(value)) {
                  setInputError(
                    "That doesn't look like a Google client ID — it ends with .apps.googleusercontent.com.",
                  );
                  return;
                }
                if (!saveClientId(value)) {
                  setInputError("This browser is blocking on-phone storage, so the client ID can't be saved.");
                  return;
                }
                setInputError(null);
                setClientId(value);
              }}
            >
              <p className="text-base leading-relaxed text-[var(--text)]">
                One-time setup: paste your Google OAuth client ID (free, from
                Google Cloud Console). It stays on this phone, and your
                training data stays on this phone either way.
              </p>
              <label htmlFor="google-client-id" className="mt-4 block text-sm font-bold text-[var(--text)]">
                Google client ID
              </label>
              <input
                id="google-client-id"
                type="text"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="1234567890-abc….apps.googleusercontent.com"
                value={clientIdInput}
                onChange={(e) => {
                  setClientIdInput(e.target.value);
                  setInputError(null);
                }}
                className="mt-2 min-h-12 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-4 text-base text-[var(--text)]"
              />
              {inputError && (
                <p role="alert" className="mt-2 text-sm font-semibold text-[var(--text)]">
                  {inputError}
                </p>
              )}
              <button
                type="submit"
                aria-label="Save Google client ID"
                className="mt-4 min-h-12 w-full rounded-full bg-[var(--accent)] px-4 text-base font-bold text-[var(--on-accent)]"
              >
                Save and continue
              </button>
            </form>
          ) : (
            <div>
              <p className="text-base leading-relaxed text-[var(--text)]">
                Sign in with Google when you're ready. Your training data
                stays on this phone either way.
              </p>
              {/* Google renders its official button into this container. */}
              <div ref={buttonRef} className="mt-4 flex min-h-11 items-center" />
              {googleLoading && !error && (
                <p role="status" aria-busy="true" className="mt-2 text-sm text-[var(--dim)]">
                  Loading Google sign-in…
                </p>
              )}
              {error && (
                <div role="alert" className="mt-3">
                  <p className="text-sm font-semibold text-[var(--text)]">{error}</p>
                  <button
                    type="button"
                    aria-label="Try Google sign-in again"
                    onClick={() => setAttempt((n) => n + 1)}
                    className="mt-3 flex min-h-11 items-center gap-2 rounded-full border border-[var(--border)] px-4 text-sm font-bold text-[var(--text)]"
                  >
                    <RefreshCw size={16} aria-hidden />
                    Try again
                  </button>
                </div>
              )}
              <button
                type="button"
                aria-label="Remove saved Google client ID"
                onClick={() => {
                  clearClientId();
                  setClientId(null);
                  setClientIdInput("");
                  setError(null);
                }}
                className="mt-4 min-h-11 text-sm font-bold text-[var(--dim)] underline"
              >
                Remove saved client ID
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
