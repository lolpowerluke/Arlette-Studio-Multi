// Single wrapper for every API call. Pages never call fetch directly.
// Contract (Frontend/TASKS.md): JSON in/out, httpOnly `sid` cookie, errors shaped
// { error: { code, message, fields? } }.

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "INTERNAL";

export class ApiError extends Error {
  status: number;
  code: ApiErrorCode;
  fields?: Record<string, string>;

  constructor(status: number, code: ApiErrorCode, message: string, fields?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export interface ApiOptions extends RequestInit {
  /** JSON-serializable request body. Sets Content-Type; mutually exclusive with `body`. */
  json?: unknown;
}

/** Prefixes backend paths with VITE_API_URL. */
export function apiUrl(path: string): string {
  if (!path.startsWith("/")) return path;
  const base = (import.meta.env.VITE_API_URL ?? "").trim().replace(/\/+$/, "");
  return `${base}${path}`;
}

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { json, headers, ...rest } = options;

  const init: RequestInit = {
    credentials: "include",
    ...rest,
    headers: {
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
  };
  if (json !== undefined) init.body = JSON.stringify(json);

  const res = await fetch(apiUrl(path), init);

  if (res.status === 204) return undefined as T;

  let data: unknown;
  try {
    data = await res.json();
  } catch {
    data = undefined;
  }

  if (!res.ok) {
    const contract = (
      data as { error?: { code?: string; message?: string; fields?: Record<string, string> } } | undefined
    )?.error;
    throw new ApiError(
      res.status,
      (contract?.code as ApiErrorCode) ?? "INTERNAL",
      contract?.message ?? "Er ging iets mis. Probeer het opnieuw.",
      contract?.fields,
    );
  }

  return data as T;
}
