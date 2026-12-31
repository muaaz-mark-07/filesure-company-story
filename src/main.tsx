import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/schibsted-grotesk";
import { App } from "./app/App";
import { PageBoundary } from "./app/PageBoundary";
import "./styles/global.css";

const root = document.getElementById("root");
if (!root) throw new Error("Root element not found");
createRoot(root).render(
  <StrictMode>
    <PageBoundary><App /></PageBoundary>
  </StrictMode>,
);
