import { useEffect } from "react";
import { Checks } from "../components/Checks";
import { FilingDialogProvider } from "../components/FilingDialog";
import { Money } from "../components/Money";
import { Overview } from "../components/Overview";
import { PageHeader } from "../components/PageHeader";
import { Register } from "../components/Register";
import { YearByYear } from "../components/YearByYear";
import type { CompanyViewModel } from "../engine/types";

export function CompanyPage({ model }: { model: CompanyViewModel }) {
  const { recordsWithIssues } = model.summary;

  // The browser looks for the linked section before the filings have loaded, so a shared link needs a second try.
  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    <FilingDialogProvider model={model}>
      <a className="skip-link" href="#main">Skip to content</a>
      <PageHeader />
      <main id="main" tabIndex={-1}>
        <Overview model={model} />
        <div className="wrap">
          {recordsWithIssues > 0 && (
            <p className="notice">
              {recordsWithIssues} {recordsWithIssues === 1 ? "record has" : "records have"} fields that could not be read.
              {" "}<a href="#checks">See the checks</a>
            </p>
          )}
          <Money model={model} />
          <YearByYear model={model} />
          <Checks model={model} />
          <Register model={model} />
        </div>
      </main>
      <footer className="page-footer">
        <p className="wrap">
          The company and all figures on this page are made up. The checks are automatic, and are not legal or accounting advice.
        </p>
      </footer>
    </FilingDialogProvider>
  );
}
