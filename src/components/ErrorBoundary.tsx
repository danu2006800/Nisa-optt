import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Something went wrong while loading this page.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error) {
          friendly = `Service error (${parsed.operationType || 'request'}): ${parsed.error}`;
        }
      } catch {
        if (this.state.message && this.state.message.length < 220) {
          friendly = this.state.message;
        }
      }
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F3F4F6] px-6 py-12">
          <div className="max-w-lg w-full bg-white border border-slate-200 p-8 text-center">
            <h1 className="font-display text-2xl font-semibold text-[#07172F] mb-3">
              Unable to Display Content
            </h1>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#07172F] text-white text-sm font-medium hover:bg-[#0E2547] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
