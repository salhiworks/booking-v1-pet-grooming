import { useEffect, useState } from 'react'
import { Menu, X, PawPrint } from 'lucide-react'

type Props = {
  studioName: string
}

const links = [
  { label: 'Services', href: '#services' },
  { label: 'Studio', href: '#about' },
  { label: 'What to expect', href: '#stories' },
  { label: 'Contact', href: '#footer' }
]

export default function Navbar({ studioName }: Props) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 12)
    handler()
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'backdrop-blur-md bg-cream-50/85 border-b border-cream-200/60'
          : 'bg-transparent'
      }`}
    >
      <div className="container-page flex h-[72px] items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5 group">
          <div className="h-9 w-9 rounded-xl bg-teal-700 grid place-items-center text-cream-50 shadow-warm transition-transform group-hover:rotate-[-6deg]">
            <PawPrint className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg text-ink-900">{studioName}</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-ink-500">
              Pet Grooming Studio
            </div>
          </div>
        </a>

        <nav className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm text-ink-700 hover:text-teal-700 transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <a href="#booking" className="btn-primary">
            Book Appointment
          </a>
        </div>

        <button
          aria-label="Toggle menu"
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink-300/60 bg-white"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-cream-200 bg-cream-50">
          <div className="container-page py-4 flex flex-col gap-4">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="text-base text-ink-800 py-1"
              >
                {l.label}
              </a>
            ))}
            <a
              href="#booking"
              onClick={() => setOpen(false)}
              className="btn-primary w-full"
            >
              Book Appointment
            </a>
          </div>
        </div>
      )}
    </header>
  )
}
