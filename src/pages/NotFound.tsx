import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center max-w-md">
        <p className="label mb-4">404</p>
        <h1 className="text-3xl mb-3">This page wandered off</h1>
        <p className="text-ink-600 mb-8">
          Even the friendliest pups get distracted sometimes. Let's head home.
        </p>
        <Link to="/" className="btn-primary">Back to Pawsome</Link>
      </div>
    </div>
  )
}
