import { ArrowRight, Sparkles, Heart, Scissors } from 'lucide-react'
import { IMAGES } from '../../lib/images'

type Props = {
  studioName: string
  address?: string
}

export default function Hero({ studioName, address }: Props) {
  return (
    <section id="top" className="relative overflow-hidden">
      {/* soft background blobs */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-[36rem] w-[36rem] rounded-full bg-teal-100/60 blur-3xl" />
      <div className="pointer-events-none absolute top-40 -right-20 h-[28rem] w-[28rem] rounded-full bg-coral-100/60 blur-3xl" />

      <div className="container-page relative pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left content */}
          <div className="lg:col-span-6 relative">
            <div className="chip mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Now taking online bookings</span>
            </div>

            <h1 className="font-display text-[44px] sm:text-5xl lg:text-[64px] leading-[1.04] text-balance text-ink-900">
              Gentle, premium grooming
              <br />
              <span className="text-teal-700 italic">made for happy pets</span>
            </h1>

            <p className="mt-6 text-lg text-ink-600 max-w-xl leading-relaxed">
              At {studioName}, every appointment is a slow, caring ritual —
              warm baths, quiet brushing, and breed-specific styling, handled
              by groomers who love your pet as much as you do.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <a href="#booking" className="btn-primary group">
                Book your appointment
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
              <a href="#services" className="btn-secondary">
                View grooming services
              </a>
            </div>

            {/* Stats */}
            <div className="mt-12 grid grid-cols-3 gap-6 max-w-md">
              <div>
                <div className="font-display text-3xl text-ink-900">Online</div>
                <div className="text-xs uppercase tracking-wider text-ink-500 mt-1">
                  Booking
                </div>
              </div>
              <div>
                <div className="font-display text-3xl text-ink-900">Gentle</div>
                <div className="text-xs uppercase tracking-wider text-ink-500 mt-1">
                  Handling
                </div>
              </div>
              <div>
                <div className="font-display text-3xl text-ink-900">Breed</div>
                <div className="text-xs uppercase tracking-wider text-ink-500 mt-1">
                  Specific styles
                </div>
              </div>
            </div>
          </div>

          {/* Right visual collage */}
          <div className="lg:col-span-6 relative">
            <div className="relative aspect-[5/6] max-w-[560px] mx-auto">
              {/* Main image */}
              <div className="absolute inset-0 rounded-[36px] overflow-hidden shadow-card border border-cream-200">
                <img
                  src={IMAGES.heroPrimary}
                  alt="Happy clean dog being gently groomed in a modern studio"
                  className="h-full w-full object-cover"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-900/40 via-transparent to-transparent" />
              </div>

              {/* Floating mini-card top-left */}
              <div className="absolute -top-6 -left-6 hidden sm:block animate-float">
                <div className="card-lux px-4 py-3 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-coral-100 grid place-items-center">
                    <Heart className="h-5 w-5 text-coral-500" />
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-ink-500">
                      Gentle handling
                    </div>
                    <div className="text-sm font-medium text-ink-900">
                      Calm, gentle care
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating mini-card bottom-right */}
              <div className="absolute -bottom-8 -right-4 hidden sm:block">
                <div className="card-lux p-2 w-[200px]">
                  <div className="overflow-hidden rounded-xl">
                    <img
                      src={IMAGES.heroSecondary}
                      alt="A freshly groomed golden retriever holding a toy"
                      className="h-32 w-full object-cover"
                    />
                  </div>
                  <div className="px-2 pt-3 pb-2">
                    <div className="text-xs uppercase tracking-wider text-ink-500">
                      Breed-specific
                    </div>
                    <div className="text-sm font-medium text-ink-900">
                      Styling options
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating mini-card mid-left */}
              <div className="absolute top-1/3 -left-10 hidden lg:flex animate-float [animation-delay:1.5s]">
                <div className="card-lux px-4 py-3 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-teal-100 grid place-items-center">
                    <Scissors className="h-5 w-5 text-teal-700" />
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-ink-500">
                      Studio quality
                    </div>
                    <div className="text-sm font-medium text-ink-900">
                      Careful grooming
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {address && (
          <div className="mt-20 lg:mt-24 flex items-center gap-6 text-xs uppercase tracking-[0.2em] text-ink-500">
            <div className="h-px flex-1 bg-ink-300/40" />
            <span>Visit our studio · {address}</span>
            <div className="h-px flex-1 bg-ink-300/40" />
          </div>
        )}
      </div>
    </section>
  )
}
