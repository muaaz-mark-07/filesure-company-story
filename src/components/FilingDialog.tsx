import { X } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { CompanyViewModel } from "../engine/types";
import { FilingDetails } from "./FilingDetails";
import { OpenFilingContext } from "./filingContext";

/** Holds which filing is open, so opening one renders the dialog and not the whole page again. */
export function FilingDialogProvider({ model, children }: { model: CompanyViewModel; children: ReactNode }) {
  const [filingRef, setFilingRef] = useState<string | null>(null);
  return (
    <OpenFilingContext value={setFilingRef}>
      {children}
      {filingRef !== null && <FilingDialog filingRef={filingRef} model={model} onClose={() => setFilingRef(null)} />}
    </OpenFilingContext>
  );
}

/** Shows every record that carries the reference, so duplicates appear together. */
function FilingDialog({ filingRef, model, onClose }: { filingRef: string; model: CompanyViewModel; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const entries = model.register.filter((entry) => entry.ref === filingRef);

  // A layout effect closes the dialog while it is still on the page, so focus returns to the control that opened it.
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog} className="filing-dialog" aria-labelledby="filing-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="filing-dialog-body">
        <header>
          <h2 id="filing-dialog-title">{filingRef} <span>{entries[0]?.form}</span></h2>
          <button type="button" className="icon-button" aria-label="Close" onClick={onClose}><X aria-hidden size={20} /></button>
        </header>
        {entries.length > 1 && <p>{entries.length} source records have this ID.</p>}
        {entries.map((entry) => (
          <FilingDetails key={entry.sourceIndex} entry={entry} findings={model.findings} onNavigate={onClose} />
        ))}
      </div>
    </dialog>
  );
}
