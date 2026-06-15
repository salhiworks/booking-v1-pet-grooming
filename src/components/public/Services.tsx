import { Clock, ArrowUpRight } from 'lucide-react'
import type { Service } from '../../lib/types'
import { formatDuration, formatMoney } from '../../lib/availability'
import { imageForService } from '../../lib/images'

type Props = {
  services: Service[]
  loading: boolean
  onSelect: (s: Service) => void
}

export default function Services({ services, loading, onSelect }: Props) {
  return (
    <section id="services" className="relative py-24 lg:py-32">
      <div className="container-page">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <div className="label mb-3">Our Services</div>
            <h2 className="font-display text-4xl lg:text-5xl text-balance">
              Tailored grooming sessions, made for your pet's coat and comfort.
            </h2>
          </div>
          <p className="text-ink-600 max-w-md leading-relaxed">
            Every service includes a calm welcome, a gentle health check,
            premium pet-safe products, and a finishing brush-out. Choose what
            fits your pet best.
          </p>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="card-lux h-[420px] animate-pulse bg-cream-100"
              />
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="card-lux p-14 text-center">
            <p className="text-ink-600">
              Our grooming menu is being refreshed. Please check back soon, or
              contact us to plan a custom session.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s, idx) => (
              <article
                key={s.id}
                className="group card-lux overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-warm transition-all duration-500"
              >
                <div className="relative aspect-[5/4] overflow-hidden">
                  <img
                    src={imageForService(s.name, idx)}
                    alt={s.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                    onError={(e) => {
                      ;(e.currentTarget as HTMLImageElement).style.opacity = '0'
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-900/30 via-transparent to-transparent" />
                  <div className="absolute top-4 left-4">
                    <span className="badge bg-white/90 text-ink-800 backdrop-blur-sm">
                      <Clock className="h-3 w-3" />
                      {formatDuration(s.duration_minutes)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-3 p-6 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-2xl text-ink-900">
                      {s.name}
                    </h3>
                    <div className="text-right">
                      <div className="font-display text-2xl text-teal-700 leading-none">
                        {formatMoney(s.price)}
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-ink-500 mt-1">
                        per session
                      </div>
                    </div>
                  </div>

                  {s.description && (
                    <p className="text-sm text-ink-600 leading-relaxed line-clamp-4">
                      {s.description}
                    </p>
                  )}

                  <div className="mt-auto pt-4">
                    <button
                      onClick={() => onSelect(s)}
                      className="inline-flex items-center gap-2 text-sm font-medium text-teal-700 hover:text-teal-900 transition-colors group/btn"
                    >
                      Book this service
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
