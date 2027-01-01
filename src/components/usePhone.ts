import { useSyncExternalStore } from "react";

/** The width below which global.css switches to the phone layout. */
const query = typeof matchMedia === "undefined" ? null : matchMedia("(max-width: 44rem)");

function subscribe(onChange: () => void) {
  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
}

/** True while the phone layout is in use. */
export const usePhone = () => useSyncExternalStore(subscribe, () => query?.matches ?? false);
