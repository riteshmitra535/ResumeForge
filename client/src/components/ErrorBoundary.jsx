import { Component } from 'react';

// Catches a crash in any child component and shows a recovery screen
// instead of a blank page.
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error('UI crash:', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Something went wrong</h1>
        <p className="max-w-md text-slate-600">
          The page hit an unexpected error. Your saved work is safe. Reload to continue.
        </p>
        <button
          type="button"
          onClick={() => window.location.assign('/dashboard')}
          className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
        >
          Reload
        </button>
      </div>
    );
  }
}