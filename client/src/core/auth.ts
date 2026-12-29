// CORE-003 — Google sign-in, use offline, sign in later (ADR-004).
//
// Sign-in is optional and deferred: the app opens and works fully offline
// with no account, and sign-in is offered on Today for whenever the user is
// online and chooses it. Nothing here runs on open — the Google Identity
// Services script is loaded only when the user asks to sign in, so offline
// use makes no network calls.
//
// A real Google sign-in needs an OAuth client ID registered for the origin
// the app is served from; there is no server and no shared client ID in v1
// (free, self-contained), so the user pastes their own client ID once and it
// is kept on this phone. The ID token Google returns is checked for audience,
// issuer and expiry and then discarded — only the name and email are stored
// in User. That identity labels the on-phone data; it protects nothing by
// itself, because the data never leaves the phone in v1.

const CLIENT_ID_KEY = "my-training:google-client-id";
const GIS_SCRIPT_SRC = "https://accounts.google.com/gsi/client";

export interface GoogleProfile {
  email: string;
  displayName: string | null;
}

interface CredentialResponse {
  credential?: string;
}

interface GoogleAccountsId {
  initialize(config: {
    client_id: string;
    callback: (response: CredentialResponse) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
  }): void;
  renderButton(
    parent: HTMLElement,
    options: {
      type?: "standard" | "icon";
      theme?: "outline" | "filled_blue" | "filled_black";
      size?: "large" | "medium" | "small";
      text?: "signin_with" | "signup_with" | "continue_with" | "signin";
      shape?: "rectangular" | "pill" | "circle" | "square";
      width?: number;
    },
  ): void;
  disableAutoSelect(): void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleAccountsId } };
  }
}

export function loadClientId(): string | null {
  try {
    const value = localStorage.getItem(CLIENT_ID_KEY);
    return value && isClientId(value) ? value : null;
  } catch {
    return null;
  }
}

export function saveClientId(clientId: string): boolean {
  try {
    localStorage.setItem(CLIENT_ID_KEY, clientId);
    return true;
  } catch {
    return false;
  }
}

export function clearClientId(): void {
  try {
    localStorage.removeItem(CLIENT_ID_KEY);
  } catch {
    // Best-effort: sign-in state in User is what the UI keys off.
  }
}

/** Google OAuth web client IDs end with this suffix; anything else is a typo. */
export function isClientId(value: string): boolean {
  return /^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(value.trim());
}

let gisPromise: Promise<GoogleAccountsId> | null = null;

/** Load Google Identity Services on demand; rejects offline or on timeout. */
export function loadGoogleIdentity(): Promise<GoogleAccountsId> {
  if (window.google?.accounts?.id) {
    return Promise.resolve(window.google.accounts.id);
  }
  if (gisPromise) return gisPromise;

  gisPromise = new Promise<GoogleAccountsId>((resolve, reject) => {
    const script = document.createElement("script");
    const timer = window.setTimeout(() => {
      gisPromise = null;
      script.remove();
      reject(new Error("Google sign-in did not load. Check your connection and try again."));
    }, 10000);

    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.onload = () => {
      window.clearTimeout(timer);
      const id = window.google?.accounts?.id;
      if (id) {
        resolve(id);
      } else {
        gisPromise = null;
        reject(new Error("Google sign-in did not load. Try again."));
      }
    };
    script.onerror = () => {
      window.clearTimeout(timer);
      gisPromise = null;
      script.remove();
      reject(new Error("Google sign-in could not be reached. You can keep training offline and sign in later."));
    };
    document.head.appendChild(script);
  });
  return gisPromise;
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split(".");
  const payload = parts[1];
  if (parts.length !== 3 || !payload) return null;
  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const json = decodeURIComponent(
      atob(padded)
        .split("")
        .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, "0")}`)
        .join(""),
    );
    const parsed: unknown = JSON.parse(json);
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/**
 * Turn the credential Google returned into a profile, checking it was issued
 * for this client ID, by Google, and has not expired. The token itself is
 * never stored.
 */
export function profileFromCredential(
  credential: string | undefined,
  clientId: string,
): GoogleProfile {
  if (!credential) {
    throw new Error("Google did not return a sign-in. Try again, or keep training offline.");
  }
  const claims = decodeJwtPayload(credential);
  const email = claims?.email;
  const name = claims?.name;
  const exp = claims?.exp;
  const valid =
    claims !== null &&
    claims.aud === clientId &&
    (claims.iss === "https://accounts.google.com" || claims.iss === "accounts.google.com") &&
    typeof exp === "number" &&
    exp * 1000 > Date.now() &&
    typeof email === "string" &&
    email.length > 0;
  if (!valid || typeof email !== "string") {
    throw new Error("That Google sign-in could not be checked. Try again, or keep training offline.");
  }
  return {
    email,
    displayName: typeof name === "string" && name.trim() ? name.trim() : null,
  };
}

/** Stop Google auto-selecting this account next time; data stays on the phone. */
export function disableGoogleAutoSelect(): void {
  try {
    window.google?.accounts?.id.disableAutoSelect();
  } catch {
    // Sign-out is local either way.
  }
}
