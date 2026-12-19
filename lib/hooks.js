"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "./auth-client";
import { api } from "./api";

// Fetch helper with loading/error state. `load` must return the api() response.
export function useFetch(load, deps = []) {
  const [state, setState] = useState({ data: null, meta: null, loading: true, error: null, extra: null });
  const loader = useRef(load);
  loader.current = load;

  const run = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const { data, meta, ...extra } = await loader.current();
      setState({ data, meta, extra, loading: false, error: null });
    } catch (error) {
      setState((s) => ({ ...s, loading: false, error: error.message }));
    }
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { run(); }, deps);
  return { ...state, reload: run };
}

export function useDebounced(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

// Current user from the BetterAuth session. `loading` stays true until the first answer.
export function useUser() {
  const { data, isPending, refetch } = authClient.useSession();
  return { user: data?.user || null, loading: isPending, refresh: refetch };
}

export function useRequireUser(roles) {
  const router = useRouter();
  const { user, loading } = useUser();
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(location.pathname)}`);
    else if (roles && !roles.includes(user.role)) router.replace("/unauthorized");
  }, [user, loading, router, roles]);
  const allowed = Boolean(user && (!roles || roles.includes(user.role)));
  return { user, loading: loading || !allowed, allowed };
}

export const post = (path, body) => api(path, { method: "POST", body });
export const patch = (path, body) => api(path, { method: "PATCH", body });
export const del = (path) => api(path, { method: "DELETE" });
