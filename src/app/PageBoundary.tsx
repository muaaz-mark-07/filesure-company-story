import { Component, type ReactNode } from "react";

/** Last resort: an unexpected display error shows a message instead of a blank page. React logs the details to the console. */
export class PageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="page-state">
        <h1>The company story cannot be shown</h1>
        <p role="alert">The page ran into a problem while showing the filings. Reload it to try again.</p>
        <button type="button" className="button" onClick={() => window.location.reload()}>Reload the page</button>
      </main>
    );
  }
}
