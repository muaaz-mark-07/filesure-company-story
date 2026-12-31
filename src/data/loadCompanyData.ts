import { buildCompanyViewModel } from "../engine/buildCompanyViewModel";
import type { CompanyViewModel } from "../engine/types";
import { DatasetError } from "./datasetError";

export async function loadCompanyData(url = "/data/filings.json", signal?: AbortSignal): Promise<CompanyViewModel> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (cause) {
    if (signal?.aborted) throw cause;
    throw new DatasetError("network", "The filings could not be downloaded.", { cause });
  }
  if (!response.ok) {
    throw new DatasetError("network", `The filings could not be downloaded (HTTP ${response.status}).`);
  }
  let input: unknown;
  try {
    input = await response.json();
  } catch (cause) {
    if (signal?.aborted) throw cause;
    throw new DatasetError("format", "The filings file is not valid JSON.", { cause });
  }
  return buildCompanyViewModel(input);
}
