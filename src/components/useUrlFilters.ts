import { useCallback, useEffect, useState } from "react";

const read = <K extends string>(keys: readonly K[]) => {
  const params = new URLSearchParams(window.location.search);
  return Object.fromEntries(keys.map((key) => [key, params.get(key) ?? ""])) as Record<K, string>;
};

/** Filter values kept in the page address, so a filtered view can be refreshed or shared. `keys` must be a constant. */
export function useUrlFilters<K extends string>(keys: readonly K[]) {
  const [values, setValues] = useState(() => read(keys));

  useEffect(() => {
    const sync = () => setValues(read(keys));
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [keys]);

  const update = useCallback((changes: Partial<Record<K, string>>) => {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries<string | undefined>(changes)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(window.history.state, "", url);
    setValues((current) => ({ ...current, ...changes }));
  }, []);

  return [values, update] as const;
}
