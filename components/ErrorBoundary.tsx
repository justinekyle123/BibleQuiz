'use client';

import React from 'react';
import { RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('App error boundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F6FB] px-6 py-12">
          <div className="max-w-md w-full bg-white rounded-3xl border border-[#E6E3F2] p-8 text-center space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#18132B]">
              Something went wrong
            </h2>
            <p className="text-sm text-[#5C5673] break-words">
              Please reload the page to jump back into SelahQuest.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5B3CE6] text-white font-semibold text-sm hover:bg-[#4C31C7] transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
