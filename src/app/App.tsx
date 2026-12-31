import { useEffect, useState } from "react";
import { DatasetError } from "../data/datasetError";
import { loadCompanyData } from "../data/loadCompanyData";
import type { CompanyViewModel } from "../engine/types";
import { CompanyPage } from "./CompanyPage";

type State = { status: "loading" } | { status: "error"; message: string } | { status: "ready"; model: CompanyViewModel };

export function App() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    loadCompanyData(undefined, controller.signal).then(
      (model) => setState({ status: "ready", model }),
      (error: unknown) => {
        if (controller.signal.aborted) return;
        if (import.meta.env.DEV) console.error("Loading the filings failed:", error);
        const message = error instanceof DatasetError ? error.message : "The filings could not be turned into a story. Try again, or check the filings file.";
        setState({ status: "error", message });
      },
    );
    return () => controller.abort();
  }, [attempt]);

  if (state.status === "ready") return <CompanyPage model={state.model} />;
  if (state.status === "loading") return <main className="page-state"><p role="status">Loading filings…</p></main>;
  return (
    <main className="page-state">
      <h1>The company story cannot be shown</h1>
      <p role="alert">{state.message}</p>
      <button type="button" className="button" onClick={() => {
        setState({ status: "loading" });
        setAttempt((count) => count + 1);
      }}>Try again</button>
    </main>
  );
}
