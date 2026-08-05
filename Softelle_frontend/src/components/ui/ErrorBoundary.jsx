import { Component } from 'react'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Softelle error boundary:', error, info?.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-ivory p-6"
        dir="ltr"
      >
        <div className="max-w-md rounded-[1.75rem] border border-ink/10 bg-white p-8 text-center shadow-card">
          <div className="mx-auto mb-5 grid size-12 place-items-center rounded-full bg-blush-dark/10 text-2xl">
            !
          </div>
          <h1 className="font-display text-xl text-ink">
            Something went wrong
          </h1>
          <p className="mt-3 text-sm font-light leading-relaxed text-ink-soft">
            An unexpected error occurred on this page. Reload to continue, or
            copy the message below to report it.
          </p>
          <pre className="mt-5 max-h-40 overflow-auto rounded-xl bg-ivory-deep/60 p-4 text-left text-xs leading-relaxed text-ink break-words whitespace-pre-wrap">
            {String(this.state.error?.message ?? this.state.error)}
          </pre>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-ink text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors duration-300 hover:bg-blush-dark"
          >
            Reload
          </button>
        </div>
      </div>
    )
  }
}

export default ErrorBoundary
