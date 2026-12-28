import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * Root error boundary preventing unexplained blank screens if a runtime error
 * occurs during rendering or after a deployment update.
 */
export class AppErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled application error:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen w-full flex flex-col items-center justify-center p-6 text-center bg-[#F8FAFC] text-slate-900"
          style={{ fontFamily: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif' }}
        >
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 shadow-lg space-y-5">
            <img
              src="/logo.png"
              alt="JCER Logo"
              className="w-16 h-16 object-contain mx-auto"
            />
            <div className="space-y-2">
              <h1 className="text-xl font-extrabold text-[#0B4F8A]">
                Something went wrong
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                The page encountered an unexpected error while loading. Reloading usually resolves this issue.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="px-5 py-2.5 rounded-xl bg-[#0F4C81] hover:bg-[#155e9e] text-white text-sm font-bold transition-colors cursor-pointer"
              >
                Reload Page
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-[#0F4C81] border border-slate-300 text-sm font-bold transition-colors cursor-pointer"
              >
                Go to Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default AppErrorBoundary;
