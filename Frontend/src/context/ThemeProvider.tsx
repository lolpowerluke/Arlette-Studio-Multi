import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getTheme } from "@/api";
import type { Theme } from "@/api/types";

// Agreed mapping: /api/theme returns camelCase Theme keys (see Frontend/TASKS.md);
// they map onto the CSS variables in css/consts/colours.css like this.
// If a value looks wrong on screen, fix it here — this comment is the agreed contract.
const THEME_VAR_MAP: Record<keyof Theme, string> = {
  background1: "--bg-light",        // cream page background
  background2: "--bg-dark",         // dark background
  textOnBackground1: "--txt-dark",  // text on background1
  textOnBackground2: "--txt-light", // text on background2
  textOnButton: "--button-txt",
  accent1: "--accent-pink",
  accent2: "--accent-greenblue",
};

export type ThemeVars = Record<string, string>;
export type ThemeStatus = "loading" | "ready" | "fallback";

export interface ThemeState {
  status: ThemeStatus;
  theme: ThemeVars;
  error: Error | null;
  /** Re-fetch the theme immediately (e.g. after saving new colours in admin). */
  refresh: () => void;
}

const ThemeContext = createContext<ThemeState>({
  status: "loading",
  theme: {},
  error: null,
  refresh: () => {},
});
// eslint-disable-next-line react-refresh/only-export-components -- useTheme travels with its provider by convention
export const useTheme = (): ThemeState => useContext(ThemeContext);

const toVar = (key: string): string => {
  if (key.startsWith("--")) return key;
  // Known Theme keys map explicitly; anything else falls back to --camelCase.
  return THEME_VAR_MAP[key as keyof Theme] ?? `--${key}`;
};

function sanitize(raw: unknown): ThemeVars {
  const out: ThemeVars = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const name = toVar(k);
    if (!/^--[a-z0-9-]+$/i.test(name)) continue;
    if (typeof v !== "string") continue;
    const ok =
      v.startsWith("var(") ||
      (typeof CSS !== "undefined" && CSS.supports("color", v));
    if (ok) out[name] = v;
  }
  return out;
}

interface ThemeProviderProps {
  pollMs?: number;
  timeoutMs?: number;
  children: ReactNode;
}

export default function ThemeProvider({
  pollMs = 0,
  timeoutMs = 5000,
  children,
}: ThemeProviderProps) {
  const [state, setState] = useState<Omit<ThemeState, "refresh">>({
    status: "loading",
    theme: {},
    error: null,
  });
  const [nonce, setNonce] = useState(0);
  const refresh = useCallback(() => setNonce((n) => n + 1), []);
  const applied = useRef<Set<string>>(new Set());

  useEffect(() => {
    let alive = true;
    const root = document.documentElement;

    const apply = (vars: ThemeVars): void => {
      for (const name of applied.current) {
        if (!(name in vars)) root.style.removeProperty(name);
      }
      applied.current = new Set(Object.keys(vars));
      for (const [name, val] of Object.entries(vars)) {
        root.style.setProperty(name, val);
      }
    };

    const load = async (): Promise<void> => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeoutMs);
      try {
        const theme = await getTheme({ signal: ctrl.signal });
        const vars = sanitize(theme);
        if (!alive) return;
        apply(vars);
        setState({ status: "ready", theme: vars, error: null });
      } catch (err) {
        if (!alive) return;
        const error = err instanceof Error ? err : new Error(String(err));
        setState((s) => ({ ...s, status: "fallback", error }));
      } finally {
        clearTimeout(timer);
      }
    };

    void load();
    const id = pollMs > 0 ? setInterval(() => void load(), pollMs) : null;

    return () => {
      alive = false;
      if (id) clearInterval(id);
      for (const name of applied.current) root.style.removeProperty(name);
      applied.current = new Set();
    };
  }, [pollMs, timeoutMs, nonce]);

  return (
    <ThemeContext.Provider value={{ ...state, refresh }}>
      {children}
    </ThemeContext.Provider>
  );
}
