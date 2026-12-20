'use client';

import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh items-center justify-center bg-black px-6 text-white">
          <div className="w-full max-w-sm rounded-[22px] bg-[#1C1C1E] p-6 text-center apple-bevel">
            <h2 className="text-[17px] font-semibold tracking-[-0.022em] text-white">
              Something Went Wrong
            </h2>
            <p className="mt-2 break-words text-[13px] leading-relaxed text-[rgba(235,235,245,0.6)]">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="ios-press mt-5 min-h-[48px] w-full rounded-[14px] bg-[#0A84FF] px-4 py-2.5 text-[15px] font-semibold text-white"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
