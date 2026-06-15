import { Component, ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { error: Error | null }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: unknown) {
    // eslint-disable-next-line no-console
    console.error('App error:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen grid place-items-center p-8 bg-cream-50">
          <div className="max-w-lg w-full card-lux p-8">
            <div className="label mb-2">Something went wrong</div>
            <h1 className="font-display text-2xl mb-3">The app hit a runtime error</h1>
            <p className="text-ink-600 text-sm mb-4">
              Open the browser console for more details. Common causes:
            </p>
            <ul className="text-sm text-ink-700 list-disc pl-5 space-y-1 mb-5">
              <li>Supabase env vars are missing or invalid</li>
              <li>A network/CORS issue preventing data load</li>
              <li>A typo in a Supabase table name or column</li>
            </ul>
            <pre className="rounded-xl bg-ink-900 text-cream-100 text-xs p-4 overflow-x-auto whitespace-pre-wrap">
              {String(this.state.error?.message || this.state.error)}
            </pre>
            <button
              onClick={() => location.reload()}
              className="btn-primary mt-5"
            >
              Reload
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
