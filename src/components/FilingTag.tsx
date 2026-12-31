import { useOpenFiling } from "./filingContext";

export function FilingTag({ filingId }: { filingId: string }) {
  const openFiling = useOpenFiling();
  return (
    <button type="button" className="tag" translate="no" aria-label={`Open filing ${filingId}`} aria-haspopup="dialog" onClick={() => openFiling(filingId)}>
      {filingId}
    </button>
  );
}

export function FilingTags({ filingIds }: { filingIds: string[] }) {
  return <span className="tags">{filingIds.map((id) => <FilingTag key={id} filingId={id} />)}</span>;
}
