import { Component, type ReactNode } from "react";

/** The charts load separately, so a failed download must not take the page down. */
export class ChartBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <p className="empty">The charts could not be loaded. The table below has the same figures.</p>;
  }
}
