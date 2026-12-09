import { Component, type ErrorInfo, type ReactNode } from "react";
import { ErrorState } from "./Feedback";

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
}

/** Captura errores de render para no dejar la pantalla en blanco. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("ErrorBoundary capturó un error:", error, info.componentStack);
  }

  private handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-2xl p-6">
          <ErrorState
            title={this.props.fallbackTitle ?? "Ocurrió un error inesperado"}
            message="Intenta recargar esta vista. Si el problema persiste, vuelve al inicio."
            onRetry={this.handleReset}
            retryLabel="Recuperar vista"
          />
        </div>
      );
    }
    return this.props.children;
  }
}
