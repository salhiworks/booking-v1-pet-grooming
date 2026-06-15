import { ShieldCheck, Sparkles, Leaf, HandHeart } from 'lucide-react'
import { IMAGES } from '../../lib/images'

const pillars = [
  {
    icon: HandHeart,
    title: 'Calm, fear-free handling',
    body: 'Every visit begins with a slow welcome — quiet music, soft towels, and groomers who let your pet settle before we begin.'
  },
  {
    icon: Leaf,
    title: 'Pet-safe, gentle products',
    body: 'We use sulfate-free shampoos, conditioners, and finishing sprays — chosen specifically for your pet’s coat and skin.'
  },
  {
    icon: ShieldCheck,
    title: 'Trained master groomers',
    body: 'Our team holds advanced certifications and trains continuously in breed-specific styling, coat care, and safety.'
  },
  {
    icon: Sparkles,
    title: 'A spotless studio',
    body: 'Tools are sanitized between every pet. Surfaces are cleaned hourly. You can feel the difference the moment you walk in.'
  }
]

type AboutProps = {
  studioName: string
}

export default function About({ studioName }: AboutProps) {
  return (
    <section id="about" className="relative py-24 lg:py-32 overflow-hidden">
      <div className="container-page">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Visual collage */}
          <div className="lg:col-span-6 relative order-2 lg:order-1">
            <div className="relative aspect-[5/6] max-w-[520px] mx-auto">
              <div className="absolute -inset-4 bg-gradient-to-br from-teal-50 to-cream-100 rounded-[44px]" />
              <div className="absolute inset-0 rounded-[36px] overflow-hidden shadow-card border border-cream-200">
                <img
                  src={IMAGES.about}
                  alt="Modern, clean pet grooming studio interior with natural light"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>

              {/* Detail image */}
              <div className="absolute -bottom-6 -left-6 w-[200px] hidden sm:block">
                <div className="card-lux p-2">
                  <div className="overflow-hidden rounded-xl">
                    <img
                      src={IMAGES.aboutDetail}
                      alt="Clean grooming tools laid out on a tray"
                      className="h-32 w-full object-cover"
                    />
                  </div>
                  <div className="px-2 pt-3 pb-2">
                    <div className="text-xs uppercase tracking-wider text-ink-500">
                      Sanitized
                    </div>
                    <div className="text-sm font-medium text-ink-900">
                      Between every pet
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -top-5 -right-5 hidden lg:block">
                <div className="rounded-full bg-white shadow-card px-5 py-3">
                  <div className="text-[11px] uppercase tracking-[0.2em] text-ink-500">
                    Open
                  </div>
                  <div className="font-display text-base text-teal-700">
                    Tue – Sat
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Copy */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="label mb-3">The Studio</div>
            <h2 className="font-display text-4xl lg:text-5xl text-balance">
              A quieter, kinder kind of grooming studio.
            </h2>
            <p className="mt-6 text-ink-600 leading-relaxed max-w-xl">
              We built {studioName} after years of working in busy
              high-volume shops. We wanted something different — appointments
              with breathing room, groomers who actually know your pet, and a
              space that feels good to walk into. No cages. No rushing. Just
              great care.
            </p>

            <div className="mt-10 grid sm:grid-cols-2 gap-5">
              {pillars.map((p) => (
                <div
                  key={p.title}
                  className="rounded-2xl border border-cream-200 bg-white/70 backdrop-blur-sm p-5 hover:shadow-soft transition-shadow"
                >
                  <div className="h-10 w-10 rounded-xl bg-teal-50 grid place-items-center text-teal-700 mb-4">
                    <p.icon className="h-5 w-5" />
                  </div>
                  <div className="font-medium text-ink-900 mb-1">{p.title}</div>
                  <p className="text-sm text-ink-600 leading-relaxed">
                    {p.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
