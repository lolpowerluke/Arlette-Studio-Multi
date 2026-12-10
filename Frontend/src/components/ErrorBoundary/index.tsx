import { Component, type ReactNode } from "react"
import ErrorPage from "@/components/ErrorPage";

interface Props {
  children: ReactNode;
  /** A change (e.g. the URL) clears the error, so going back or on to another page works. */
  resetKey?: string;
}

interface State {
  error: Error | null;
  resetKey?: string;
}

/**
 * Catches a crashing page and shows the friendly "Er ging iets mis" page.
 * The real error only goes to the browser console, never on screen.
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, resetKey: this.props.resetKey };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    return props.resetKey !== state.resetKey ? { error: null, resetKey: props.resetKey } : null;
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return <ErrorPage kind="crash" onRetry={() => this.setState({ error: null })} />;
    }
    return this.props.children;
  }
}
