import { Star } from 'lucide-react'

const reviews = [
  {
    name: 'Eliza M.',
    pet: 'Mochi · Cavalier',
    quote:
      'I’ve never seen Mochi so relaxed after a groom. They take their time, explain everything, and she always comes home looking incredible.',
    image:
      'https://images.unsplash.com/photo-1583511655826-05700a52f4d9?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Daniel K.',
    pet: 'Pepper · Standard Poodle',
    quote:
      'A proper continental clip done right. Beautiful styling, gentle handling, and the studio itself is spotless. Couldn’t recommend more.',
    image:
      'https://images.unsplash.com/photo-1583512603805-3cc6b41f3edb?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Priya S.',
    pet: 'Toast · Pomeranian',
    quote:
      'Booking is effortless, the team remembers Toast every time, and his de-shedding treatment leaves our home so much cleaner.',
    image:
      'https://images.unsplash.com/photo-1554692936-996d50c44c69?auto=format&fit=crop&w=600&q=80'
  }
]

export default function Stories() {
  return (
    <section id="stories" className="relative py-24 lg:py-32 bg-cream-100/70">
      <div className="container-page">
        <div className="max-w-3xl mb-14">
          <div className="label mb-3">Pet Owner Stories</div>
          <h2 className="font-display text-4xl lg:text-5xl text-balance">
            Trusted by pet owners across the city.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {reviews.map((r) => (
            <figure
              key={r.name}
              className="card-lux p-6 flex flex-col gap-5 hover:-translate-y-1 transition-transform duration-500"
            >
              <div className="flex items-center gap-1 text-coral-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-coral-400" />
                ))}
              </div>
              <blockquote className="text-ink-700 leading-relaxed text-[15px]">
                "{r.quote}"
              </blockquote>
              <figcaption className="mt-auto flex items-center gap-3 pt-2 border-t border-cream-200">
                <img
                  src={r.image}
                  alt={r.pet}
                  className="h-11 w-11 rounded-full object-cover"
                  loading="lazy"
                />
                <div>
                  <div className="font-medium text-ink-900 text-sm">
                    {r.name}
                  </div>
                  <div className="text-xs text-ink-500">{r.pet}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
