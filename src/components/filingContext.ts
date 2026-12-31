import { createContext, useContext } from "react";

/** Opens the source filing behind a reference such as "S1266". */
export const OpenFilingContext = createContext<(ref: string) => void>(() => {});
export const useOpenFiling = () => useContext(OpenFilingContext);
