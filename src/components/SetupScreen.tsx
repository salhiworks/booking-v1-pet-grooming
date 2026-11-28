// Shown instead of the site in a production build that has no Supabase settings,
// so a live website never runs without its database (and never on demo data).
export default function SetupScreen() {
  return (
    <div className="min-h-screen bg-cream-50 grid place-items-center p-6">
      <div className="w-full max-w-lg card-lux p-8 lg:p-10 text-center">
        <h1 className="font-display text-2xl lg:text-3xl text-balance">
          This website isn't connected to its database yet.
        </h1>
        <p className="text-ink-600 mt-4 leading-relaxed">
          Site owner: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your hosting environment
          variables, then redeploy.
        </p>
      </div>
    </div>
  )
}
