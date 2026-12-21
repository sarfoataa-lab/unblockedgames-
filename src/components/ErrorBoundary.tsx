import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in component tree:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = './';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBF7F0] text-[#141210] flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-[#FFFDF9] border border-[#E6DDD0] rounded-2xl p-8 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F7E8E1] text-[#9A3B1D] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h2 className="font-display text-xl font-bold text-[#141210]">
              Something went wrong loading this view
            </h2>

            <p className="text-sm text-[#6B6258] leading-relaxed">
              An unexpected error occurred. Try reloading or returning to the Kwasi home page.
            </p>

            {this.state.error && (
              <pre className="p-3 bg-[#F3ECE1] border border-[#E6DDD0] rounded-xl text-xs text-[#9A3B1D] font-mono text-left overflow-x-auto max-h-24">
                {this.state.error.message}
              </pre>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 py-2.5 px-4 bg-[#B84A27] hover:bg-[#9A3B1D] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload</span>
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="py-2.5 px-4 bg-[#F3ECE1] hover:bg-[#E6DDD0] text-[#141210] font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
