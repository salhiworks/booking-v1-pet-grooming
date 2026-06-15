import { PawPrint, MapPin, Phone, Mail } from 'lucide-react'
import type { BusinessSettings } from '../../lib/types'

type Props = {
  settings: BusinessSettings | null
  studioName: string
}

export default function Footer({ settings, studioName }: Props) {
  return (
    <footer id="footer" className="relative bg-ink-900 text-cream-100 mt-12">
      <div className="container-page py-16 lg:py-20">
        <div className="grid md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-teal-500/20 grid place-items-center text-teal-200">
                <PawPrint className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-lg">{studioName}</div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-cream-100/60">
                  Pet Grooming Studio
                </div>
              </div>
            </div>
            <p className="mt-5 text-cream-100/70 max-w-md leading-relaxed text-sm">
              A calm, premium pet grooming studio offering full grooming, bath
              and brush sessions, nail trims, puppy grooming, de-shedding
              treatments and breed-specific styling.
            </p>
          </div>

          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-cream-100/50 mb-4">
              Visit
            </div>
            <ul className="space-y-3 text-sm">
              {settings?.business_address && (
                <li className="flex gap-3 text-cream-100/85">
                  <MapPin className="h-4 w-4 mt-0.5 text-teal-200" />
                  <span>{settings.business_address}</span>
                </li>
              )}
              {settings?.business_phone && (
                <li className="flex gap-3 text-cream-100/85">
                  <Phone className="h-4 w-4 mt-0.5 text-teal-200" />
                  <a
                    href={`tel:${settings.business_phone}`}
                    className="hover:text-cream-50"
                  >
                    {settings.business_phone}
                  </a>
                </li>
              )}
              {settings?.business_email && (
                <li className="flex gap-3 text-cream-100/85">
                  <Mail className="h-4 w-4 mt-0.5 text-teal-200" />
                  <a
                    href={`mailto:${settings.business_email}`}
                    className="hover:text-cream-50"
                  >
                    {settings.business_email}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-cream-100/50 mb-4">
              Explore
            </div>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#services" className="text-cream-100/85 hover:text-cream-50">
                  Grooming services
                </a>
              </li>
              <li>
                <a href="#about" className="text-cream-100/85 hover:text-cream-50">
                  Our studio
                </a>
              </li>
              <li>
                <a href="#stories" className="text-cream-100/85 hover:text-cream-50">
                  Pet owner stories
                </a>
              </li>
              <li>
                <a href="#booking" className="text-cream-100/85 hover:text-cream-50">
                  Book an appointment
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-cream-100/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-cream-100/60">
          <div>© {new Date().getFullYear()} {studioName}. All rights reserved.</div>
          <div className="flex items-center gap-5">
            <a href="/admin" className="hover:text-cream-50">Studio Admin</a>
            <span>Made with care for happy pets</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
