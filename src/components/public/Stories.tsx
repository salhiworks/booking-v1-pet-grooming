import { CalendarCheck, HandHeart, Sparkles } from 'lucide-react'

// What to expect — honest, process-only cards. Replace or extend with your own
// studio's details. Never add customer quotes or ratings you have not collected.
const steps = [
  {
    icon: CalendarCheck,
    title: 'Book online',
    detail: 'Choose a service and a time',
    text:
      'Pick the grooming service that fits your pet and a time that suits you, and tell us about their breed, coat and any sensitivities.'
  },
  {
    icon: HandHeart,
    title: 'Drop-off',
    detail: 'Share style and handling notes',
    text:
      'At drop-off we go over the style you would like and any handling notes, then give your pet time to settle in before we begin.'
  },
  {
    icon: Sparkles,
    title: 'Pick-up',
    detail: 'A quick walkthrough of the groom',
    text:
      'When the groom is finished, we walk you through what we did and anything worth keeping an eye on before the next visit.'
  }
]

export default function Stories() {
  return (
    <section id="stories" className="relative py-24 lg:py-32 bg-cream-100/70">
      <div className="container-page">
        <div className="max-w-3xl mb-14">
          <div className="label mb-3">What to Expect</div>
          <h2 className="font-display text-4xl lg:text-5xl text-balance">
            How a grooming visit works.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((s) => (
            <figure
              key={s.title}
              className="card-lux p-6 flex flex-col gap-5 hover:-translate-y-1 transition-transform duration-500"
            >
              <div className="flex items-center gap-1 text-coral-400">
                <s.icon className="h-4 w-4" />
              </div>
              <p className="text-ink-700 leading-relaxed text-[15px]">
                {s.text}
              </p>
              <figcaption className="mt-auto flex items-center gap-3 pt-2 border-t border-cream-200">
                <span className="h-11 w-11 rounded-full bg-coral-100 grid place-items-center text-coral-500">
                  <s.icon className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-medium text-ink-900 text-sm">
                    {s.title}
                  </div>
                  <div className="text-xs text-ink-500">{s.detail}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
